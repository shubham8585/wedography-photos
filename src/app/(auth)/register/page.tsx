"use client"
import { Suspense, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Camera, User, Mail, Phone, Lock, ArrowRight,
  Check, Scan, Download, Shield, Eye, EyeOff
} from "lucide-react"

const GOLD = "#C4973A"
const DARK = "#1A1310"
const CREAM = "#FBF8F3"

function RegisterForm() {
  const router = useRouter()
  const params = useSearchParams()
  const defaultRole = params.get("role") === "PHOTOGRAPHER" ? "PHOTOGRAPHER" : "GUEST"

  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", role: defaultRole })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!data.success) { setError(data.error); return }
      localStorage.setItem("wp_token", data.data.token)
      localStorage.setItem("wp_user", JSON.stringify(data.data.user))
      router.push(form.role === "GUEST" ? "/register-face" : "/dashboard")
    } catch {
      setError("Something went wrong. Try again.")
    } finally {
      setLoading(false)
    }
  }

  const benefits = [
    { icon: Camera, text: "Upload hundreds of photos in one go" },
    { icon: Scan, text: "AI face recognition matches guests instantly" },
    { icon: Download, text: "Guests download their photos privately" },
    { icon: Shield, text: "Encrypted storage on AWS S3" },
  ]

  return (
    <div className="min-h-screen flex" style={{ background: CREAM }}>
      {/* ── Left panel (branding) ── */}
      <div className="hidden lg:flex lg:w-5/12 flex-col justify-between p-14 relative overflow-hidden"
        style={{ background: DARK }}>
        {/* Background radial glow */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ backgroundImage: "radial-gradient(ellipse 70% 60% at 30% 60%, rgba(196,151,58,0.08), transparent)" }} />
        {/* Decorative circles */}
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
            For Photographers & Guests
          </p>
          <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(2rem,2.8vw,2.8rem)", fontWeight: 600, color: "#fff", lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 28 }}>
            Deliver memories<br />
            <em style={{ fontStyle: "italic", color: GOLD }}>to the right hands.</em>
          </h2>
          <ul className="space-y-4">
            {benefits.map((b, i) => (
              <li key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(196,151,58,0.12)", border: "1px solid rgba(196,151,58,0.15)" }}>
                  <b.icon size={15} style={{ color: GOLD }} strokeWidth={1.75} />
                </div>
                <span className="text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>{b.text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer */}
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
          <div className="mb-8">
            <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(1.9rem,3vw,2.5rem)", fontWeight: 600, color: DARK, lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 8 }}>
              Create your account
            </h1>
            <p className="text-sm" style={{ color: "rgba(26,19,16,0.45)" }}>
              Free to start. No credit card required.
            </p>
          </div>

          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3 mb-7">
            {[
              { role: "GUEST", icon: User, label: "Guest", sub: "Find my photos" },
              { role: "PHOTOGRAPHER", icon: Camera, label: "Photographer", sub: "Share photos" },
            ].map(({ role, icon: Icon, label, sub }) => (
              <button key={role} type="button"
                onClick={() => setForm(f => ({ ...f, role }))}
                className="relative p-4 rounded-2xl text-left transition-all"
                style={form.role === role
                  ? { background: DARK, border: `2px solid ${DARK}`, boxShadow: "0 4px 20px rgba(26,19,16,0.15)" }
                  : { background: "#fff", border: "2px solid rgba(0,0,0,0.08)", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-2.5"
                  style={form.role === role
                    ? { background: "rgba(196,151,58,0.15)" }
                    : { background: "rgba(0,0,0,0.05)" }}>
                  <Icon size={15}
                    style={{ color: form.role === role ? GOLD : "rgba(26,19,16,0.4)" }}
                    strokeWidth={1.75} />
                </div>
                <p className="text-sm font-semibold"
                  style={{ color: form.role === role ? "#fff" : DARK }}>{label}</p>
                <p className="text-[11px] mt-0.5"
                  style={{ color: form.role === role ? "rgba(255,255,255,0.4)" : "rgba(26,19,16,0.35)" }}>{sub}</p>
                {form.role === role && (
                  <div className="absolute top-3 right-3 w-4 h-4 rounded-full flex items-center justify-center"
                    style={{ background: GOLD }}>
                    <Check size={9} color="#fff" strokeWidth={3} />
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Name */}
            <div className="relative">
              <label className="block text-xs font-semibold tracking-wide uppercase mb-2"
                style={{ color: "rgba(26,19,16,0.4)", letterSpacing: "0.06em" }}>Full Name</label>
              <div className="relative">
                <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: "rgba(26,19,16,0.3)" }} strokeWidth={1.75} />
                <input type="text" required value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Your full name"
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm outline-none transition-all"
                  style={{ background: "#fff", border: "1.5px solid rgba(0,0,0,0.1)", color: DARK }}
                  onFocus={e => (e.target.style.borderColor = GOLD)}
                  onBlur={e => (e.target.style.borderColor = "rgba(0,0,0,0.1)")} />
              </div>
            </div>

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

            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold tracking-wide uppercase mb-2"
                style={{ color: "rgba(26,19,16,0.4)", letterSpacing: "0.06em" }}>
                Phone <span className="normal-case font-normal" style={{ color: "rgba(26,19,16,0.3)" }}>(optional)</span>
              </label>
              <div className="relative">
                <Phone size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: "rgba(26,19,16,0.3)" }} strokeWidth={1.75} />
                <input type="tel" value={form.phone}
                  onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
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
                <input type={showPass ? "text" : "password"} required minLength={6} value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="Min. 6 characters"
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
              className="w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2.5 mt-1 transition-all hover:scale-[1.01] disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ background: DARK, color: "#fff", boxShadow: "0 4px 20px rgba(26,19,16,0.18)" }}>
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Creating account…
                </>
              ) : (
                <>
                  Create {form.role === "GUEST" ? "Guest" : "Photographer"} Account
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm mt-7" style={{ color: "rgba(26,19,16,0.4)" }}>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold transition-colors hover:opacity-80" style={{ color: DARK }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function RegisterPage() {
  return <Suspense><RegisterForm /></Suspense>
}
