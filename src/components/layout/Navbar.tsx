"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Camera, LayoutDashboard, LogOut, LogIn, UserPlus } from "lucide-react"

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
    <nav className="sticky top-0 z-50 px-6 py-4 flex items-center justify-between"
      style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(201,168,76,0.1)" }}>
      <Link href="/" className="flex items-center gap-2 font-bold text-lg">
        <Camera size={18} style={{ color: "var(--gold)" }} />
        <span style={{ color: "var(--gold)" }}>Wedography</span>
      </Link>

      <div className="flex items-center gap-4">
        {user ? (
          <>
            <Link href="/dashboard" className="flex items-center gap-1.5 text-sm transition-colors hover:text-white" style={{ color: "rgba(255,255,255,0.5)" }}>
              <LayoutDashboard size={15} />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <span className="text-sm hidden sm:block" style={{ color: "rgba(255,255,255,0.4)" }}>
              {user.name.split(" ")[0]}
            </span>
            <button onClick={logout} className="flex items-center gap-1.5 text-sm transition-colors hover:text-white" style={{ color: "rgba(255,255,255,0.4)" }}>
              <LogOut size={15} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="flex items-center gap-1.5 text-sm transition-colors hover:text-white" style={{ color: "rgba(255,255,255,0.5)" }}>
              <LogIn size={15} />
              Login
            </Link>
            <Link href="/register" className="flex items-center gap-1.5 text-sm px-4 py-2 rounded-lg font-semibold transition-all hover:scale-105"
              style={{ background: "linear-gradient(135deg, #C9A84C, #F0D078)", color: "#0a0a0a" }}>
              <UserPlus size={15} />
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
