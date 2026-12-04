"use client"
import { useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Navbar from "@/components/layout/Navbar"
import { Upload, Link2, Download, Copy, Check, HardDriveDownload, X } from "lucide-react"

interface Photo {
  id: string
  s3Url: string
  fileName: string
  createdAt: string
}

interface Event {
  id: string
  name: string
  date: string
  description?: string
  inviteCode: string
  _count: { photos: number; members: number }
}

export default function EventPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [event, setEvent] = useState<Event | null>(null)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [userRole, setUserRole] = useState("")
  const [lightbox, setLightbox] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const token = localStorage.getItem("wp_token")
    const user = localStorage.getItem("wp_user")
    if (!token) { router.push("/login"); return }
    if (user) setUserRole(JSON.parse(user).role)
    fetchEvent(token)
    fetchPhotos(token)
  }, [id])

  async function fetchEvent(token: string) {
    const res = await fetch(`/api/events/${id}`, { headers: { Authorization: `Bearer ${token}` } })
    const data = await res.json()
    if (data.success) setEvent(data.data)
  }

  async function fetchPhotos(token: string) {
    setLoading(true)
    const res = await fetch(`/api/photos?eventId=${id}`, { headers: { Authorization: `Bearer ${token}` } })
    const data = await res.json()
    if (data.success) setPhotos(data.data)
    setLoading(false)
  }

  const [uploadProgress, setUploadProgress] = useState({ done: 0, total: 0 })
  const [driveModal, setDriveModal] = useState(false)
  const [driveUrl, setDriveUrl] = useState("")
  const [driveImporting, setDriveImporting] = useState(false)
  const [driveResult, setDriveResult] = useState<{ imported: number; errors: number; total: number } | null>(null)
  const [driveError, setDriveError] = useState("")

  async function handleDriveImport() {
    if (!driveUrl.trim()) return
    const token = localStorage.getItem("wp_token")!
    setDriveImporting(true)
    setDriveError("")
    setDriveResult(null)
    try {
      const res = await fetch("/api/photos/import-drive", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: id, driveFolderUrl: driveUrl.trim() }),
      })
      const data = await res.json()
      if (data.success) {
        setDriveResult(data.data)
        fetchPhotos(token)
      } else {
        setDriveError(data.error ?? "Import failed")
      }
    } catch {
      setDriveError("Network error — please try again")
    }
    setDriveImporting(false)
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return
    const token = localStorage.getItem("wp_token")!
    setUploading(true)
    setUploadProgress({ done: 0, total: files.length })

    // Upload one at a time to stay under Vercel's 4.5MB body limit
    for (let i = 0; i < files.length; i++) {
      const formData = new FormData()
      formData.append("eventId", id)
      formData.append("photos", files[i])
      await fetch("/api/photos/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })
      setUploadProgress({ done: i + 1, total: files.length })
    }

    setUploading(false)
    setUploadProgress({ done: 0, total: 0 })
    fetchPhotos(token)
    if (fileRef.current) fileRef.current.value = ""
  }

  function copyInviteLink() {
    if (!event) return
    const link = `${window.location.origin}/join/${event.inviteCode}`
    navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function downloadAll() {
    const token = localStorage.getItem("wp_token")!
    setDownloading(true)
    const res = await fetch(`/api/photos/download?eventId=${id}`, { headers: { Authorization: `Bearer ${token}` } })
    const data = await res.json()
    if (!data.success) { setDownloading(false); return }

    for (const { fileName, url } of data.data) {
      const a = document.createElement("a")
      a.href = url
      a.download = fileName
      a.target = "_blank"
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      await new Promise(r => setTimeout(r, 300))
    }
    setDownloading(false)
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Navbar />

      {/* Google Drive Import Modal */}
      {driveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.85)" }}
          onClick={e => { if (e.target === e.currentTarget) setDriveModal(false) }}>
          <div className="w-full max-w-md rounded-2xl p-8" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(201,168,76,0.1)" }}>
                  <HardDriveDownload size={18} style={{ color: "var(--gold)" }} />
                </div>
                <h2 className="font-semibold text-lg">Import from Google Drive</h2>
              </div>
              <button onClick={() => setDriveModal(false)} className="opacity-50 hover:opacity-100 transition-opacity">
                <X size={20} />
              </button>
            </div>

            <p className="text-sm mb-5" style={{ color: "var(--text-muted)" }}>
              Paste a public Google Drive folder link. Make sure the folder is shared as{" "}
              <strong className="text-white">"Anyone with the link can view"</strong>.
            </p>

            <input
              type="url"
              placeholder="https://drive.google.com/drive/folders/..."
              value={driveUrl}
              onChange={e => setDriveUrl(e.target.value)}
              className="w-full px-4 py-3 rounded-xl text-sm mb-4"
              style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}
            />

            {driveError && (
              <div className="mb-4 px-4 py-3 rounded-xl text-sm" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#fca5a5" }}>
                {driveError}
              </div>
            )}

            {driveResult && (
              <div className="mb-4 px-4 py-3 rounded-xl text-sm" style={{ background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.2)", color: "var(--gold)" }}>
                Imported {driveResult.imported} of {driveResult.total} photos
                {driveResult.errors > 0 && ` (${driveResult.errors} failed)`}
              </div>
            )}

            <button
              onClick={handleDriveImport}
              disabled={driveImporting || !driveUrl.trim()}
              className="btn-gold w-full py-3 text-sm disabled:opacity-50 flex items-center justify-center gap-2">
              <HardDriveDownload size={15} />
              {driveImporting ? "Importing photos… this may take a minute" : "Import Photos"}
            </button>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.95)" }}
          onClick={() => setLightbox(null)}>
          <button className="absolute top-6 right-6 text-white text-2xl opacity-70 hover:opacity-100">✕</button>
          <img src={lightbox} alt="Photo" className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg" />
        </div>
      )}

      <div className="max-w-6xl mx-auto px-6 py-10">
        {event && (
          <div className="mb-10">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-3xl font-bold">{event.name}</h1>
                <p className="text-[var(--text-muted)] mt-1 text-sm">
                  {new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                </p>
                {event.description && <p className="text-sm mt-2 max-w-xl">{event.description}</p>}
              </div>
              <div className="flex gap-4 flex-wrap">
                <div className="card px-6 py-4 text-center">
                  <div className="text-2xl font-bold" style={{ color: "var(--gold)" }}>{event._count.photos}</div>
                  <div className="text-xs text-[var(--text-muted)] mt-1">Photos</div>
                </div>
                <div className="card px-6 py-4 text-center">
                  <div className="text-2xl font-bold" style={{ color: "var(--gold)" }}>{event._count.members}</div>
                  <div className="text-xs text-[var(--text-muted)] mt-1">Guests</div>
                </div>
              </div>
            </div>

            {/* Action bar */}
            <div className="mt-6 flex flex-wrap gap-3 items-center">
              {userRole === "PHOTOGRAPHER" && (
                <>
                  <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />
                  <button onClick={() => fileRef.current?.click()} disabled={uploading}
                    className="btn-gold px-5 py-2.5 text-sm disabled:opacity-50 flex items-center gap-2">
                    <Upload size={15} />
                    {uploading ? `Uploading ${uploadProgress.done}/${uploadProgress.total}…` : "Upload Photos"}
                  </button>

                  <button onClick={() => { setDriveModal(true); setDriveResult(null); setDriveError(""); setDriveUrl("") }}
                    className="px-5 py-2.5 text-sm rounded-lg border transition-all flex items-center gap-2 hover:border-[var(--gold)]"
                    style={{ borderColor: "var(--border)" }}>
                    <HardDriveDownload size={15} style={{ color: "var(--gold)" }} />
                    Import from Google Drive
                  </button>
                </>
              )}

              <button onClick={copyInviteLink}
                className="px-5 py-2.5 text-sm rounded-lg border transition-all flex items-center gap-2"
                style={{ borderColor: "var(--border)", background: copied ? "var(--gold)" : "transparent", color: copied ? "#000" : "inherit" }}>
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? "Link Copied!" : "Copy Invite Link"}
              </button>

              {photos.length > 0 && (
                <button onClick={downloadAll} disabled={downloading}
                  className="px-5 py-2.5 text-sm rounded-lg border transition-all disabled:opacity-50 flex items-center gap-2"
                  style={{ borderColor: "var(--border)" }}>
                  <Download size={15} />
                  {downloading ? "Downloading…" : `Download All ${photos.length} Photos`}
                </button>
              )}
            </div>

            {userRole === "PHOTOGRAPHER" && (
              <p className="text-xs text-[var(--text-muted)] mt-3">
                Share the invite link with guests — they&apos;ll see only their own photos after registering their face.
              </p>
            )}
          </div>
        )}

        {/* Photo Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-[var(--text-muted)]">Loading photos…</div>
          </div>
        ) : photos.length === 0 ? (
          <div className="text-center py-20 card">
            <div className="text-5xl mb-4">🖼️</div>
            <h2 className="text-xl font-semibold mb-2">No photos yet</h2>
            <p className="text-[var(--text-muted)] text-sm">
              {userRole === "PHOTOGRAPHER"
                ? "Upload photos to get started. AI will detect faces automatically."
                : "No photos with your face found yet. Make sure you've registered your face."}
            </p>
            {userRole !== "PHOTOGRAPHER" && (
              <button onClick={() => router.push("/register-face")}
                className="btn-gold mt-4 px-6 py-2 text-sm">
                Register My Face
              </button>
            )}
          </div>
        ) : (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3">
            {photos.map(photo => (
              <div key={photo.id} className="break-inside-avoid cursor-pointer group relative overflow-hidden rounded-lg"
                onClick={() => setLightbox(photo.s3Url)}>
                <img
                  src={photo.s3Url}
                  alt={photo.fileName}
                  className="w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3"
                  style={{ background: "linear-gradient(to top, rgba(0,0,0,0.7), transparent)" }}>
                  <span className="text-xs text-white/80 truncate">{photo.fileName}</span>
                  <a href={photo.s3Url} download={photo.fileName}
                    onClick={e => e.stopPropagation()}
                    className="text-white/80 hover:text-white text-sm ml-2 shrink-0">⬇️</a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
