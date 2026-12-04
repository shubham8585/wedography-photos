import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"
import { indexFacesInPhoto } from "@/lib/aws-rekognition"
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3"

export const maxDuration = 60

const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
})

// Re-index all faces in an event's photos (run once after changing detection logic)
export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "")
  if (!token) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

  let user
  try { user = verifyToken(token) } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }
  if (user.role !== "PHOTOGRAPHER" && user.role !== "ADMIN") {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
  }

  const { eventId } = await req.json()
  if (!eventId) return NextResponse.json({ success: false, error: "Missing eventId" }, { status: 400 })

  const photos = await prisma.photo.findMany({ where: { eventId } })
  const results = []

  for (const photo of photos) {
    try {
      // Download from S3
      const obj = await s3.send(new GetObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET!,
        Key: photo.s3Key,
      }))
      const chunks: Uint8Array[] = []
      for await (const chunk of obj.Body as AsyncIterable<Uint8Array>) chunks.push(chunk)
      const buffer = Buffer.concat(chunks)

      // Delete old face records
      await prisma.photoFace.deleteMany({ where: { photoId: photo.id } })

      // Re-index faces
      const faces = await indexFacesInPhoto(buffer, photo.id)
      for (const face of faces) {
        await prisma.photoFace.create({
          data: { photoId: photo.id, faceId: face.faceId, confidence: face.confidence },
        })
      }
      await prisma.photo.update({ where: { id: photo.id }, data: { processed: true } })
      results.push({ photoId: photo.id, faces: faces.length })
    } catch (e) {
      results.push({ photoId: photo.id, error: String(e) })
    }
  }

  return NextResponse.json({ success: true, processed: results.length, results })
}
