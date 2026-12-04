"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Navbar from "@/components/layout/Navbar"
import {
  Camera, CalendarDays, Image, Users, Plus, X,
  ArrowRight, Lock, Globe, AlertCircle
} from "lucide-react"

const GOLD = "#C4973A"
const DARK = "#1A1310"
const CREAM = "#FBF8F3"
const WHITE = "#FFFFFF"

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

  const isPhotographer = user?.role === "PHOTOGRAPHER"

  return (
    <div className="min-h-screen" style={{ background: CREAM }}>
      <Navbar />

      {/* Create Event Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(26,19,16,0.6)", backdropFilter: "blur(4px)" }}>
          <div className="w-full max-w-md rounded-2xl overflow-hidden"
            style={{ background: WHITE, boxShadow: "0 24px 80px rgba(0,0,0,0.2)" }}>

            {/* Modal header */}
            <div className="flex items-center justify-between px-7 py-5 border-b" style={{ borderColor: "rgba(0,0,0,0.07)" }}>
              <div>
                <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "1.5rem", fontWeight: 600, color: DARK, letterSpacing: "-0.015em" }}>
                  New Event
                </h2>
                <p className="text-xs mt-0.5" style={{ color: "rgba(26,19,16,0.4)" }}>Create a new photo gallery</p>
              </div>
              <button onClick={() => setShowCreate(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-gray-100"
                style={{ color: "rgba(26,19,16,0.4)" }}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={createEvent} className="p-7 flex flex-col gap-5">
              {/* Event Name */}
              <div>
                <label className="block text-xs font-semibold tracking-wide uppercase mb-2"
                  style={{ color: "rgba(26,19,16,0.4)", letterSpacing: "0.06em" }}>Event Name</label>
                <input type="text" required value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Rahul & Priya's Wedding"
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                  style={{ background: CREAM, border: "1.5px solid rgba(0,0,0,0.1)", color: DARK }}
                  onFocus={e => (e.target.style.borderColor = GOLD)}
                  onBlur={e => (e.target.style.borderColor = "rgba(0,0,0,0.1)")} />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold tracking-wide uppercase mb-2"
                  style={{ color: "rgba(26,19,16,0.4)", letterSpacing: "0.06em" }}>
                  Description <span className="normal-case font-normal" style={{ color: "rgba(26,19,16,0.3)" }}>(optional)</span>
                </label>
                <textarea value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="A brief note about the event"
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none transition-all"
                  style={{ background: CREAM, border: "1.5px solid rgba(0,0,0,0.1)", color: DARK }}
                  onFocus={e => (e.target.style.borderColor = GOLD)}
                  onBlur={e => (e.target.style.borderColor = "rgba(0,0,0,0.1)")} />
              </div>

              {/* Date */}
              <div>
                <label className="block text-xs font-semibold tracking-wide uppercase mb-2"
                  style={{ color: "rgba(26,19,16,0.4)", letterSpacing: "0.06em" }}>Event Date</label>
                <div className="relative">
                  <CalendarDays size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: "rgba(26,19,16,0.3)" }} strokeWidth={1.75} />
                  <input type="date" required value={form.date}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    className="w-full pl-11 pr-4 py-3 rounded-xl text-sm outline-none transition-all"
                    style={{ background: CREAM, border: "1.5px solid rgba(0,0,0,0.1)", color: DARK }}
                    onFocus={e => (e.target.style.borderColor = GOLD)}
                    onBlur={e => (e.target.style.borderColor = "rgba(0,0,0,0.1)")} />
                </div>
              </div>

              {/* Visibility toggle */}
              <div className="flex items-center gap-4 p-4 rounded-xl" style={{ background: CREAM, border: "1.5px solid rgba(0,0,0,0.07)" }}>
                <div className="flex-1">
                  <p className="text-sm font-semibold" style={{ color: DARK }}>
                    {form.isPublic ? "Public event" : "Private event"}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: "rgba(26,19,16,0.4)" }}>
                    {form.isPublic ? "Anyone with the link can view" : "Only invited guests can access"}
                  </p>
                </div>
                <button type="button"
                  onClick={() => setForm(f => ({ ...f, isPublic: !f.isPublic }))}
                  className="w-11 h-6 rounded-full relative transition-all flex-shrink-0"
                  style={{ background: form.isPublic ? GOLD : "rgba(0,0,0,0.12)" }}>
                  <div className="w-4 h-4 rounded-full bg-white absolute top-1 transition-all"
                    style={{ left: form.isPublic ? "calc(100% - 20px)" : "4px", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
                </button>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowCreate(false)}
                  className="flex-1 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ border: "1.5px solid rgba(0,0,0,0.1)", color: "rgba(26,19,16,0.5)", background: "transparent" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(0,0,0,0.25)"; e.currentTarget.style.color = DARK }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(0,0,0,0.1)"; e.currentTarget.style.color = "rgba(26,19,16,0.5)" }}>
                  Cancel
                </button>
                <button type="submit" disabled={creating}
                  className="flex-1 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-60"
                  style={{ background: DARK, color: "#fff" }}>
                  {creating ? (
                    <><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />Creating…</>
                  ) : (
                    <><Plus size={15} />Create Event</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Page content */}
      <div className="px-[7%] py-10">

        {/* Header */}
        <div className="flex items-start justify-between mb-10 flex-wrap gap-4">
          <div>
            <p className="text-xs font-bold tracking-widest uppercase mb-2" style={{ color: GOLD }}>
              {isPhotographer ? "Photographer" : "Guest"}
            </p>
            <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(2rem,3vw,2.8rem)", fontWeight: 600, color: DARK, lineHeight: 1.1, letterSpacing: "-0.025em" }}>
              {user ? `Welcome, ${user.name.split(" ")[0]}` : "My Events"}
            </h1>
            <p className="text-sm mt-1.5" style={{ color: "rgba(26,19,16,0.45)" }}>
              {isPhotographer ? "Manage your event galleries and share photos" : "Events you've joined"}
            </p>
          </div>
          {isPhotographer && (
            <button onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-[1.02]"
              style={{ background: DARK, color: "#fff", boxShadow: "0 4px 16px rgba(26,19,16,0.15)" }}>
              <Plus size={15} />
              New Event
            </button>
          )}
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map(i => (
              <div key={i} className="rounded-2xl animate-pulse" style={{ background: WHITE, height: 180, border: "1px solid rgba(0,0,0,0.06)" }} />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-28 text-center rounded-2xl"
            style={{ background: WHITE, border: "1px solid rgba(0,0,0,0.06)" }}>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5"
              style={{ background: "rgba(196,151,58,0.08)", border: "1px solid rgba(196,151,58,0.1)" }}>
              <Camera size={26} style={{ color: "rgba(196,151,58,0.5)" }} strokeWidth={1.5} />
            </div>
            <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "1.5rem", fontWeight: 600, color: DARK, marginBottom: 8 }}>
              No events yet
            </h2>
            <p className="text-sm mb-7 max-w-xs" style={{ color: "rgba(26,19,16,0.4)" }}>
              {isPhotographer ? "Create your first event to start sharing photos with guests." : "You haven't joined any events yet."}
            </p>
            {isPhotographer && (
              <button onClick={() => setShowCreate(true)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold"
                style={{ background: DARK, color: "#fff" }}>
                <Plus size={15} />
                Create First Event
              </button>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {events.map(event => (
              <Link key={event.id} href={`/events/${event.id}`}
                className="group block p-6 rounded-2xl transition-all hover:-translate-y-1"
                style={{ background: WHITE, border: "1px solid rgba(0,0,0,0.07)", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 12px 40px rgba(0,0,0,0.1)")}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)")}>

                {/* Card top */}
                <div className="flex items-start justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{ background: "rgba(196,151,58,0.08)", border: "1px solid rgba(196,151,58,0.1)" }}>
                    <Camera size={18} style={{ color: GOLD }} strokeWidth={1.75} />
                  </div>
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold"
                    style={event.isPublic
                      ? { background: "rgba(196,151,58,0.08)", color: GOLD }
                      : { background: "rgba(0,0,0,0.05)", color: "rgba(26,19,16,0.4)" }}>
                    {event.isPublic ? <Globe size={10} strokeWidth={2} /> : <Lock size={10} strokeWidth={2} />}
                    {event.isPublic ? "Public" : "Private"}
                  </div>
                </div>

                {/* Event name & date */}
                <h3 className="font-semibold text-[15px] mb-1 transition-colors group-hover:text-[#C4973A]"
                  style={{ color: DARK, letterSpacing: "-0.01em" }}>
                  {event.name}
                </h3>
                <p className="text-xs mb-5" style={{ color: "rgba(26,19,16,0.4)" }}>
                  {new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                </p>

                {/* Stats row */}
                <div className="flex items-center gap-3 pt-4 border-t" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
                  <div className="flex items-center gap-1.5 text-xs" style={{ color: "rgba(26,19,16,0.5)" }}>
                    <Image size={12} strokeWidth={2} style={{ color: GOLD }} />
                    <span>{event._count.photos} photos</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs" style={{ color: "rgba(26,19,16,0.5)" }}>
                    <Users size={12} strokeWidth={2} style={{ color: GOLD }} />
                    <span>{event._count.members} guests</span>
                  </div>
                  <div className="ml-auto">
                    <ArrowRight size={14} style={{ color: "rgba(26,19,16,0.25)" }} className="group-hover:text-[#C4973A] transition-colors" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
