"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Camera, LayoutDashboard, LogOut, LogIn, UserPlus, ChevronDown } from "lucide-react"

const GOLD = "#C4973A"
const DARK = "#1A1310"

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
    <nav className="sticky top-0 z-50 h-[64px] flex items-center justify-between px-[7%]"
      style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(0,0,0,0.07)" }}>

      {/* Logo */}
      <Link href="/" className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: DARK }}>
          <Camera size={14} color="#fff" strokeWidth={2} />
        </div>
        <span style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 19, fontWeight: 600, color: DARK, letterSpacing: "-0.02em" }}>
          Wedography
        </span>
      </Link>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {user ? (
          <>
            <Link href="/dashboard"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all"
              style={{ color: pathname === "/dashboard" ? DARK : "rgba(26,19,16,0.5)" }}
              onMouseEnter={e => (e.currentTarget.style.color = DARK)}
              onMouseLeave={e => (e.currentTarget.style.color = pathname === "/dashboard" ? DARK : "rgba(26,19,16,0.5)")}>
              <LayoutDashboard size={14} strokeWidth={1.75} />
              Dashboard
            </Link>

            {/* User pill */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl"
              style={{ background: "rgba(0,0,0,0.04)", border: "1px solid rgba(0,0,0,0.07)" }}>
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold text-white"
                style={{ background: `linear-gradient(135deg,${GOLD},#E8C474)` }}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium hidden sm:block" style={{ color: DARK }}>
                {user.name.split(" ")[0]}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wide hidden sm:block"
                style={{ color: "rgba(26,19,16,0.3)" }}>
                {user.role === "PHOTOGRAPHER" ? "Pro" : "Guest"}
              </span>
            </div>

            <button onClick={logout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all"
              style={{ color: "rgba(26,19,16,0.4)" }}
              onMouseEnter={e => (e.currentTarget.style.color = DARK)}
              onMouseLeave={e => (e.currentTarget.style.color = "rgba(26,19,16,0.4)")}>
              <LogOut size={14} strokeWidth={1.75} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </>
        ) : (
          <>
            <Link href="/login"
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{ color: "rgba(26,19,16,0.5)" }}
              onMouseEnter={e => (e.currentTarget.style.color = DARK)}
              onMouseLeave={e => (e.currentTarget.style.color = "rgba(26,19,16,0.5)")}>
              <LogIn size={14} strokeWidth={1.75} />
              Sign in
            </Link>
            <Link href="/register"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:opacity-90"
              style={{ background: DARK, color: "#fff" }}>
              <UserPlus size={14} strokeWidth={1.75} />
              Get Started
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
