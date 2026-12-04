"use client"
import { useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Navbar from "@/components/layout/Navbar"
import {
  Upload, HardDriveDownload, Download, Copy, Check, X,
  Image, ArrowRight, StopCircle, Camera, Users, ChevronLeft,
  Link as LinkIcon, Scan
} from "lucide-react"

const GOLD = "#C4973A"
const GOLD_LIGHT = "#E8C474"
const DARK = "#1A1310"
const CREAM = "#FBF8F3"
const WHITE = "#FFFFFF"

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

  const [uploadModal, setUploadModal] = useState(false)
  const [uploadView, setUploadView] = useState<UploadView>("options")
  const [uploadProgress, setUploadProgress] = useState({ done: 0, total: 0 })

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

  const inProgress = uploadView === "uploading" || uploadView === "drive-progress"

  return (
    <div className="min-h-screen" style={{ background: CREAM }}>
      <Navbar />

      {/* ── Upload Modal ── */}
      {uploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(26,19,16,0.6)", backdropFilter: "blur(4px)" }}
          onClick={e => { if (e.target === e.currentTarget) closeUploadModal() }}>
          <div className="w-full max-w-md rounded-2xl overflow-hidden"
            style={{ background: WHITE, boxShadow: "0 24px 80px rgba(0,0,0,0.2)" }}>

            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-5 border-b" style={{ borderColor: "rgba(0,0,0,0.07)" }}>
              <div>
                <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "1.4rem", fontWeight: 600, color: DARK, letterSpacing: "-0.015em" }}>
                  Upload Photos
                </h2>
                <p className="text-xs mt-0.5" style={{ color: "rgba(26,19,16,0.4)" }}>Choose how to add photos</p>
              </div>
              {!inProgress && (
                <button onClick={closeUploadModal}
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-all"
                  style={{ color: "rgba(26,19,16,0.4)" }}>
                  <X size={16} />
                </button>
              )}
            </div>

            {/* OPTIONS */}
            {uploadView === "options" && (
              <div className="p-5 space-y-3">
                <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileUpload} />

                {[
                  { icon: Upload, label: "From your Computer", sub: "Select photos from your device", onClick: () => fileRef.current?.click(), color: "#EEF2FF", ic: "#4F46E5" },
                  { icon: HardDriveDownload, label: "Google Drive Link", sub: "Paste a public folder link", onClick: () => setUploadView("drive-url"), color: "#F0FDF4", ic: "#16A34A" },
                ].map(opt => (
                  <button key={opt.label} onClick={opt.onClick}
                    className="w-full flex items-center justify-between px-5 py-4 rounded-2xl transition-all group"
                    style={{ background: CREAM, border: "1.5px solid rgba(0,0,0,0.07)" }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = GOLD)}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.07)")}>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: opt.color }}>
                        <opt.icon size={17} style={{ color: opt.ic }} strokeWidth={1.75} />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold" style={{ color: DARK }}>{opt.label}</p>
                        <p className="text-xs mt-0.5" style={{ color: "rgba(26,19,16,0.4)" }}>{opt.sub}</p>
                      </div>
                    </div>
                    <ArrowRight size={15} style={{ color: "rgba(26,19,16,0.25)" }} />
                  </button>
                ))}
              </div>
            )}

            {/* DRIVE URL */}
            {uploadView === "drive-url" && (
              <div className="p-6">
                <p className="text-sm mb-5 leading-relaxed" style={{ color: "rgba(26,19,16,0.5)" }}>
                  Paste your Google Drive folder link. The folder must be shared as{" "}
                  <span className="font-semibold" style={{ color: GOLD }}>"Anyone with the link can view"</span>.
                </p>
                <div className="flex gap-2">
                  <input type="url"
                    placeholder="https://drive.google.com/drive/folders/..."
                    value={driveUrl}
                    onChange={e => { setDriveUrl(e.target.value); setDriveError("") }}
                    onKeyDown={e => e.key === "Enter" && handleDriveSubmit()}
                    autoFocus
                    className="flex-1 px-4 py-3 rounded-xl text-sm outline-none transition-all"
                    style={{ background: CREAM, border: "1.5px solid rgba(0,0,0,0.1)", color: DARK }}
                    onFocus={e => (e.target.style.borderColor = GOLD)}
                    onBlur={e => (e.target.style.borderColor = "rgba(0,0,0,0.1)")} />
                  <button onClick={handleDriveSubmit} disabled={!driveUrl.trim()}
                    className="px-5 py-3 rounded-xl text-sm font-semibold disabled:opacity-40 transition-all"
                    style={{ background: DARK, color: "#fff" }}>
                    Import
                  </button>
                </div>
                {driveError && (
                  <p className="mt-3 text-xs px-3 py-2 rounded-lg" style={{ color: "#DC2626", background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)" }}>
                    {driveError}
                  </p>
                )}
                <button onClick={() => setUploadView("options")}
                  className="mt-4 flex items-center gap-1.5 text-xs font-medium transition-colors"
                  style={{ color: "rgba(26,19,16,0.35)" }}
                  onMouseEnter={e => (e.currentTarget.style.color = DARK)}
                  onMouseLeave={e => (e.currentTarget.style.color = "rgba(26,19,16,0.35)")}>
                  <ChevronLeft size={12} /> Back
                </button>
              </div>
            )}

            {/* PROGRESS (drive or file upload) */}
            {(uploadView === "drive-progress" || uploadView === "uploading") && (
              <div className="p-6">
                {/* Progress bar */}
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: "rgba(196,151,58,0.08)", border: "1px solid rgba(196,151,58,0.12)" }}>
                    <Scan size={19} style={{ color: GOLD }} strokeWidth={1.75} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold" style={{ color: DARK }}>
                        {uploadView === "drive-progress"
                          ? `${driveDone} / ${driveFiles.length} photos`
                          : `${uploadProgress.done} / ${uploadProgress.total} photos`}
                      </span>
                      <span className="text-sm font-bold" style={{ color: GOLD }}>{progressPct}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: "rgba(0,0,0,0.07)" }}>
                      <div className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${progressPct}%`, background: `linear-gradient(to right, ${GOLD}, ${GOLD_LIGHT})` }} />
                    </div>
                  </div>
                </div>

                {/* Status card */}
                <div className="rounded-2xl p-4 mb-5 text-center" style={{ background: CREAM, border: "1px solid rgba(0,0,0,0.06)" }}>
                  {progressPct < 100 ? (
                    <>
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <div className="w-3 h-3 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: GOLD, borderTopColor: "transparent" }} />
                        <p className="text-sm font-semibold" style={{ color: GOLD }}>
                          {uploadView === "drive-progress" ? "Importing from Drive…" : "Uploading photos…"}
                        </p>
                      </div>
                      <p className="text-xs" style={{ color: "rgba(26,19,16,0.4)" }}>AI is detecting faces as each photo is added</p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold mb-1" style={{ color: "#16A34A" }}>Import complete!</p>
                      <p className="text-xs" style={{ color: "rgba(26,19,16,0.4)" }}>All photos have been imported and indexed</p>
                    </>
                  )}
                </div>

                {progressPct < 100 && (
                  <button onClick={() => { stopRef.current = true }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all"
                    style={{ border: "1.5px solid rgba(239,68,68,0.2)", color: "#DC2626", background: "transparent" }}
                    onMouseEnter={e => (e.currentTarget.style.background = "rgba(239,68,68,0.04)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                    <StopCircle size={15} />
                    Stop {uploadView === "drive-progress" ? "Import" : "Upload"}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Lightbox ── */}
      {lightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.95)" }}
          onClick={() => setLightbox(null)}>
          <button className="absolute top-5 right-5 w-9 h-9 rounded-full flex items-center justify-center transition-all hover:bg-white/10"
            style={{ color: "rgba(255,255,255,0.7)" }}>
            <X size={20} />
          </button>
          <img src={lightbox} alt="Photo" className="max-h-[90vh] max-w-[90vw] object-contain rounded-xl" />
        </div>
      )}

      {/* ── Main content ── */}
      <div className="px-[7%] py-10">

        {/* Event header */}
        {event ? (
          <div className="mb-10">
            {/* Breadcrumb */}
            <button onClick={() => router.push("/dashboard")}
              className="flex items-center gap-1.5 text-xs font-medium mb-6 transition-colors"
              style={{ color: "rgba(26,19,16,0.4)" }}
              onMouseEnter={e => (e.currentTarget.style.color = DARK)}
              onMouseLeave={e => (e.currentTarget.style.color = "rgba(26,19,16,0.4)")}>
              <ChevronLeft size={13} /> Back to Dashboard
            </button>

            <div className="flex items-start justify-between flex-wrap gap-6">
              <div>
                <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(1.8rem,3vw,2.8rem)", fontWeight: 600, color: DARK, lineHeight: 1.1, letterSpacing: "-0.025em", marginBottom: 6 }}>
                  {event.name}
                </h1>
                <p className="text-sm" style={{ color: "rgba(26,19,16,0.4)" }}>
                  {new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                </p>
                {event.description && (
                  <p className="text-sm mt-2 max-w-xl" style={{ color: "rgba(26,19,16,0.55)" }}>{event.description}</p>
                )}
              </div>

              {/* Stats */}
              <div className="flex gap-3">
                {[
                  { icon: Image, value: event._count.photos, label: "Photos" },
                  { icon: Users, value: event._count.members, label: "Guests" },
                ].map(s => (
                  <div key={s.label} className="px-5 py-4 rounded-2xl text-center"
                    style={{ background: WHITE, border: "1px solid rgba(0,0,0,0.07)", minWidth: 90 }}>
                    <s.icon size={14} style={{ color: GOLD, margin: "0 auto 4px" }} strokeWidth={1.75} />
                    <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "1.6rem", fontWeight: 600, color: DARK, lineHeight: 1 }}>
                      {s.value}
                    </div>
                    <div className="text-[11px] mt-1" style={{ color: "rgba(26,19,16,0.4)" }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action bar */}
            <div className="mt-7 flex flex-wrap gap-3 items-center">
              {userRole === "PHOTOGRAPHER" && (
                <button onClick={openUploadModal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-[1.02]"
                  style={{ background: DARK, color: "#fff", boxShadow: "0 4px 16px rgba(26,19,16,0.15)" }}>
                  <Upload size={14} strokeWidth={2} />
                  Upload Photos
                </button>
              )}

              <button onClick={copyInviteLink}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
                style={copied
                  ? { background: "#16A34A", color: "#fff" }
                  : { background: WHITE, color: DARK, border: "1.5px solid rgba(0,0,0,0.1)" }}>
                {copied ? <Check size={14} strokeWidth={2.5} /> : <LinkIcon size={14} strokeWidth={1.75} />}
                {copied ? "Link Copied!" : "Copy Invite Link"}
              </button>

              {photos.length > 0 && (
                <button onClick={downloadAll} disabled={downloading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-50"
                  style={{ background: WHITE, color: DARK, border: "1.5px solid rgba(0,0,0,0.1)" }}>
                  <Download size={14} strokeWidth={1.75} />
                  {downloading ? "Downloading…" : `Download All (${photos.length})`}
                </button>
              )}
            </div>

            {userRole === "PHOTOGRAPHER" && (
              <p className="text-xs mt-3" style={{ color: "rgba(26,19,16,0.35)" }}>
                Share the invite link — guests scan their face and see only their own photos.
              </p>
            )}
          </div>
        ) : (
          <div className="h-32 flex items-center">
            <div className="rounded-xl animate-pulse w-72 h-10" style={{ background: WHITE }} />
          </div>
        )}

        {/* Photo Grid */}
        {loading ? (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3">
            {[1,2,3,4,5,6,7,8].map(i => (
              <div key={i} className="break-inside-avoid rounded-xl animate-pulse"
                style={{ background: WHITE, aspectRatio: i % 3 === 0 ? "1/1.4" : "1/1" }} />
            ))}
          </div>
        ) : photos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-28 text-center rounded-2xl"
            style={{ background: WHITE, border: "1px solid rgba(0,0,0,0.06)" }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
              style={{ background: "rgba(196,151,58,0.08)", border: "1px solid rgba(196,151,58,0.1)" }}>
              <Image size={24} style={{ color: "rgba(196,151,58,0.5)" }} strokeWidth={1.5} />
            </div>
            <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "1.5rem", fontWeight: 600, color: DARK, marginBottom: 8 }}>
              No photos yet
            </h2>
            <p className="text-sm mb-7 max-w-xs" style={{ color: "rgba(26,19,16,0.4)" }}>
              {userRole === "PHOTOGRAPHER"
                ? "Upload photos to get started. AI will detect and index every face."
                : "No photos with your face found yet."}
            </p>
            {userRole === "PHOTOGRAPHER" && (
              <button onClick={openUploadModal}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold"
                style={{ background: DARK, color: "#fff" }}>
                <Upload size={14} />
                Upload Photos
              </button>
            )}
          </div>
        ) : (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3">
            {photos.map(photo => (
              <div key={photo.id} className="break-inside-avoid cursor-pointer group relative overflow-hidden rounded-xl"
                style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.07)" }}
                onClick={() => setLightbox(photo.s3Url)}>
                <img src={photo.s3Url} alt={photo.fileName}
                  className="w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy" />
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3"
                  style={{ background: "linear-gradient(to top, rgba(26,19,16,0.75), transparent)" }}>
                  <span className="text-xs text-white/70 truncate">{photo.fileName}</span>
                  <a href={photo.s3Url} download={photo.fileName}
                    onClick={e => e.stopPropagation()}
                    className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:bg-white/20 ml-2 flex-shrink-0"
                    style={{ color: "rgba(255,255,255,0.8)" }}>
                    <Download size={13} strokeWidth={2} />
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
