"use client"
import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Navbar from "@/components/layout/Navbar"

interface EventPreview {
  id: string
  name: string
  date: string
  description?: string
  _count: { photos: number; members: number }
}

export default function JoinPage() {
  const { code } = useParams<{ code: string }>()
  const router = useRouter()
  const [event, setEvent] = useState<EventPreview | null>(null)
  const [loading, setLoading] = useState(true)
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState("")
  const [joined, setJoined] = useState(false)

  useEffect(() => {
    fetch(`/api/events/join?code=${code}`)
      .then(r => r.json())
      .then(d => {
        if (d.success) setEvent(d.data)
        else setError("This invite link is invalid or has expired.")
      })
      .finally(() => setLoading(false))
  }, [code])

  async function handleJoin() {
    const token = localStorage.getItem("wp_token")
    if (!token) {
      // Save invite code and redirect to login
      localStorage.setItem("wp_pending_invite", code)
      router.push(`/login?redirect=/join/${code}`)
      return
    }

    setJoining(true)
    const res = await fetch("/api/events/join", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ inviteCode: code }),
    })
    const data = await res.json()
    if (data.success) {
      setJoined(true)
      setTimeout(() => router.push(`/events/${data.data.eventId}`), 1500)
    } else {
      setError(data.error)
    }
    setJoining(false)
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
      <div className="max-w-lg mx-auto px-6 py-20">
        <div className="card p-10 text-center">
          <div className="text-5xl mb-6">💍</div>
          {joined ? (
            <>
              <h2 className="text-2xl font-bold mb-2" style={{ color: "var(--gold)" }}>You&apos;re in!</h2>
              <p className="text-[var(--text-muted)] text-sm">Redirecting to your photos…</p>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold mb-1">{event?.name}</h2>
              <p className="text-[var(--text-muted)] text-sm mb-6">
                {event && new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              </p>
              {event?.description && (
                <p className="text-sm mb-6 max-w-xs mx-auto">{event.description}</p>
              )}
              <div className="flex justify-center gap-8 mb-8">
                <div>
                  <div className="text-2xl font-bold" style={{ color: "var(--gold)" }}>{event?._count.photos}</div>
                  <div className="text-xs text-[var(--text-muted)]">Photos</div>
                </div>
                <div>
                  <div className="text-2xl font-bold" style={{ color: "var(--gold)" }}>{event?._count.members}</div>
                  <div className="text-xs text-[var(--text-muted)]">Guests</div>
                </div>
              </div>
              <button onClick={handleJoin} disabled={joining} className="btn-gold w-full py-3 text-sm font-semibold disabled:opacity-50">
                {joining ? "Joining…" : "Join & View My Photos"}
              </button>
              <p className="text-xs text-[var(--text-muted)] mt-4">
                You&apos;ll see only photos where your face appears
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
