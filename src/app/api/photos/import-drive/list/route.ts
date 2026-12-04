import { NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"

function extractFolderId(url: string): string | null {
  const match = url.match(/\/folders\/([a-zA-Z0-9_-]+)/)
  return match ? match[1] : null
}

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "")
  if (!token) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

  try { verifyToken(token) } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  const { driveFolderUrl } = await req.json()
  if (!driveFolderUrl) {
    return NextResponse.json({ success: false, error: "Missing driveFolderUrl" }, { status: 400 })
  }

  const folderId = extractFolderId(driveFolderUrl)
  if (!folderId) {
    return NextResponse.json({ success: false, error: "Invalid Google Drive folder URL" }, { status: 400 })
  }

  const apiKey = process.env.GOOGLE_API_KEY
  if (!apiKey) {
    return NextResponse.json({ success: false, error: "Google API key not configured" }, { status: 500 })
  }

  const files: { id: string; name: string; mimeType: string }[] = []
  let pageToken: string | undefined

  try {
    do {
      const params = new URLSearchParams({
        q: `'${folderId}' in parents and mimeType contains 'image/' and trashed = false`,
        fields: "nextPageToken,files(id,name,mimeType)",
        key: apiKey,
        pageSize: "1000",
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
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400 })
  }

  if (files.length === 0) {
    return NextResponse.json({
      success: false,
      error: "No images found. Make sure the folder is shared as \"Anyone with the link can view\".",
    }, { status: 400 })
  }

  return NextResponse.json({ success: true, data: files })
}
