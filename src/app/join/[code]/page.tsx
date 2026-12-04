"use client"
import { useEffect, useRef, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import {
  Camera, Scan, Download, Image, Users, CalendarDays,
  X, AlertCircle, RefreshCw, CheckCircle
} from "lucide-react"

const GOLD = "#C4973A"
const GOLD_LIGHT = "#E8C474"
const DARK = "#1A1310"
const CREAM = "#FBF8F3"
const WHITE = "#FFFFFF"

interface EventPreview {
  id: string
  name: string
  date: string
  description?: string
  _count: { photos: number; members: number }
}

interface Photo {
  id: string
  s3Url: string
  fileName: string
}

export default function JoinPage() {
  const { code } = useParams<{ code: string }>()
  const [event, setEvent] = useState<EventPreview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [step, setStep] = useState<"preview" | "selfie" | "results">("preview")
  const [matching, setMatching] = useState(false)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [matched, setMatched] = useState(false)
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null)
  const [lightbox, setLightbox] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch(`/api/events/join?code=${code}`)
      .then(r => r.json())
      .then(d => {
        if (d.success) setEvent(d.data)
        else setError("This invite link is invalid or has expired.")
      })
      .finally(() => setLoading(false))
  }, [code])

  async function compressImage(file: File, maxWidth = 800): Promise<Blob> {
    return new Promise(resolve => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width)
        const canvas = document.createElement("canvas")
        canvas.width = img.width * scale
        canvas.height = img.height * scale
        canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height)
        canvas.toBlob(b => resolve(b!), "image/jpeg", 0.85)
      }
      img.src = URL.createObjectURL(file)
    })
  }

  async function handleSelfie(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !event) return

    setSelfiePreview(URL.createObjectURL(file))
    setStep("selfie")
    setMatching(true)
    setError("")

    const compressed = await compressImage(file)
    const formData = new FormData()
    formData.append("eventId", event.id)
    formData.append("selfie", compressed, "selfie.jpg")

    const res = await fetch("/api/photos/match", { method: "POST", body: formData })
    const data = await res.json()

    setMatching(false)
    if (!data.success) {
      setError(data.error || "Could not detect face. Try a clearer photo.")
      return
    }
    setPhotos(data.data)
    setMatched(data.matched)
    setStep("results")
  }

  function resetScan() {
    setStep("preview")
    setSelfiePreview(null)
    setError("")
    setPhotos([])
    if (fileRef.current) fileRef.current.value = ""
  }

  // ── Loading ──
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: CREAM }}>
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: GOLD, borderTopColor: "transparent" }} />
        <p className="text-sm" style={{ color: "rgba(26,19,16,0.4)" }}>Loading invite…</p>
      </div>
    </div>
  )

  // ── Invalid invite ──
  if (error && !event) return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: CREAM }}>
      <div className="w-full max-w-sm text-center p-10 rounded-2xl"
        style={{ background: WHITE, border: "1px solid rgba(0,0,0,0.07)", boxShadow: "0 8px 40px rgba(0,0,0,0.08)" }}>
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5"
          style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.12)" }}>
          <AlertCircle size={24} style={{ color: "#DC2626" }} strokeWidth={1.5} />
        </div>
        <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "1.5rem", fontWeight: 600, color: DARK, marginBottom: 8 }}>
          Invalid Invite
        </h2>
        <p className="text-sm mb-6" style={{ color: "rgba(26,19,16,0.5)" }}>{error}</p>
        <Link href="/" className="text-sm font-semibold" style={{ color: GOLD }}>Return to Home</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen" style={{ background: CREAM }}>
      {/* Minimal nav */}
      <div className="px-[7%] h-[60px] flex items-center justify-between border-b" style={{ background: WHITE, borderColor: "rgba(0,0,0,0.07)" }}>
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: DARK }}>
            <Camera size={13} color="#fff" strokeWidth={2} />
          </div>
          <span style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 17, fontWeight: 600, color: DARK }}>Wedography</span>
        </Link>
        <span className="text-xs font-medium px-3 py-1 rounded-full"
          style={{ background: "rgba(196,151,58,0.08)", color: GOLD, border: "1px solid rgba(196,151,58,0.15)" }}>
          Guest Access
        </span>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.95)" }}
          onClick={() => setLightbox(null)}>
          <button className="absolute top-5 right-5 w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10 transition-all"
            style={{ color: "rgba(255,255,255,0.7)" }}>
            <X size={20} />
          </button>
          <img src={lightbox} alt="Photo" className="max-h-[90vh] max-w-[90vw] object-contain rounded-xl" />
        </div>
      )}

      <div className="max-w-2xl mx-auto px-6 py-12">

        {/* Event card */}
        {event && (
          <div className="mb-8 p-6 rounded-2xl"
            style={{ background: WHITE, border: "1px solid rgba(0,0,0,0.07)", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(196,151,58,0.08)", border: "1px solid rgba(196,151,58,0.1)" }}>
                <Camera size={17} style={{ color: GOLD }} strokeWidth={1.75} />
              </div>
              <div>
                <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "1.5rem", fontWeight: 600, color: DARK, lineHeight: 1.1, letterSpacing: "-0.015em" }}>
                  {event.name}
                </h1>
                <p className="text-xs mt-0.5 flex items-center gap-1.5" style={{ color: "rgba(26,19,16,0.4)" }}>
                  <CalendarDays size={11} strokeWidth={2} />
                  {new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                </p>
              </div>
            </div>
            <div className="flex gap-4 pt-4 border-t" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
              <div className="flex items-center gap-1.5 text-xs" style={{ color: "rgba(26,19,16,0.5)" }}>
                <Image size={12} strokeWidth={2} style={{ color: GOLD }} />
                <span>{event._count.photos} photos</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs" style={{ color: "rgba(26,19,16,0.5)" }}>
                <Users size={12} strokeWidth={2} style={{ color: GOLD }} />
                <span>{event._count.members} guests</span>
              </div>
            </div>
          </div>
        )}

        {/* ── Step: take selfie ── */}
        {step === "preview" && (
          <div className="rounded-2xl overflow-hidden"
            style={{ background: WHITE, border: "1px solid rgba(0,0,0,0.07)", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
            {/* Dark top section */}
            <div className="p-8 text-center relative overflow-hidden" style={{ background: DARK }}>
              <div className="absolute inset-0 pointer-events-none"
                style={{ backgroundImage: "radial-gradient(ellipse 60% 50% at 50% 60%, rgba(196,151,58,0.1), transparent)" }} />
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-2 flex items-center justify-center mx-auto mb-4"
                  style={{ borderColor: "rgba(196,151,58,0.4)", background: "rgba(196,151,58,0.1)" }}>
                  <Scan size={32} style={{ color: GOLD }} strokeWidth={1.25} />
                </div>
                <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "1.8rem", fontWeight: 600, color: "#fff", marginBottom: 8, letterSpacing: "-0.015em" }}>
                  Find Your Photos
                </h2>
                <p className="text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
                  Upload a selfie — AI instantly finds all your photos.<br />
                  <span className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>No account needed. Selfie is not stored.</span>
                </p>
              </div>
            </div>
            {/* CTA */}
            <div className="p-6">
              <input ref={fileRef} type="file" accept="image/*" capture="user" className="hidden" onChange={handleSelfie} />
              <button onClick={() => fileRef.current?.click()}
                className="w-full py-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2.5 transition-all hover:scale-[1.01]"
                style={{ background: `linear-gradient(135deg,${GOLD},${GOLD_LIGHT})`, color: "#fff", boxShadow: `0 6px 24px rgba(196,151,58,0.3)` }}>
                <Camera size={16} strokeWidth={2} />
                Upload My Selfie
              </button>
              <p className="text-center text-xs mt-3" style={{ color: "rgba(26,19,16,0.3)" }}>
                Works best with a clear, well-lit photo facing the camera
              </p>
            </div>
          </div>
        )}

        {/* ── Step: scanning ── */}
        {step === "selfie" && (
          <div className="rounded-2xl p-10 text-center"
            style={{ background: WHITE, border: "1px solid rgba(0,0,0,0.07)", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
            {selfiePreview && (
              <img src={selfiePreview} alt="Your selfie"
                className="w-20 h-20 rounded-full object-cover mx-auto mb-6 border-2"
                style={{ borderColor: GOLD, boxShadow: `0 0 0 4px rgba(196,151,58,0.1)` }} />
            )}
            {matching ? (
              <>
                <div className="flex items-center justify-center gap-2 mb-3">
                  <div className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
                    style={{ borderColor: GOLD, borderTopColor: "transparent" }} />
                  <h2 className="text-base font-semibold" style={{ color: DARK }}>Finding your photos…</h2>
                </div>
                <p className="text-sm" style={{ color: "rgba(26,19,16,0.4)" }}>
                  AI is scanning {event?._count.photos} photos
                </p>
                {/* Animated progress dots */}
                <div className="flex items-center justify-center gap-1.5 mt-5">
                  {[0, 0.2, 0.4].map((d, i) => (
                    <div key={i} className="w-2 h-2 rounded-full animate-bounce"
                      style={{ background: GOLD, animationDelay: `${d}s` }} />
                  ))}
                </div>
              </>
            ) : error ? (
              <>
                <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)" }}>
                  <AlertCircle size={22} style={{ color: "#DC2626" }} strokeWidth={1.5} />
                </div>
                <p className="text-sm mb-5" style={{ color: "#DC2626" }}>{error}</p>
                <button onClick={resetScan}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold"
                  style={{ background: DARK, color: "#fff" }}>
                  <RefreshCw size={14} />
                  Try Again
                </button>
              </>
            ) : null}
          </div>
        )}

        {/* ── Step: results ── */}
        {step === "results" && (
          <div>
            {/* Result header */}
            <div className="mb-6 p-6 rounded-2xl"
              style={{ background: WHITE, border: "1px solid rgba(0,0,0,0.07)", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
              <div className="flex items-center gap-4">
                {selfiePreview && (
                  <img src={selfiePreview} alt="Your selfie"
                    className="w-14 h-14 rounded-full object-cover flex-shrink-0 border-2"
                    style={{ borderColor: GOLD }} />
                )}
                <div className="flex-1">
                  {matched ? (
                    <>
                      <div className="flex items-center gap-2 mb-1">
                        <CheckCircle size={16} style={{ color: "#16A34A" }} strokeWidth={2} />
                        <h2 className="font-semibold text-sm" style={{ color: DARK }}>
                          Found {photos.length} photo{photos.length !== 1 ? "s" : ""} with you
                        </h2>
                      </div>
                      <p className="text-xs" style={{ color: "rgba(26,19,16,0.4)" }}>
                        Tap any photo to view full size, or download individually
                      </p>
                    </>
                  ) : (
                    <>
                      <h2 className="font-semibold text-sm mb-1" style={{ color: DARK }}>No photos found with your face</h2>
                      <p className="text-xs" style={{ color: "rgba(26,19,16,0.4)" }}>
                        Try a clearer selfie, or the photographer may still be uploading.
                      </p>
                    </>
                  )}
                </div>
                <button onClick={resetScan}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all flex-shrink-0"
                  style={{ border: "1.5px solid rgba(0,0,0,0.1)", color: "rgba(26,19,16,0.5)", background: "transparent" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = DARK; e.currentTarget.style.color = DARK }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(0,0,0,0.1)"; e.currentTarget.style.color = "rgba(26,19,16,0.5)" }}>
                  <RefreshCw size={12} />
                  Scan again
                </button>
              </div>
            </div>

            {/* Photos */}
            {photos.length > 0 && (
              <div className="columns-2 md:columns-3 gap-3 space-y-3">
                {photos.map(photo => (
                  <div key={photo.id}
                    className="break-inside-avoid cursor-pointer group relative overflow-hidden rounded-xl"
                    style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.07)" }}
                    onClick={() => setLightbox(photo.s3Url)}>
                    <img src={photo.s3Url} alt={photo.fileName}
                      className="w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy" />
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-2"
                      style={{ background: "linear-gradient(to top, rgba(26,19,16,0.7), transparent)" }}>
                      <a href={photo.s3Url} download={photo.fileName}
                        onClick={e => e.stopPropagation()}
                        className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/20 transition-all"
                        style={{ color: "rgba(255,255,255,0.9)" }}>
                        <Download size={13} strokeWidth={2} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
