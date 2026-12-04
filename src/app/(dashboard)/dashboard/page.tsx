"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Navbar from "@/components/layout/Navbar"

interface Event {
  id: string
  name: string
  date: string
  isPublic: boolean
  _count: { photos: number; members: number }
}

export default function DashboardPage() {
  const router = useRouter()
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name: "", description: "", date: "", isPublic: false })
  const [creating, setCreating] = useState(false)
  const [user, setUser] = useState<{ name: string; role: string } | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem("wp_user")
    const token = localStorage.getItem("wp_token")
    if (!token) { router.push("/login"); return }
    if (stored) setUser(JSON.parse(stored))
    fetchEvents(token)
  }, [])

  async function fetchEvents(token: string) {
    setLoading(true)
    try {
      const res = await fetch("/api/events", { headers: { Authorization: `Bearer ${token}` } })
      const data = await res.json()
      if (data.success) setEvents(data.data)
    } finally {
      setLoading(false)
    }
  }

  async function createEvent(e: React.FormEvent) {
    e.preventDefault()
    setCreating(true)
    const token = localStorage.getItem("wp_token")!
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (data.success) {
      setShowCreate(false)
      setForm({ name: "", description: "", date: "", isPublic: false })
      fetchEvents(token)
    }
    setCreating(false)
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-bold">My Events</h1>
            <p className="text-[var(--text-muted)] mt-1 text-sm">
              {user?.role === "PHOTOGRAPHER" ? "Manage your event galleries" : "Events you've joined"}
            </p>
          </div>
          {user?.role === "PHOTOGRAPHER" && (
            <button onClick={() => setShowCreate(true)} className="btn-gold px-5 py-2.5 text-sm">
              + New Event
            </button>
          )}
        </div>

        {/* Create Event Modal */}
        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.7)" }}>
            <div className="card p-8 w-full max-w-md">
              <h2 className="text-xl font-bold mb-6">Create New Event</h2>
              <form onSubmit={createEvent} className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Event Name</label>
                  <input type="text" required value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Rahul & Priya's Wedding"
                    className="w-full px-4 py-3 rounded-lg text-sm outline-none"
                    style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Description <span className="text-[var(--text-muted)]">(optional)</span></label>
                  <textarea value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="A brief note about the event"
                    rows={2}
                    className="w-full px-4 py-3 rounded-lg text-sm outline-none resize-none"
                    style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Event Date</label>
                  <input type="date" required value={form.date}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    className="w-full px-4 py-3 rounded-lg text-sm outline-none"
                    style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}
                  />
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={form.isPublic}
                    onChange={e => setForm(f => ({ ...f, isPublic: e.target.checked }))}
                    className="w-4 h-4 rounded"
                  />
                  <span className="text-sm">Public event (anyone can join)</span>
                </label>
                <div className="flex gap-3 mt-2">
                  <button type="button" onClick={() => setShowCreate(false)}
                    className="flex-1 py-3 text-sm rounded-lg border border-[var(--border)] hover:border-white transition-colors">
                    Cancel
                  </button>
                  <button type="submit" disabled={creating} className="btn-gold flex-1 py-3 text-sm disabled:opacity-50">
                    {creating ? "Creating…" : "Create Event"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Events Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-[var(--text-muted)]">Loading events…</div>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-20 card">
            <div className="text-5xl mb-4">📷</div>
            <h2 className="text-xl font-semibold mb-2">No events yet</h2>
            <p className="text-[var(--text-muted)] text-sm mb-6">Create your first event to start sharing photos</p>
            {user?.role === "PHOTOGRAPHER" && (
              <button onClick={() => setShowCreate(true)} className="btn-gold px-6 py-2.5 text-sm">
                Create First Event
              </button>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map(event => (
              <Link key={event.id} href={`/events/${event.id}`}
                className="card p-6 hover:border-[var(--gold)] transition-colors block group">
                <div className="flex items-start justify-between mb-4">
                  <div className="text-3xl">🎊</div>
                  {event.isPublic && (
                    <span className="text-xs px-2 py-1 rounded-full" style={{ background: "rgba(212,168,83,0.1)", color: "var(--gold)" }}>
                      Public
                    </span>
                  )}
                </div>
                <h3 className="font-semibold text-lg mb-1 group-hover:text-[var(--gold)] transition-colors">{event.name}</h3>
                <p className="text-[var(--text-muted)] text-sm mb-4">
                  {new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                </p>
                <div className="flex gap-4 text-xs text-[var(--text-muted)]">
                  <span>📸 {event._count.photos} photos</span>
                  <span>👥 {event._count.members} guests</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
