"use client"
import { useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Navbar from "@/components/layout/Navbar"
import { Upload, HardDriveDownload, Download, Copy, Check, X, Image, ArrowRight, StopCircle } from "lucide-react"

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

type UploadView = "options" | "drive-url" | "drive-progress" | "uploading"

export default function EventPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [event, setEvent] = useState<Event | null>(null)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [loading, setLoading] = useState(true)
  const [userRole, setUserRole] = useState("")
  const [lightbox, setLightbox] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  // Upload modal state
  const [uploadModal, setUploadModal] = useState(false)
  const [uploadView, setUploadView] = useState<UploadView>("options")
  const [uploadProgress, setUploadProgress] = useState({ done: 0, total: 0 })

  // Drive import state
  const [driveUrl, setDriveUrl] = useState("")
  const [driveError, setDriveError] = useState("")
  const [driveFiles, setDriveFiles] = useState<{ id: string; name: string; mimeType: string }[]>([])
  const [driveDone, setDriveDone] = useState(0)
  const stopRef = useRef(false)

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

  function openUploadModal() {
    setUploadModal(true)
    setUploadView("options")
    setDriveUrl("")
    setDriveError("")
    stopRef.current = false
  }

  function closeUploadModal() {
    if (uploadView === "uploading" || uploadView === "drive-progress") return
    setUploadModal(false)
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return
    const token = localStorage.getItem("wp_token")!
    setUploadView("uploading")
    setUploadProgress({ done: 0, total: files.length })
    stopRef.current = false

    for (let i = 0; i < files.length; i++) {
      if (stopRef.current) break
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

    setUploadModal(false)
    fetchPhotos(token)
    if (fileRef.current) fileRef.current.value = ""
  }

  async function handleDriveSubmit() {
    if (!driveUrl.trim()) return
    const token = localStorage.getItem("wp_token")!
    setDriveError("")

    const res = await fetch("/api/photos/import-drive/list", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ driveFolderUrl: driveUrl.trim() }),
    })
    const data = await res.json()
    if (!data.success) { setDriveError(data.error); return }

    setDriveFiles(data.data)
    setDriveDone(0)
    stopRef.current = false
    setUploadView("drive-progress")

    // Import one by one
    for (let i = 0; i < data.data.length; i++) {
      if (stopRef.current) break
      const file = data.data[i]
      try {
        await fetch("/api/photos/import-drive/one", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ eventId: id, fileId: file.id, fileName: file.name, mimeType: file.mimeType }),
        })
      } catch { /* continue on individual errors */ }
      setDriveDone(i + 1)
    }

    setUploadModal(false)
    fetchPhotos(token)
  }

  function copyInviteLink() {
    if (!event) return
    navigator.clipboard.writeText(`${window.location.origin}/join/${event.inviteCode}`)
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
      a.href = url; a.download = fileName; a.target = "_blank"
      document.body.appendChild(a); a.click(); document.body.removeChild(a)
      await new Promise(r => setTimeout(r, 300))
    }
    setDownloading(false)
  }

  const progressPct = uploadView === "drive-progress"
    ? (driveFiles.length > 0 ? Math.round((driveDone / driveFiles.length) * 100) : 0)
    : uploadProgress.total > 0 ? Math.round((uploadProgress.done / uploadProgress.total) * 100) : 0

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Navbar />

      {/* Upload Modal */}
      {uploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.85)" }}
          onClick={e => { if (e.target === e.currentTarget) closeUploadModal() }}>
          <div className="w-full max-w-lg rounded-2xl overflow-hidden" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>

            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-5 border-b" style={{ borderColor: "var(--border)" }}>
              <h2 className="font-semibold text-lg">Upload Photos</h2>
              {uploadView !== "uploading" && uploadView !== "drive-progress" && (
                <button onClick={closeUploadModal} className="opacity-40 hover:opacity-100 transition-opacity">
                  <X size={20} />
                </button>
              )}
            </div>

            {/* OPTIONS VIEW */}
            {uploadView === "options" && (
              <div className="p-6 space-y-3">
                <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileUpload} />
                <button onClick={() => fileRef.current?.click()}
                  className="w-full flex items-center justify-between px-5 py-4 rounded-xl transition-all group"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(201,168,76,0.4)")}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)")}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(201,168,76,0.1)" }}>
                      <Upload size={18} style={{ color: "var(--gold)" }} />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-sm">From your Computer</p>
                      <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>Select photos from your device</p>
                    </div>
                  </div>
                  <ArrowRight size={16} style={{ color: "rgba(255,255,255,0.3)" }} />
                </button>

                <button onClick={() => setUploadView("drive-url")}
                  className="w-full flex items-center justify-between px-5 py-4 rounded-xl transition-all"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(201,168,76,0.4)")}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)")}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(201,168,76,0.1)" }}>
                      <HardDriveDownload size={18} style={{ color: "var(--gold)" }} />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-sm">Using Google Drive Link</p>
                      <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>Paste a public folder link</p>
                    </div>
                  </div>
                  <ArrowRight size={16} style={{ color: "rgba(255,255,255,0.3)" }} />
                </button>
              </div>
            )}

            {/* DRIVE URL INPUT VIEW */}
            {uploadView === "drive-url" && (
              <div className="p-6">
                <p className="text-sm mb-5" style={{ color: "rgba(255,255,255,0.5)" }}>
                  Paste your Google Drive folder link. The folder must be shared as{" "}
                  <span style={{ color: "var(--gold)" }}>"Anyone with the link can view"</span>.
                </p>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://drive.google.com/drive/folders/..."
                    value={driveUrl}
                    onChange={e => { setDriveUrl(e.target.value); setDriveError("") }}
                    onKeyDown={e => e.key === "Enter" && handleDriveSubmit()}
                    autoFocus
                    className="flex-1 px-4 py-3 rounded-xl text-sm"
                    style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}
                  />
                  <button onClick={handleDriveSubmit} disabled={!driveUrl.trim()}
                    className="btn-gold px-5 py-3 text-sm disabled:opacity-40 whitespace-nowrap">
                    Submit
                  </button>
                </div>
                {driveError && (
                  <p className="mt-3 text-sm" style={{ color: "#fca5a5" }}>{driveError}</p>
                )}
                <button onClick={() => setUploadView("options")}
                  className="mt-4 text-xs transition-colors" style={{ color: "rgba(255,255,255,0.3)" }}
                  onMouseEnter={e => (e.currentTarget.style.color = "rgba(255,255,255,0.7)")}
                  onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.3)")}>
                  ← Back
                </button>
              </div>
            )}

            {/* DRIVE PROGRESS VIEW */}
            {uploadView === "drive-progress" && (
              <div className="p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: "rgba(201,168,76,0.1)" }}>
                    <Image size={22} style={{ color: "var(--gold)" }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-sm">{driveDone} / {driveFiles.length} Photos</span>
                      <span className="text-sm" style={{ color: "var(--gold)" }}>{progressPct}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                      <div className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${progressPct}%`, background: "linear-gradient(to right, var(--gold), var(--gold-light))" }} />
                    </div>
                  </div>
                </div>

                <div className="rounded-xl p-4 mb-6 text-center" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
                  {driveDone < driveFiles.length ? (
                    <>
                      <p className="text-sm font-medium mb-1" style={{ color: "var(--gold)" }}>Importing photos…</p>
                      <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>AI is detecting faces as each photo is imported</p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-medium mb-1" style={{ color: "#86efac" }}>Import complete!</p>
                      <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>All {driveFiles.length} photos have been imported and indexed</p>
                    </>
                  )}
                </div>

                {driveDone < driveFiles.length && (
                  <button onClick={() => { stopRef.current = true }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm transition-all"
                    style={{ border: "1px solid rgba(239,68,68,0.3)", color: "#fca5a5" }}
                    onMouseEnter={e => (e.currentTarget.style.background = "rgba(239,68,68,0.08)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                    <StopCircle size={16} />
                    Stop Import
                  </button>
                )}
              </div>
            )}

            {/* FILE UPLOAD PROGRESS VIEW */}
            {uploadView === "uploading" && (
              <div className="p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: "rgba(201,168,76,0.1)" }}>
                    <Image size={22} style={{ color: "var(--gold)" }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-sm">{uploadProgress.done} / {uploadProgress.total} Photos</span>
                      <span className="text-sm" style={{ color: "var(--gold)" }}>{progressPct}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                      <div className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${progressPct}%`, background: "linear-gradient(to right, var(--gold), var(--gold-light))" }} />
                    </div>
                  </div>
                </div>

                <div className="rounded-xl p-4 mb-6 text-center" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
                  <p className="text-sm font-medium mb-1" style={{ color: "var(--gold)" }}>Uploading photos…</p>
                  <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>AI is detecting faces as each photo uploads</p>
                </div>

                <button onClick={() => { stopRef.current = true }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm transition-all"
                  style={{ border: "1px solid rgba(239,68,68,0.3)", color: "#fca5a5" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "rgba(239,68,68,0.08)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  <StopCircle size={16} />
                  Stop Upload
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.95)" }}
          onClick={() => setLightbox(null)}>
          <button className="absolute top-6 right-6 opacity-60 hover:opacity-100 transition-opacity">
            <X size={24} />
          </button>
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
                <button onClick={openUploadModal}
                  className="btn-gold px-5 py-2.5 text-sm flex items-center gap-2">
                  <Upload size={15} />
                  Upload Photos
                </button>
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
                Share the invite link with guests — they&apos;ll see only their own photos after scanning their face.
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
            <div className="mb-4 flex justify-center">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "rgba(201,168,76,0.08)" }}>
                <Image size={28} style={{ color: "rgba(201,168,76,0.4)" }} />
              </div>
            </div>
            <h2 className="text-xl font-semibold mb-2">No photos yet</h2>
            <p className="text-[var(--text-muted)] text-sm max-w-sm mx-auto">
              {userRole === "PHOTOGRAPHER"
                ? "Upload photos to get started. AI will detect and index every face automatically."
                : "No photos with your face found yet."}
            </p>
            {userRole === "PHOTOGRAPHER" && (
              <button onClick={openUploadModal} className="btn-gold mt-5 px-6 py-2.5 text-sm inline-flex items-center gap-2">
                <Upload size={14} />
                Upload Photos
              </button>
            )}
          </div>
        ) : (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3">
            {photos.map(photo => (
              <div key={photo.id} className="break-inside-avoid cursor-pointer group relative overflow-hidden rounded-lg"
                onClick={() => setLightbox(photo.s3Url)}>
                <img src={photo.s3Url} alt={photo.fileName}
                  className="w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy" />
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3"
                  style={{ background: "linear-gradient(to top, rgba(0,0,0,0.7), transparent)" }}>
                  <span className="text-xs text-white/80 truncate">{photo.fileName}</span>
                  <a href={photo.s3Url} download={photo.fileName}
                    onClick={e => e.stopPropagation()}
                    className="text-white/70 hover:text-white ml-2 shrink-0">
                    <Download size={15} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
