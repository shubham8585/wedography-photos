import {
  RekognitionClient,
  IndexFacesCommand,
  SearchFacesByImageCommand,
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

// Legacy: register a user's face by userId (used by faces/register route)
export async function indexFace(imageBuffer: Buffer, userId: string): Promise<string | null> {
  try {
    const result = await rekognition.send(new IndexFacesCommand({
      CollectionId: COLLECTION_ID,
      Image: { Bytes: imageBuffer },
      ExternalImageId: userId,
      MaxFaces: 1,
      DetectionAttributes: [],
    }))
    return result.FaceRecords?.[0]?.Face?.FaceId ?? null
  } catch (e: any) {
    if (e.name === "InvalidParameterException") return null
    throw e
  }
}

export async function createCollectionIfNotExists() {
  try {
    await rekognition.send(new CreateCollectionCommand({ CollectionId: COLLECTION_ID }))
  } catch (e: any) {
    if (e.name !== "ResourceAlreadyExistsException") throw e
  }
}

// Index all faces found in a photo — links them to photoId so selfie search can find the photo
export async function indexFacesInPhoto(imageBuffer: Buffer, photoId: string) {
  try {
    const result = await rekognition.send(new IndexFacesCommand({
      CollectionId: COLLECTION_ID,
      Image: { Bytes: imageBuffer },
      ExternalImageId: `photo_${photoId}`,
      MaxFaces: 10,
      QualityFilter: "AUTO",
      DetectionAttributes: [],
    }))
    return (result.FaceRecords ?? []).map(r => ({
      faceId: r.Face!.FaceId!,
      confidence: r.Face!.Confidence ?? 100,
    }))
  } catch (e: any) {
    // InvalidParameterException = no face detected, that's fine
    if (e.name === "InvalidParameterException") return []
    throw e
  }
}

// Search the collection with a selfie — returns photoIds that contain this person
export async function findPhotosByFace(selfieBuffer: Buffer): Promise<{ photoId: string; faceId: string; confidence: number }[]> {
  try {
    const result = await rekognition.send(new SearchFacesByImageCommand({
      CollectionId: COLLECTION_ID,
      Image: { Bytes: selfieBuffer },
      FaceMatchThreshold: 70,
      MaxFaces: 100,
    }))
    return (result.FaceMatches ?? [])
      .filter(m => m.Face?.ExternalImageId?.startsWith("photo_"))
      .map(m => ({
        photoId: m.Face!.ExternalImageId!.replace("photo_", ""),
        faceId: m.Face!.FaceId!,
        confidence: m.Similarity ?? 0,
      }))
  } catch (e: any) {
    if (e.name === "InvalidParameterException") return []
    throw e
  }
}
