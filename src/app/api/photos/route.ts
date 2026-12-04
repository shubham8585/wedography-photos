import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"
import { getPresignedUrl } from "@/lib/aws-s3"

export async function GET(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "")
  if (!token) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

  let user
  try { user = verifyToken(token) } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const eventId = searchParams.get("eventId")
  if (!eventId) return NextResponse.json({ success: false, error: "Missing eventId" }, { status: 400 })

  let photos
  if (user.role === "PHOTOGRAPHER" || user.role === "ADMIN") {
    // Photographers see all photos
    photos = await prisma.photo.findMany({
      where: { eventId },
      orderBy: { createdAt: "desc" },
    })
  } else {
    // Guests see only their own photos via face match
    photos = await prisma.photo.findMany({
      where: { eventId, faces: { some: { userId: user.userId } } },
      orderBy: { createdAt: "desc" },
    })
  }

  // Generate presigned URLs for each photo
  const withUrls = await Promise.all(
    photos.map(async (p: (typeof photos)[0]) => ({
      ...p,
      s3Url: await getPresignedUrl(p.s3Key),
    }))
  )

  return NextResponse.json({ success: true, data: withUrls })
}
