import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getPresignedUrl } from "@/lib/aws-s3"
import { findPhotosByFace } from "@/lib/aws-rekognition"

export const maxDuration = 30

// No auth required — guest uploads selfie, gets back their photos instantly
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const eventId = formData.get("eventId") as string
    const selfie = formData.get("selfie") as File

    if (!eventId || !selfie) {
      return NextResponse.json({ success: false, error: "Missing eventId or selfie" }, { status: 400 })
    }

    const buffer = Buffer.from(await selfie.arrayBuffer())

    // Find photos in the collection that contain this face
    const matches = await findPhotosByFace(buffer)
    const matchedPhotoIds = [...new Set(matches.map(m => m.photoId))]

    if (matchedPhotoIds.length === 0) {
      return NextResponse.json({ success: true, matched: false, data: [] })
    }

    // Fetch the matched photos that belong to this event
    const photos = await prisma.photo.findMany({
      where: { eventId, id: { in: matchedPhotoIds } },
      orderBy: { createdAt: "desc" },
    })

    const withUrls = await Promise.all(
      photos.map(async p => ({ ...p, s3Url: await getPresignedUrl(p.s3Key) }))
    )

    return NextResponse.json({ success: true, matched: true, count: withUrls.length, data: withUrls })
  } catch (err) {
    console.error("Match error:", err)
    return NextResponse.json({ success: false, error: "Server error", detail: String(err) }, { status: 500 })
  }
}
