"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<{ name: string; role: string } | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem("wp_user")
    if (stored) setUser(JSON.parse(stored))
  }, [pathname])

  function logout() {
    localStorage.removeItem("wp_token")
    localStorage.removeItem("wp_user")
    setUser(null)
    router.push("/login")
  }

  return (
    <nav className="border-b border-[var(--border)] px-6 py-4 flex items-center justify-between sticky top-0 z-50" style={{ background: "var(--bg)" }}>
      <Link href="/" className="flex items-center gap-2 font-bold text-lg">
        <span className="text-2xl">📸</span>
        <span style={{ color: "var(--gold)" }}>Wedography</span>
        <span className="text-[var(--text-muted)] font-normal text-sm ml-1">Photos</span>
      </Link>

      <div className="flex items-center gap-4">
        {user ? (
          <>
            <Link href="/dashboard" className="text-sm text-[var(--text-muted)] hover:text-white transition-colors">
              Dashboard
            </Link>
            <div className="flex items-center gap-3">
              <span className="text-sm">
                <span className="text-[var(--text-muted)]">Hi, </span>
                <span className="font-medium">{user.name}</span>
              </span>
              <button onClick={logout} className="text-sm text-[var(--text-muted)] hover:text-white transition-colors">
                Logout
              </button>
            </div>
          </>
        ) : (
          <>
            <Link href="/login" className="text-sm text-[var(--text-muted)] hover:text-white transition-colors">
              Login
            </Link>
            <Link href="/register" className="btn-gold text-sm px-4 py-2">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
