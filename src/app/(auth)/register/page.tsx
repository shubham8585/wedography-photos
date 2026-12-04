"use client"
import { Suspense, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"

function RegisterForm() {
  const router = useRouter()
  const params = useSearchParams()
  const defaultRole = params.get("role") === "PHOTOGRAPHER" ? "PHOTOGRAPHER" : "GUEST"

  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", role: defaultRole })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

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

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "var(--bg)" }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold" style={{ color: "var(--gold)" }}>📸 Wedography</Link>
          <h1 className="text-2xl font-bold mt-4 mb-2">Create your account</h1>
          <p className="text-[var(--text-muted)] text-sm">Join thousands of photographers & guests</p>
        </div>

        <div className="card p-8">
          {/* Role Toggle */}
          <div className="flex rounded-lg p-1 mb-6" style={{ background: "var(--surface2)" }}>
            {["GUEST", "PHOTOGRAPHER"].map(role => (
              <button key={role} type="button"
                onClick={() => setForm(f => ({ ...f, role }))}
                className="flex-1 py-2 text-sm font-medium rounded-md transition-all"
                style={form.role === role
                  ? { background: "var(--gold)", color: "#0f0f0f" }
                  : { color: "var(--text-muted)" }}
              >
                {role === "GUEST" ? "🙋 Guest" : "📷 Photographer"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Full Name</label>
              <input type="text" required value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Shubham Khandelwal"
                className="w-full px-4 py-3 rounded-lg text-sm outline-none"
                style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input type="email" required value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-lg text-sm outline-none"
                style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Phone <span className="text-[var(--text-muted)]">(optional)</span></label>
              <input type="tel" value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="+91 98765 43210"
                className="w-full px-4 py-3 rounded-lg text-sm outline-none"
                style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input type="password" required minLength={6} value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                placeholder="Min. 6 characters"
                className="w-full px-4 py-3 rounded-lg text-sm outline-none"
                style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}
              />
            </div>

            {error && (
              <div className="text-sm px-4 py-3 rounded-lg" style={{ background: "rgba(239,68,68,0.1)", color: "#f87171", border: "1px solid rgba(239,68,68,0.2)" }}>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-gold w-full py-3 text-sm mt-2 disabled:opacity-50">
              {loading ? "Creating account…" : `Create ${form.role === "GUEST" ? "Guest" : "Photographer"} Account`}
            </button>
          </form>

          <p className="text-center text-sm text-[var(--text-muted)] mt-6">
            Already have an account?{" "}
            <Link href="/login" className="font-medium hover:text-white" style={{ color: "var(--gold)" }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function RegisterPage() {
  return <Suspense><RegisterForm /></Suspense>
}
