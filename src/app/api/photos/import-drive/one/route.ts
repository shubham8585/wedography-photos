import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"
import { uploadToS3 } from "@/lib/aws-s3"
import { indexFacesInPhoto } from "@/lib/aws-rekognition"
import { v4 as uuidv4 } from "uuid"

export const maxDuration = 30

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "")
  if (!token) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

  let user
  try { user = verifyToken(token) } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  const { eventId, fileId, fileName, mimeType } = await req.json()
  if (!eventId || !fileId || !fileName) {
    return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 })
  }

  const apiKey = process.env.GOOGLE_API_KEY
  if (!apiKey) {
    return NextResponse.json({ success: false, error: "Google API key not configured" }, { status: 500 })
  }

  // Download from Drive
  const dlRes = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media&key=${apiKey}`)
  if (!dlRes.ok) {
    return NextResponse.json({ success: false, error: `Failed to download ${fileName}` }, { status: 400 })
  }
  const buffer = Buffer.from(await dlRes.arrayBuffer())

  // Upload to S3
  const key = `events/${eventId}/${uuidv4()}-${fileName}`
  await uploadToS3(key, buffer, mimeType ?? "image/jpeg")

  // Save to DB
  const photo = await prisma.photo.create({
    data: {
      eventId,
      uploadedById: user.userId,
      s3Key: key,
      s3Url: `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
      fileName,
      fileSize: buffer.length,
    },
  })

  // Index faces
  try {
    const faces = await indexFacesInPhoto(buffer, photo.id)
    for (const face of faces) {
      await prisma.photoFace.create({
        data: { photoId: photo.id, faceId: face.faceId, confidence: face.confidence },
      })
    }
    await prisma.photo.update({ where: { id: photo.id }, data: { processed: true } })
  } catch (e) {
    console.error("Face index error for", fileName, e)
  }

  return NextResponse.json({ success: true, data: { id: photo.id } })
}
