import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"
import { uploadToS3 } from "@/lib/aws-s3"
import { indexFacesInPhoto } from "@/lib/aws-rekognition"
import { v4 as uuidv4 } from "uuid"

export const maxDuration = 60

function extractFolderId(url: string): string | null {
  // https://drive.google.com/drive/folders/FOLDER_ID
  // https://drive.google.com/drive/folders/FOLDER_ID?usp=sharing
  const match = url.match(/\/folders\/([a-zA-Z0-9_-]+)/)
  return match ? match[1] : null
}

async function listDriveImages(folderId: string, apiKey: string) {
  const files: { id: string; name: string; mimeType: string }[] = []
  let pageToken: string | undefined

  do {
    const params = new URLSearchParams({
      q: `'${folderId}' in parents and mimeType contains 'image/' and trashed = false`,
      fields: "nextPageToken,files(id,name,mimeType)",
      key: apiKey,
      pageSize: "100",
    })
    if (pageToken) params.set("pageToken", pageToken)

    const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params}`)
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error?.message ?? `Drive API error ${res.status}`)
    }
    const data = await res.json()
    files.push(...(data.files ?? []))
    pageToken = data.nextPageToken
  } while (pageToken)

  return files
}

async function downloadDriveFile(fileId: string, apiKey: string): Promise<Buffer> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media&key=${apiKey}`
  )
  if (!res.ok) throw new Error(`Failed to download file ${fileId}: ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "")
  if (!token) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

  let user
  try { user = verifyToken(token) } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  if (user.role !== "PHOTOGRAPHER") {
    return NextResponse.json({ success: false, error: "Only photographers can import photos" }, { status: 403 })
  }

  const { eventId, driveFolderUrl } = await req.json()

  if (!eventId || !driveFolderUrl) {
    return NextResponse.json({ success: false, error: "Missing eventId or driveFolderUrl" }, { status: 400 })
  }

  const folderId = extractFolderId(driveFolderUrl)
  if (!folderId) {
    return NextResponse.json({ success: false, error: "Invalid Google Drive folder URL" }, { status: 400 })
  }

  const apiKey = process.env.GOOGLE_API_KEY
  if (!apiKey) {
    return NextResponse.json({ success: false, error: "Google API key not configured" }, { status: 500 })
  }

  // List all image files in the folder
  let driveFiles
  try {
    driveFiles = await listDriveImages(folderId, apiKey)
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400 })
  }

  if (driveFiles.length === 0) {
    return NextResponse.json({ success: false, error: "No images found in this folder. Make sure the folder is shared as 'Anyone with the link'." }, { status: 400 })
  }

  const imported = []
  const errors = []

  for (const file of driveFiles) {
    try {
      const buffer = await downloadDriveFile(file.id, apiKey)
      const ext = file.name.split(".").pop() ?? "jpg"
      const key = `events/${eventId}/${uuidv4()}-${file.name}`

      await uploadToS3(key, buffer, file.mimeType)

      const photo = await prisma.photo.create({
        data: {
          eventId,
          uploadedById: user.userId,
          s3Key: key,
          s3Url: `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
          fileName: file.name,
          fileSize: buffer.length,
        },
      })

      try {
        const faces = await indexFacesInPhoto(buffer, photo.id)
        for (const face of faces) {
          await prisma.photoFace.create({
            data: { photoId: photo.id, faceId: face.faceId, confidence: face.confidence },
          })
        }
        await prisma.photo.update({ where: { id: photo.id }, data: { processed: true } })
      } catch (e) {
        console.error("Face index error for", file.name, e)
      }

      imported.push({ id: photo.id, fileName: file.name })
    } catch (e: any) {
      console.error("Import error for", file.name, e)
      errors.push({ fileName: file.name, error: e.message })
    }
  }

  return NextResponse.json({
    success: true,
    data: { imported: imported.length, errors: errors.length, total: driveFiles.length },
  })
}
