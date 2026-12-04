"use client"
import { useRef, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Navbar from "@/components/layout/Navbar"

type Step = "intro" | "camera" | "preview" | "done"

export default function RegisterFacePage() {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [step, setStep] = useState<Step>("intro")
  const [photoBlob, setPhotoBlob] = useState<Blob | null>(null)
  const [photoUrl, setPhotoUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function startCamera() {
    setStep("camera")
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false })
      if (videoRef.current) videoRef.current.srcObject = stream
    } catch {
      setError("Camera access denied. Please allow camera access.")
      setStep("intro")
    }
  }

  function capturePhoto() {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext("2d")!.drawImage(video, 0, 0)
    canvas.toBlob(blob => {
      if (!blob) return
      setPhotoBlob(blob)
      setPhotoUrl(URL.createObjectURL(blob))
      // Stop camera
      const stream = video.srcObject as MediaStream
      stream?.getTracks().forEach(t => t.stop())
      setStep("preview")
    }, "image/jpeg", 0.9)
  }

  function retake() {
    setPhotoBlob(null)
    setPhotoUrl("")
    setStep("intro")
  }

  async function submitSelfie() {
    if (!photoBlob) return
    setLoading(true)
    setError("")
    const token = localStorage.getItem("wp_token")
    if (!token) { router.push("/login"); return }

    const formData = new FormData()
    formData.append("selfie", photoBlob, "selfie.jpg")

    try {
      const res = await fetch("/api/faces/register", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })
      const data = await res.json()
      if (!data.success) { setError(data.error); return }
      setStep("done")
    } catch {
      setError("Something went wrong. Try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Navbar />
      <div className="max-w-lg mx-auto px-6 py-16 text-center">

        {step === "intro" && (
          <>
            <div className="text-6xl mb-6">🤳</div>
            <h1 className="text-3xl font-bold mb-4">Register Your Face</h1>
            <p className="text-[var(--text-muted)] mb-4">
              Take a quick selfie so our AI can find your photos in event galleries automatically.
            </p>
            <ul className="text-sm text-[var(--text-muted)] mb-8 space-y-2">
              <li>✓ Good lighting helps accuracy</li>
              <li>✓ Look directly at the camera</li>
              <li>✓ Remove sunglasses or masks</li>
            </ul>
            {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
            <button onClick={startCamera} className="btn-gold px-10 py-3 text-base">
              Open Camera
            </button>
            <p className="mt-4 text-xs text-[var(--text-muted)]">
              Your selfie is stored securely and only used for photo matching.
            </p>
          </>
        )}

        {step === "camera" && (
          <>
            <h1 className="text-2xl font-bold mb-6">Take Your Selfie</h1>
            <div className="relative rounded-2xl overflow-hidden mb-6 aspect-square max-w-sm mx-auto"
              style={{ border: "2px solid var(--gold)" }}>
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
              {/* Face guide overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-48 h-56 rounded-full border-2 border-dashed opacity-50" style={{ borderColor: "var(--gold)" }} />
              </div>
            </div>
            <canvas ref={canvasRef} className="hidden" />
            <button onClick={capturePhoto} className="btn-gold px-10 py-3 text-base">
              📸 Capture
            </button>
          </>
        )}

        {step === "preview" && (
          <>
            <h1 className="text-2xl font-bold mb-6">Looks good?</h1>
            <div className="rounded-2xl overflow-hidden mb-6 max-w-sm mx-auto aspect-square"
              style={{ border: "2px solid var(--gold)" }}>
              <img src={photoUrl} alt="Selfie preview" className="w-full h-full object-cover scale-x-[-1]" />
            </div>
            {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
            <div className="flex gap-4 justify-center">
              <button onClick={retake} className="px-8 py-3 rounded-lg border border-[var(--border)] hover:border-white transition-colors">
                Retake
              </button>
              <button onClick={submitSelfie} disabled={loading} className="btn-gold px-8 py-3 disabled:opacity-50">
                {loading ? "Registering…" : "Use This Photo"}
              </button>
            </div>
          </>
        )}

        {step === "done" && (
          <>
            <div className="text-6xl mb-6">🎉</div>
            <h1 className="text-3xl font-bold mb-4">You're all set!</h1>
            <p className="text-[var(--text-muted)] mb-8">
              Your face is registered. Join an event and we'll instantly find all your photos.
            </p>
            <button onClick={() => router.push("/dashboard")} className="btn-gold px-10 py-3 text-base">
              Go to Dashboard
            </button>
          </>
        )}
      </div>
    </div>
  )
}
