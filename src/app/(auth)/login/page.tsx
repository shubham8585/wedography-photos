"use client"
import { Suspense, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Camera, Mail, Lock, ArrowRight,
  Scan, Download, Users, Eye, EyeOff
} from "lucide-react"

const GOLD = "#C4973A"
const DARK = "#1A1310"
const CREAM = "#FBF8F3"

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [form, setForm] = useState({ email: "", password: "" })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!data.success) { setError(data.error); return }
      localStorage.setItem("wp_token", data.data.token)
      localStorage.setItem("wp_user", JSON.stringify(data.data.user))
      const redirect = searchParams.get("redirect") || "/dashboard"
      router.push(redirect)
    } catch {
      setError("Something went wrong. Try again.")
    } finally {
      setLoading(false)
    }
  }

  const stats = [
    { icon: Camera, value: "500+", label: "Events delivered" },
    { icon: Scan, value: "99.9%", label: "Match accuracy" },
    { icon: Download, value: "<5s", label: "Find speed" },
    { icon: Users, value: "50K+", label: "Photos shared" },
  ]

  return (
    <div className="min-h-screen flex" style={{ background: CREAM }}>
      {/* ── Left panel (branding) ── */}
      <div className="hidden lg:flex lg:w-5/12 flex-col justify-between p-14 relative overflow-hidden"
        style={{ background: DARK }}>
        <div className="absolute inset-0 pointer-events-none"
          style={{ backgroundImage: "radial-gradient(ellipse 70% 60% at 30% 60%, rgba(196,151,58,0.08), transparent)" }} />
        <div className="absolute -bottom-32 -right-32 rounded-full pointer-events-none"
          style={{ width: 400, height: 400, border: "1px solid rgba(196,151,58,0.08)" }} />
        <div className="absolute -bottom-16 -right-16 rounded-full pointer-events-none"
          style={{ width: 240, height: 240, border: "1px solid rgba(196,151,58,0.06)" }} />

        {/* Logo */}
        <Link href="/" className="relative flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(196,151,58,0.15)", border: "1px solid rgba(196,151,58,0.2)" }}>
            <Camera size={17} style={{ color: GOLD }} strokeWidth={1.75} />
          </div>
          <span style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 22, fontWeight: 600, color: "#fff", letterSpacing: "-0.02em" }}>
            Wedography
          </span>
        </Link>

        {/* Main text */}
        <div className="relative">
          <p className="text-[11px] font-bold tracking-widest uppercase mb-5" style={{ color: GOLD }}>
            Welcome Back
          </p>
          <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(2rem,2.8vw,2.8rem)", fontWeight: 600, color: "#fff", lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 36 }}>
            Your events are<br />
            <em style={{ fontStyle: "italic", color: GOLD }}>waiting for you.</em>
          </h2>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3">
            {stats.map((s, i) => (
              <div key={i} className="rounded-2xl p-4"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center mb-3"
                  style={{ background: "rgba(196,151,58,0.12)" }}>
                  <s.icon size={14} style={{ color: GOLD }} strokeWidth={1.75} />
                </div>
                <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "1.5rem", fontWeight: 600, color: "#fff", lineHeight: 1 }}>
                  {s.value}
                </div>
                <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.35)" }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>
          © 2026 Wedography · AI-powered photo delivery
        </p>
      </div>

      {/* ── Right panel (form) ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-14 lg:px-16">
        <div className="w-full max-w-[420px]">
          {/* Mobile logo */}
          <Link href="/" className="lg:hidden flex items-center gap-2.5 mb-10">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: DARK }}>
              <Camera size={15} color="#fff" strokeWidth={2} />
            </div>
            <span style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 20, fontWeight: 600, color: DARK }}>Wedography</span>
          </Link>

          {/* Heading */}
          <div className="mb-9">
            <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(1.9rem,3vw,2.5rem)", fontWeight: 600, color: DARK, lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 8 }}>
              Welcome back
            </h1>
            <p className="text-sm" style={{ color: "rgba(26,19,16,0.45)" }}>
              Sign in to continue to your dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold tracking-wide uppercase mb-2"
                style={{ color: "rgba(26,19,16,0.4)", letterSpacing: "0.06em" }}>Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: "rgba(26,19,16,0.3)" }} strokeWidth={1.75} />
                <input type="email" required value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm outline-none transition-all"
                  style={{ background: "#fff", border: "1.5px solid rgba(0,0,0,0.1)", color: DARK }}
                  onFocus={e => (e.target.style.borderColor = GOLD)}
                  onBlur={e => (e.target.style.borderColor = "rgba(0,0,0,0.1)")} />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold tracking-wide uppercase mb-2"
                style={{ color: "rgba(26,19,16,0.4)", letterSpacing: "0.06em" }}>Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: "rgba(26,19,16,0.3)" }} strokeWidth={1.75} />
                <input type={showPass ? "text" : "password"} required value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-12 py-3.5 rounded-xl text-sm outline-none transition-all"
                  style={{ background: "#fff", border: "1.5px solid rgba(0,0,0,0.1)", color: DARK }}
                  onFocus={e => (e.target.style.borderColor = GOLD)}
                  onBlur={e => (e.target.style.borderColor = "rgba(0,0,0,0.1)")} />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                  style={{ color: "rgba(26,19,16,0.3)" }}>
                  {showPass ? <EyeOff size={15} strokeWidth={1.75} /> : <Eye size={15} strokeWidth={1.75} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-3 px-4 py-3 rounded-xl text-sm"
                style={{ background: "rgba(239,68,68,0.06)", color: "#DC2626", border: "1px solid rgba(239,68,68,0.15)" }}>
                <div className="w-4 h-4 rounded-full border border-red-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span style={{ fontSize: 9, fontWeight: 700 }}>!</span>
                </div>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2.5 mt-2 transition-all hover:scale-[1.01] disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ background: DARK, color: "#fff", boxShadow: "0 4px 20px rgba(26,19,16,0.18)" }}>
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm mt-7" style={{ color: "rgba(26,19,16,0.4)" }}>
            No account yet?{" "}
            <Link href="/register" className="font-semibold transition-colors hover:opacity-80" style={{ color: DARK }}>
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>
}
