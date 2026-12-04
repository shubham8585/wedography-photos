import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getPresignedUrl } from "@/lib/aws-s3"
import { RekognitionClient, SearchFacesByImageCommand } from "@aws-sdk/client-rekognition"

const rekognition = new RekognitionClient({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
})

// No auth required — guest uploads selfie, gets back their photos
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const eventId = formData.get("eventId") as string
    const selfie = formData.get("selfie") as File

    if (!eventId || !selfie) {
      return NextResponse.json({ success: false, error: "Missing eventId or selfie" }, { status: 400 })
    }

    const buffer = Buffer.from(await selfie.arrayBuffer())

    // Search for matching faces in the collection
    let matchedFaceIds: string[] = []
    try {
      const result = await rekognition.send(new SearchFacesByImageCommand({
        CollectionId: process.env.AWS_REKOGNITION_COLLECTION_ID!,
        Image: { Bytes: buffer },
        FaceMatchThreshold: 80,
        MaxFaces: 10,
      }))
      matchedFaceIds = (result.FaceMatches ?? []).map(m => m.Face?.FaceId!).filter(Boolean)
    } catch (e: any) {
      // InvalidParameterException means no face detected in selfie
      if (e.name === "InvalidParameterException") {
        return NextResponse.json({ success: false, error: "No face detected in the selfie. Please try with a clearer photo." }, { status: 400 })
      }
      throw e
    }

    if (matchedFaceIds.length === 0) {
      // No registered faces match — return all event photos (unfiltered preview)
      const allPhotos = await prisma.photo.findMany({
        where: { eventId },
        orderBy: { createdAt: "desc" },
        take: 50,
      })
      const withUrls = await Promise.all(allPhotos.map(async p => ({ ...p, s3Url: await getPresignedUrl(p.s3Key) })))
      return NextResponse.json({ success: true, matched: false, data: withUrls })
    }

    // Find photos containing matched faces
    const photos = await prisma.photo.findMany({
      where: {
        eventId,
        faces: { some: { faceId: { in: matchedFaceIds } } },
      },
      orderBy: { createdAt: "desc" },
    })

    const withUrls = await Promise.all(photos.map(async p => ({ ...p, s3Url: await getPresignedUrl(p.s3Key) })))
    return NextResponse.json({ success: true, matched: true, count: photos.length, data: withUrls })
  } catch (err) {
    console.error("Match error:", err)
    return NextResponse.json({ success: false, error: "Server error", detail: String(err) }, { status: 500 })
  }
}
