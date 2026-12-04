import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"
import { uploadToS3 } from "@/lib/aws-s3"
import { indexFace } from "@/lib/aws-rekognition"

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "")
  if (!token) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

  let user
  try { user = verifyToken(token) } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  const formData = await req.formData()
  const selfie = formData.get("selfie") as File
  if (!selfie) return NextResponse.json({ success: false, error: "No selfie provided" }, { status: 400 })

  const buffer = Buffer.from(await selfie.arrayBuffer())
  const key = `selfies/${user.userId}.jpg`

  await uploadToS3(key, buffer, "image/jpeg")
  const faceId = await indexFace(buffer, user.userId)

  if (!faceId) {
    return NextResponse.json({ success: false, error: "No face detected in selfie" }, { status: 422 })
  }

  await prisma.user.update({
    where: { id: user.userId },
    data: { selfieKey: key, faceId },
  })

  return NextResponse.json({ success: true, data: { faceId } })
}
