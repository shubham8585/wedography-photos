"use client"
import { useEffect, useRef, useState } from "react"
import { useParams } from "next/navigation"
import Navbar from "@/components/layout/Navbar"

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

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
      <div className="text-[var(--text-muted)]">Loading invite…</div>
    </div>
  )

  if (error && !event) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
      <div className="card max-w-md w-full text-center p-10">
        <div className="text-5xl mb-4">🔗</div>
        <h2 className="text-xl font-bold mb-2">Invalid Invite</h2>
        <p className="text-[var(--text-muted)] text-sm">{error}</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Navbar />

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.95)" }}
          onClick={() => setLightbox(null)}>
          <button className="absolute top-6 right-6 text-white text-2xl opacity-70 hover:opacity-100">✕</button>
          <img src={lightbox} alt="Photo" className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg" />
        </div>
      )}

      <div className="max-w-2xl mx-auto px-4 py-10">
        {/* Event header */}
        {event && (
          <div className="text-center mb-8">
            <div className="text-4xl mb-3">💍</div>
            <h1 className="text-2xl font-bold">{event.name}</h1>
            <p className="text-[var(--text-muted)] text-sm mt-1">
              {new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </p>
            <div className="flex justify-center gap-8 mt-4">
              <div>
                <div className="text-xl font-bold" style={{ color: "var(--gold)" }}>{event._count.photos}</div>
                <div className="text-xs text-[var(--text-muted)]">Photos</div>
              </div>
              <div>
                <div className="text-xl font-bold" style={{ color: "var(--gold)" }}>{event._count.members}</div>
                <div className="text-xs text-[var(--text-muted)]">Guests</div>
              </div>
            </div>
          </div>
        )}

        {/* Step: preview — take selfie */}
        {step === "preview" && (
          <div className="card p-8 text-center">
            <div className="text-5xl mb-4">🤳</div>
            <h2 className="text-xl font-bold mb-2">Find Your Photos</h2>
            <p className="text-[var(--text-muted)] text-sm mb-6">
              Upload a selfie — AI will instantly find all photos with your face.<br />
              <span className="text-xs">No account needed.</span>
            </p>
            <input ref={fileRef} type="file" accept="image/*" capture="user" className="hidden" onChange={handleSelfie} />
            <button onClick={() => fileRef.current?.click()} className="btn-gold w-full py-3 text-sm font-semibold">
              📸 Upload My Selfie
            </button>
            <p className="text-xs text-[var(--text-muted)] mt-4">
              Your selfie is only used to find your photos and is not stored.
            </p>
          </div>
        )}

        {/* Step: processing selfie */}
        {step === "selfie" && (
          <div className="card p-8 text-center">
            {selfiePreview && (
              <img src={selfiePreview} alt="Your selfie" className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border-2" style={{ borderColor: "var(--gold)" }} />
            )}
            {matching ? (
              <>
                <div className="text-2xl mb-3">🔍</div>
                <h2 className="text-lg font-semibold mb-1">Finding your photos…</h2>
                <p className="text-[var(--text-muted)] text-sm">AI is scanning {event?._count.photos} photos</p>
              </>
            ) : error ? (
              <>
                <div className="text-2xl mb-3">⚠️</div>
                <p className="text-sm mb-4" style={{ color: "#f87171" }}>{error}</p>
                <button onClick={() => { setStep("preview"); setError(""); setSelfiePreview(null) }}
                  className="btn-gold px-6 py-2 text-sm">Try Again</button>
              </>
            ) : null}
          </div>
        )}

        {/* Step: results */}
        {step === "results" && (
          <div>
            <div className="card p-6 text-center mb-6">
              {selfiePreview && (
                <img src={selfiePreview} alt="Your selfie" className="w-16 h-16 rounded-full object-cover mx-auto mb-3 border-2" style={{ borderColor: "var(--gold)" }} />
              )}
              {matched ? (
                <>
                  <h2 className="text-xl font-bold mb-1" style={{ color: "var(--gold)" }}>
                    Found {photos.length} photo{photos.length !== 1 ? "s" : ""} with you! 🎉
                  </h2>
                  <p className="text-[var(--text-muted)] text-sm">Tap any photo to view full size</p>
                </>
              ) : (
                <>
                  <h2 className="text-lg font-bold mb-1">No photos found with your face</h2>
                  <p className="text-[var(--text-muted)] text-sm mb-3">
                    Try a clearer selfie facing the camera, or the photographer may still be uploading photos.
                  </p>
                  <button onClick={() => { setStep("preview"); setSelfiePreview(null) }}
                    className="btn-gold px-6 py-2 text-sm">Try Again</button>
                </>
              )}
            </div>

            {photos.length > 0 && (
              <div className="columns-2 md:columns-3 gap-3 space-y-3">
                {photos.map(photo => (
                  <div key={photo.id} className="break-inside-avoid cursor-pointer group relative overflow-hidden rounded-lg"
                    onClick={() => setLightbox(photo.s3Url)}>
                    <img src={photo.s3Url} alt={photo.fileName}
                      className="w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy" />
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-2"
                      style={{ background: "linear-gradient(to top, rgba(0,0,0,0.6), transparent)" }}>
                      <a href={photo.s3Url} download={photo.fileName} onClick={e => e.stopPropagation()}
                        className="text-white text-sm">⬇️</a>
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
