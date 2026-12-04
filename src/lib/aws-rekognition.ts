import {
  RekognitionClient,
  IndexFacesCommand,
  SearchFacesByImageCommand,
  DetectFacesCommand,
  CreateCollectionCommand,
} from "@aws-sdk/client-rekognition"

const rekognition = new RekognitionClient({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
})

const COLLECTION_ID = process.env.AWS_REKOGNITION_COLLECTION_ID!

export async function createCollectionIfNotExists() {
  try {
    await rekognition.send(new CreateCollectionCommand({ CollectionId: COLLECTION_ID }))
  } catch (e: any) {
    if (e.name !== "ResourceAlreadyExistsException") throw e
  }
}

// Register a user's face from selfie — returns faceId
export async function indexFace(imageBuffer: Buffer, userId: string) {
  const result = await rekognition.send(new IndexFacesCommand({
    CollectionId: COLLECTION_ID,
    Image: { Bytes: imageBuffer },
    ExternalImageId: userId,
    MaxFaces: 1,
    DetectionAttributes: [],
  }))
  return result.FaceRecords?.[0]?.Face?.FaceId ?? null
}

// Find matching users in a photo — returns array of { faceId, userId, confidence }
export async function searchFacesInPhoto(imageBuffer: Buffer) {
  const detected = await rekognition.send(new DetectFacesCommand({
    Image: { Bytes: imageBuffer },
  }))

  const matches = []
  for (const face of detected.FaceDetails ?? []) {
    if (!face.BoundingBox) continue
    try {
      const result = await rekognition.send(new SearchFacesByImageCommand({
        CollectionId: COLLECTION_ID,
        Image: { Bytes: imageBuffer },
        FaceMatchThreshold: 85,
        MaxFaces: 1,
      }))
      const match = result.FaceMatches?.[0]
      if (match?.Face) {
        matches.push({
          faceId: match.Face.FaceId!,
          userId: match.Face.ExternalImageId!,
          confidence: match.Face.Confidence!,
        })
      }
    } catch {}
  }
  return matches
}
