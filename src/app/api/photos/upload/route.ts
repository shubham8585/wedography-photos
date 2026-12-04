import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"
import { uploadToS3 } from "@/lib/aws-s3"
import { searchFacesInPhoto } from "@/lib/aws-rekognition"
import { v4 as uuidv4 } from "uuid"

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "")
  if (!token) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

  let user
  try { user = verifyToken(token) } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  const formData = await req.formData()
  const eventId = formData.get("eventId") as string
  const files = formData.getAll("photos") as File[]

  if (!eventId || files.length === 0) {
    return NextResponse.json({ success: false, error: "Missing eventId or photos" }, { status: 400 })
  }

  const uploaded = []

  for (const file of files) {
    const buffer = Buffer.from(await file.arrayBuffer())
    const key = `events/${eventId}/${uuidv4()}-${file.name}`

    await uploadToS3(key, buffer, file.type)

    const photo = await prisma.photo.create({
      data: {
        eventId,
        uploadedById: user.userId,
        s3Key: key,
        s3Url: `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
        fileName: file.name,
        fileSize: file.size,
      },
    })

    // Run face detection in background (non-blocking)
    searchFacesInPhoto(buffer).then(async (faces) => {
      for (const face of faces) {
        await prisma.photoFace.create({
          data: {
            photoId: photo.id,
            faceId: face.faceId,
            userId: face.userId,
            confidence: face.confidence,
          },
        })
      }
      await prisma.photo.update({ where: { id: photo.id }, data: { processed: true } })
    }).catch(console.error)

    uploaded.push(photo)
  }

  return NextResponse.json({ success: true, data: uploaded }, { status: 201 })
}
