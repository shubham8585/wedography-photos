"use client"
import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { motion, useInView } from "framer-motion"
import {
  Camera, Upload, Scan, Download, Shield, Zap,
  ArrowRight, Check, Menu, X, Star, ChevronDown,
  Image, Users, Clock, Lock, Sparkles, Play
} from "lucide-react"

const GOLD = "#C4973A"
const GOLD_LIGHT = "#E8C474"
const DARK = "#1A1310"
const CREAM = "#FBF8F3"
const WHITE = "#FFFFFF"

function FadeUp({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}>
      {children}
    </motion.div>
  )
}

// ─── Navbar ─────────────────────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30)
    window.addEventListener("scroll", fn)
    return () => window.removeEventListener("scroll", fn)
  }, [])
  return (
    <header className="fixed top-0 inset-x-0 z-50 transition-all duration-300"
      style={{ background: scrolled ? "rgba(255,255,255,0.96)" : "transparent", backdropFilter: scrolled ? "blur(16px)" : "none", borderBottom: scrolled ? "1px solid rgba(0,0,0,0.07)" : "none" }}>
      <div className="px-[7%] h-[68px] flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: DARK }}>
            <Camera size={15} color="#fff" strokeWidth={2} />
          </div>
          <span style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 21, fontWeight: 600, color: DARK, letterSpacing: "-0.02em" }}>Wedography</span>
        </Link>
        <nav className="hidden md:flex items-center gap-8">
          {[["How it works","#how-it-works"],["Features","#features"],["Pricing","#pricing"]].map(([l,h]) => (
            <a key={l} href={h} className="text-sm font-medium transition-colors" style={{ color: "rgba(26,19,16,0.5)" }}
              onMouseEnter={e=>(e.currentTarget.style.color=DARK)} onMouseLeave={e=>(e.currentTarget.style.color="rgba(26,19,16,0.5)")}>{l}</a>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-3">
          <Link href="/login" className="text-sm font-medium px-4 py-2" style={{ color: "rgba(26,19,16,0.5)" }}>Sign in</Link>
          <Link href="/register" className="text-sm font-semibold px-5 py-2.5 rounded-xl transition-all hover:opacity-90"
            style={{ background: DARK, color: "#fff" }}>Get Started Free</Link>
        </div>
        <button className="md:hidden p-2" onClick={() => setOpen(o => !o)}>
          {open ? <X size={22} color={DARK} /> : <Menu size={22} color={DARK} />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t px-[7%] pb-6 flex flex-col gap-4" style={{ background: "rgba(255,255,255,0.98)", borderColor: "rgba(0,0,0,0.06)" }}>
          {[["How it works","#how-it-works"],["Features","#features"],["Pricing","#pricing"],["Sign in","/login"]].map(([l,h])=>(
            <a key={l} href={h} onClick={()=>setOpen(false)} className="text-sm font-medium py-1" style={{ color: "rgba(26,19,16,0.65)" }}>{l}</a>
          ))}
          <Link href="/register" onClick={()=>setOpen(false)} className="text-sm font-semibold py-3 rounded-xl text-center mt-1" style={{ background: DARK, color: "#fff" }}>Get Started Free</Link>
        </div>
      )}
    </header>
  )
}

// ─── Product Mockup (hero visual) ───────────────────────────────────────────
function ProductMockup() {
  const photos = [
    { bg: "linear-gradient(135deg,#d4a5a5,#e8c5a0)", label: "Ceremony" },
    { bg: "linear-gradient(135deg,#a5b4d4,#c5d4e8)", label: "" },
    { bg: "linear-gradient(135deg,#c5d4a5,#e8e0c5)", label: "" },
    { bg: "linear-gradient(135deg,#d4c5a5,#e8d4b4)", label: "Reception" },
    { bg: "linear-gradient(135deg,#b4a5d4,#d4c5e8)", label: "" },
    { bg: "linear-gradient(135deg,#a5d4b4,#c5e8d4)", label: "" },
  ]
  return (
    <div className="relative w-full" style={{ padding: "52px 64px" }}>
      {/* Decorative glow + rings behind card */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none rounded-full"
        style={{ width: 500, height: 500, background: "radial-gradient(circle, rgba(196,151,58,0.08) 0%, transparent 65%)" }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none rounded-full"
        style={{ width: 440, height: 440, border: "1px solid rgba(196,151,58,0.1)" }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none rounded-full"
        style={{ width: 340, height: 340, border: "1px solid rgba(196,151,58,0.07)" }} />

      {/* Main card */}
      <motion.div initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, delay: 0.4, ease: [0.22,1,0.36,1] }}
        className="relative rounded-2xl overflow-hidden"
        style={{ background: "#fff", boxShadow: "0 32px 96px rgba(0,0,0,0.13), 0 4px 20px rgba(0,0,0,0.07)", border: "1px solid rgba(0,0,0,0.06)" }}>

        {/* Card header */}
        <div className="px-5 pt-5 pb-4 border-b" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white" style={{ background: "linear-gradient(135deg,#C4973A,#E8C474)" }}>P</div>
            <div>
              <p className="text-sm font-semibold" style={{ color: DARK }}>Priya Sharma</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                <p className="text-xs" style={{ color: "rgba(0,0,0,0.4)" }}>Face matched · just now</p>
              </div>
            </div>
            <div className="ml-auto px-3 py-1 rounded-full text-xs font-semibold" style={{ background: "rgba(196,151,58,0.1)", color: GOLD }}>
              23 photos
            </div>
          </div>
        </div>

        {/* Photo grid */}
        <div className="p-4 grid grid-cols-3 gap-2.5">
          {photos.map((p,i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 + i * 0.08, duration: 0.5 }}
              className="aspect-square rounded-xl overflow-hidden relative"
              style={{ background: p.bg }}>
              {p.label && <span className="absolute bottom-1.5 left-1.5 text-[9px] font-semibold text-white/80 bg-black/20 px-1.5 py-0.5 rounded-full">{p.label}</span>}
            </motion.div>
          ))}
        </div>

        {/* Download bar */}
        <div className="px-4 pb-5">
          <button className="w-full py-3.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
            style={{ background: DARK, color: "#fff" }}>
            <Download size={15} />
            Download All 23 Photos
          </button>
        </div>
      </motion.div>

      {/* Floating notification 1 — left edge, upper */}
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.1, duration: 0.6, ease: [0.22,1,0.36,1] }}
        className="absolute rounded-2xl px-4 py-3 flex items-center gap-3"
        style={{ background: "#fff", boxShadow: "0 8px 32px rgba(0,0,0,0.1)", border: "1px solid rgba(0,0,0,0.06)", minWidth: 164, top: 80, left: 2 }}>
        <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0" style={{ background: "linear-gradient(135deg,#8B9DC3,#A5B4D4)" }}>R</div>
        <div>
          <p className="text-xs font-semibold" style={{ color: DARK }}>Rahul Mehra</p>
          <p className="text-[10px]" style={{ color: "rgba(0,0,0,0.4)" }}>18 photos found</p>
        </div>
      </motion.div>

      {/* Floating notification 2 — right edge, lower */}
      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.4, duration: 0.6, ease: [0.22,1,0.36,1] }}
        className="absolute rounded-2xl px-4 py-3 flex items-center gap-3"
        style={{ background: "#fff", boxShadow: "0 8px 32px rgba(0,0,0,0.1)", border: "1px solid rgba(0,0,0,0.06)", minWidth: 164, bottom: 90, right: 2 }}>
        <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0" style={{ background: "linear-gradient(135deg,#C3A58B,#D4B4A5)" }}>A</div>
        <div>
          <p className="text-xs font-semibold" style={{ color: DARK }}>Ananya Singh</p>
          <p className="text-[10px]" style={{ color: "rgba(0,0,0,0.4)" }}>31 photos found</p>
        </div>
      </motion.div>

      {/* AI badge — top-right, overlapping card top edge */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.7, duration: 0.5 }}
        className="absolute px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5"
        style={{ background: "linear-gradient(135deg,#C4973A,#E8C474)", color: "#fff", boxShadow: "0 4px 16px rgba(196,151,58,0.4)", top: 36, right: 40 }}>
        <Sparkles size={11} />
        AI Matched
      </motion.div>
    </div>
  )
}

// ─── Animated counter ────────────────────────────────────────────────────────
function Counter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  useEffect(() => {
    if (!inView) return
    let start = 0
    const duration = 1800
    const step = 16
    const increment = target / (duration / step)
    const timer = setInterval(() => {
      start += increment
      if (start >= target) { setCount(target); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, step)
    return () => clearInterval(timer)
  }, [inView, target])
  return <span ref={ref}>{count}{suffix}</span>
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 pb-24 md:pt-36 md:pb-32" style={{ background: CREAM }}>
      {/* Background gradient blobs */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: "radial-gradient(ellipse 55% 60% at 8% 65%, rgba(196,151,58,0.08), transparent), radial-gradient(ellipse 45% 55% at 94% 10%, rgba(196,151,58,0.07), transparent), radial-gradient(ellipse 30% 35% at 65% 98%, rgba(196,151,58,0.04), transparent)"
      }} />
      {/* Large decorative rings on the right (behind mockup) */}
      <div className="absolute pointer-events-none hidden lg:block"
        style={{ width: 700, height: 700, border: "1px solid rgba(196,151,58,0.07)", borderRadius: "50%", right: "-14%", top: "50%", transform: "translateY(-50%)" }} />
      <div className="absolute pointer-events-none hidden lg:block"
        style={{ width: 530, height: 530, border: "1px solid rgba(196,151,58,0.06)", borderRadius: "50%", right: "-6%", top: "50%", transform: "translateY(-50%)" }} />
      <div className="absolute pointer-events-none hidden lg:block"
        style={{ width: 370, height: 370, border: "1px solid rgba(196,151,58,0.05)", borderRadius: "50%", right: "2%", top: "50%", transform: "translateY(-50%)" }} />

      <div className="px-[7%]">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: Text */}
          <div>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-bold tracking-widest uppercase mb-7"
              style={{ background: "rgba(196,151,58,0.1)", color: GOLD, border: `1px solid rgba(196,151,58,0.2)` }}>
              <Sparkles size={10} />
              AI-Powered Photo Delivery
            </motion.div>

            <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.1, ease: [0.22,1,0.36,1] }}
              style={{ fontFamily: "'Cormorant Garamond',Georgia,serif", fontSize: "clamp(2.8rem,5vw,4.2rem)", fontWeight: 600, lineHeight: 1.08, letterSpacing: "-0.025em", color: DARK }}>
              Every wedding photo,<br />
              delivered to<br />
              <em style={{ fontStyle: "italic", color: GOLD }}>the right guest.</em>
            </motion.h1>

            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="mt-6 mb-9 text-[17px] leading-relaxed" style={{ color: "rgba(26,19,16,0.55)", maxWidth: 440 }}>
              Upload all photos once. Our AI face recognition finds every guest's photos and delivers them privately — no manual sorting, no shared albums.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-wrap gap-3 mb-9">
              <Link href="/register?role=PHOTOGRAPHER"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02]"
                style={{ background: DARK, color: "#fff", boxShadow: "0 4px 20px rgba(26,19,16,0.2)" }}>
                Start Free — No Credit Card
                <ArrowRight size={16} />
              </Link>
              <a href="#how-it-works"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl font-semibold text-sm transition-all hover:bg-white"
                style={{ border: "1px solid rgba(26,19,16,0.12)", color: DARK, background: "transparent" }}>
                <Play size={14} fill={DARK} strokeWidth={0} />
                See how it works
              </a>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.8 }}
              className="flex flex-wrap gap-5 text-xs font-medium" style={{ color: "rgba(26,19,16,0.4)" }}>
              {["Free to get started","No app for guests","Setup in 2 minutes","Works on all phones"].map(t=>(
                <span key={t} className="flex items-center gap-1.5">
                  <Check size={12} style={{ color: GOLD }} strokeWidth={2.5} />{t}
                </span>
              ))}
            </motion.div>
          </div>

          {/* Right: Product mockup */}
          <div className="hidden lg:flex justify-center items-center">
            <ProductMockup />
          </div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 inset-x-0 h-20 pointer-events-none" style={{ background: `linear-gradient(to bottom, transparent, ${CREAM})` }} />
    </section>
  )
}

// ─── Trusted by bar ──────────────────────────────────────────────────────────
function TrustedBar() {
  const names = ["Delhi Photographers","Mumbai Studio","Jaipur Weddings","Bangalore Clicks","Pune Frames","Chennai Lens","Hyderabad Photos","Kolkata Studio"]
  return (
    <div className="border-y py-5 overflow-hidden" style={{ borderColor: "rgba(0,0,0,0.07)", background: WHITE }}>
      <div className="flex items-center gap-3 mb-3 justify-center">
        <div className="h-px flex-1 max-w-24" style={{ background: "rgba(0,0,0,0.08)" }} />
        <span className="text-[11px] font-bold tracking-widest uppercase" style={{ color: "rgba(0,0,0,0.3)" }}>Trusted by photographers across India</span>
        <div className="h-px flex-1 max-w-24" style={{ background: "rgba(0,0,0,0.08)" }} />
      </div>
      <div className="flex gap-8 justify-center flex-wrap px-6">
        {names.map(n => (
          <span key={n} className="text-sm font-semibold" style={{ color: "rgba(0,0,0,0.2)", whiteSpace: "nowrap" }}>{n}</span>
        ))}
      </div>
    </div>
  )
}

// ─── How it works ─────────────────────────────────────────────────────────────
function HowItWorks() {
  const steps = [
    {
      n: "01", icon: Upload, color: "#EEF2FF", iconColor: "#4F46E5",
      title: "Photographer uploads photos",
      body: "Drag and drop hundreds of photos or import directly from Google Drive with a single link. AI immediately starts detecting and indexing every face.",
      visual: (
        <div className="rounded-2xl overflow-hidden" style={{ background: "#F8F9FF", border: "1px solid rgba(79,70,229,0.1)" }}>
          <div className="p-4 border-b" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-red-400" /><div className="w-2 h-2 rounded-full bg-yellow-400" /><div className="w-2 h-2 rounded-full bg-green-400" />
            </div>
            <div className="text-xs font-semibold mb-2" style={{ color: DARK }}>Upload Photos</div>
            <div className="border-2 border-dashed rounded-xl p-5 text-center" style={{ borderColor: "rgba(79,70,229,0.2)" }}>
              <Upload size={20} style={{ color: "rgba(79,70,229,0.4)", margin: "0 auto 6px" }} />
              <p className="text-xs" style={{ color: "rgba(0,0,0,0.4)" }}>Drag & drop or click to upload</p>
              <p className="text-[10px] mt-1" style={{ color: "rgba(0,0,0,0.25)" }}>Or paste Google Drive link</p>
            </div>
          </div>
          <div className="p-4 grid grid-cols-4 gap-2">
            {["linear-gradient(135deg,#d4a5a5,#e8c5a0)","linear-gradient(135deg,#a5b4d4,#c5d4e8)","linear-gradient(135deg,#c5d4a5,#e8e0c5)","linear-gradient(135deg,#d4c5a5,#e8d4b4)"].map((bg,i)=>(
              <div key={i} className="aspect-square rounded-lg relative" style={{ background: bg }}>
                {i < 3 && <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-green-500 border border-white flex items-center justify-center"><Check size={7} color="white" strokeWidth={3} /></div>}
              </div>
            ))}
            <div className="col-span-4 mt-1">
              <div className="flex items-center justify-between text-[10px] mb-1" style={{ color: "rgba(0,0,0,0.4)" }}>
                <span>Indexing faces…</span><span style={{ color: GOLD }}>3/4</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(0,0,0,0.06)" }}>
                <div className="h-full rounded-full" style={{ width: "75%", background: `linear-gradient(to right, ${GOLD}, ${GOLD_LIGHT})` }} />
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      n: "02", icon: Scan, color: "#FFF7ED", iconColor: "#EA580C",
      title: "Guest scans their face",
      body: "The photographer shares one invite link. Guests open it on any phone, take a quick selfie, and our AI instantly scans the entire photo collection.",
      visual: (
        <div className="relative mx-auto" style={{ width: 200 }}>
          {/* Phone */}
          <div className="relative rounded-[32px] overflow-hidden mx-auto"
            style={{ width: 200, background: DARK, padding: "10px 10px 16px", boxShadow: "0 24px 60px rgba(0,0,0,0.25)" }}>
            <div className="rounded-[24px] overflow-hidden" style={{ background: "#0f0f0f" }}>
              <div className="relative" style={{ aspectRatio: "9/16", background: "linear-gradient(180deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)" }}>
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4">
                  <div className="rounded-full border-2 flex items-center justify-center" style={{ width: 72, height: 72, borderColor: GOLD }}>
                    <div className="rounded-full" style={{ width: 56, height: 56, background: "linear-gradient(135deg,rgba(196,151,58,0.3),rgba(232,196,116,0.1))", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Camera size={22} color={GOLD} />
                    </div>
                  </div>
                  <p className="text-white text-xs font-semibold text-center">Take a selfie to find<br />your photos</p>
                  <div className="rounded-xl px-5 py-2 text-xs font-bold" style={{ background: GOLD, color: "#fff" }}>Scan My Face</div>
                  <div className="mt-2 text-center">
                    <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.4)" }}>Scanning 342 photos…</p>
                    <div className="mt-1.5 h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.1)", width: 100 }}>
                      <motion.div className="h-full rounded-full" style={{ background: GOLD }}
                        initial={{ width: "0%" }} animate={{ width: "70%" }} transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      n: "03", icon: Download, color: "#F0FDF4", iconColor: "#16A34A",
      title: "Everyone gets their photos",
      body: "In seconds, every guest sees a private gallery showing only their photos. One-click download in full resolution — straight to their phone.",
      visual: (
        <div className="rounded-2xl overflow-hidden" style={{ background: "#F0FDF4", border: "1px solid rgba(22,163,74,0.1)" }}>
          <div className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ background: "linear-gradient(135deg,#C4973A,#E8C474)" }}>P</div>
              <div>
                <p className="text-xs font-semibold" style={{ color: DARK }}>Priya Sharma</p>
                <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-green-500" /><p className="text-[10px]" style={{ color: "rgba(0,0,0,0.4)" }}>23 photos found</p></div>
              </div>
              <div className="ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: "rgba(22,163,74,0.1)", color: "#16A34A" }}>✓ Ready</div>
            </div>
            <div className="grid grid-cols-3 gap-1.5 mb-3">
              {["linear-gradient(135deg,#d4a5a5,#e8c5a0)","linear-gradient(135deg,#a5b4d4,#c5d4e8)","linear-gradient(135deg,#c5d4a5,#e8e0c5)","linear-gradient(135deg,#d4c5a5,#e8d4b4)","linear-gradient(135deg,#b4a5d4,#d4c5e8)","linear-gradient(135deg,#a5d4b4,#c5e8d4)"].map((bg,i)=>(
                <div key={i} className="aspect-square rounded-lg" style={{ background: bg }} />
              ))}
            </div>
            <div className="flex gap-2">
              <button className="flex-1 py-2 rounded-xl text-xs font-semibold" style={{ background: DARK, color: "#fff" }}>Download All</button>
              <button className="px-3 py-2 rounded-xl text-xs font-semibold" style={{ background: "rgba(0,0,0,0.05)", color: DARK }}>Share</button>
            </div>
          </div>
        </div>
      )
    },
  ]
  return (
    <section id="how-it-works" className="py-28" style={{ background: WHITE }}>
      <div className="px-[7%]">
        <FadeUp className="text-center mb-20">
          <p className="text-[11px] font-bold tracking-widest uppercase mb-4" style={{ color: GOLD }}>How It Works</p>
          <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(2.2rem,4vw,3.5rem)", fontWeight: 600, color: DARK, lineHeight: 1.1, letterSpacing: "-0.02em" }}>
            Simple for photographers.<br /><em style={{ fontStyle: "italic" }}>Magical for guests.</em>
          </h2>
        </FadeUp>
        <div className="space-y-20">
          {steps.map((s, i) => (
            <FadeUp key={s.n} delay={0.1}>
              <div className={`grid lg:grid-cols-2 gap-12 items-center ${i % 2 === 1 ? "lg:grid-flow-dense" : ""}`}>
                <div className={i % 2 === 1 ? "lg:col-start-2" : ""}>
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: s.color }}>
                      <s.icon size={18} style={{ color: s.iconColor }} strokeWidth={1.75} />
                    </div>
                    <span style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 48, fontWeight: 600, color: "rgba(0,0,0,0.06)", lineHeight: 1 }}>{s.n}</span>
                  </div>
                  <h3 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(1.6rem,2.5vw,2.1rem)", fontWeight: 600, color: DARK, lineHeight: 1.2, letterSpacing: "-0.015em", marginBottom: 12 }}>
                    {s.title}
                  </h3>
                  <p className="text-base leading-relaxed" style={{ color: "rgba(26,19,16,0.55)", maxWidth: 420 }}>{s.body}</p>
                </div>
                <div className={i % 2 === 1 ? "lg:col-start-1 lg:row-start-1" : ""}>
                  <div style={{ maxWidth: 360, margin: "0 auto" }}>
                    {s.visual}
                  </div>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Stats ────────────────────────────────────────────────────────────────────
function Stats() {
  const data = [
    { target: 99, suffix: ".9%", label: "Face Recognition Accuracy", icon: Scan },
    { target: 5, suffix: "s", label: "Average Match Speed", icon: Zap },
    { target: 500, suffix: "+", label: "Events Photographed", icon: Camera },
    { target: 50000, suffix: "+", label: "Photos Delivered", icon: Image },
  ]
  return (
    <section style={{ background: DARK }} className="py-20">
      <div className="px-[7%] grid grid-cols-2 md:grid-cols-4 gap-10">
        {data.map((s, i) => (
          <FadeUp key={s.label} delay={i * 0.1} className="text-center">
            <div className="mb-3 flex justify-center">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(196,151,58,0.1)" }}>
                <s.icon size={18} style={{ color: GOLD }} strokeWidth={1.5} />
              </div>
            </div>
            <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(2rem,3.5vw,2.8rem)", fontWeight: 600, color: GOLD, lineHeight: 1 }}>
              <Counter target={s.target} suffix={s.suffix} />
            </div>
            <p className="text-xs mt-2 tracking-wide" style={{ color: "rgba(255,255,255,0.4)" }}>{s.label}</p>
          </FadeUp>
        ))}
      </div>
    </section>
  )
}

// ─── Features ─────────────────────────────────────────────────────────────────
function Features() {
  const list = [
    { icon: Upload, title: "Bulk Upload", desc: "Upload hundreds of photos at once from your computer or directly from Google Drive with a folder link.", color: "#EEF2FF", ic: "#4F46E5" },
    { icon: Scan, title: "AI Face Detection", desc: "AWS Rekognition with 99.9% accuracy detects and indexes every face in every photo automatically.", color: "#FFF7ED", ic: "#EA580C" },
    { icon: Camera, title: "No App for Guests", desc: "Guests open one link on their phone, take a selfie, and instantly see all their photos. Zero friction.", color: "#F0FDF4", ic: "#16A34A" },
    { icon: Download, title: "Full Resolution Download", desc: "Guests download their photos individually or all at once in full original resolution.", color: "#FDF4FF", ic: "#9333EA" },
    { icon: Shield, title: "Privacy First", desc: "All photos are stored encrypted on AWS S3. Guest selfies are deleted immediately after matching.", color: "#FFF1F2", ic: "#E11D48" },
    { icon: Zap, title: "Instant Delivery", desc: "Photos are available to guests the moment the photographer finishes uploading. Zero wait.", color: "#FFFBEB", ic: "#D97706" },
    { icon: Image, title: "Google Drive Import", desc: "Already on Google Drive? Paste the folder link and Wedography imports everything automatically.", color: "#F0F9FF", ic: "#0284C7" },
    { icon: Users, title: "Unlimited Guests", desc: "No limit on how many guests can scan and find their photos. Scale to any event size.", color: "#FFF7ED", ic: "#EA580C" },
    { icon: Lock, title: "Private Galleries", desc: "Each guest only sees their own photos. Nobody else's photos are ever shown or accessible.", color: "#F0FDF4", ic: "#16A34A" },
  ]
  return (
    <section id="features" className="py-28" style={{ background: CREAM }}>
      <div className="px-[7%]">
        <FadeUp className="text-center mb-16">
          <p className="text-[11px] font-bold tracking-widest uppercase mb-4" style={{ color: GOLD }}>Everything You Need</p>
          <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(2.2rem,4vw,3.5rem)", fontWeight: 600, color: DARK, lineHeight: 1.1, letterSpacing: "-0.02em" }}>
            Powerful for photographers.<br /><em style={{ fontStyle: "italic" }}>Effortless for guests.</em>
          </h2>
        </FadeUp>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((f, i) => (
            <FadeUp key={f.title} delay={i * 0.05}>
              <motion.div whileHover={{ y: -4, boxShadow: "0 16px 48px rgba(0,0,0,0.08)" }}
                transition={{ duration: 0.2 }}
                className="p-7 rounded-2xl h-full flex flex-col"
                style={{ background: WHITE, border: "1px solid rgba(0,0,0,0.06)", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                <div className="mb-5 w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: f.color }}>
                  <f.icon size={18} style={{ color: f.ic }} strokeWidth={1.75} />
                </div>
                <h3 className="font-semibold text-[15px] mb-2" style={{ color: DARK, letterSpacing: "-0.01em" }}>{f.title}</h3>
                <p className="text-sm leading-relaxed flex-1" style={{ color: "rgba(26,19,16,0.5)" }}>{f.desc}</p>
              </motion.div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Testimonials ─────────────────────────────────────────────────────────────
function Testimonials() {
  const list = [
    { name: "Arjun Kapoor", role: "Wedding Photographer, Delhi", avatar: "AK", rating: 5, quote: "Wedography completely changed how I deliver photos. My clients get their photos the same evening. The AI matching is incredibly accurate — even in dark reception halls." },
    { name: "Meera Nair", role: "Portrait Photographer, Mumbai", avatar: "MN", rating: 5, quote: "What used to take me 3 hours of manual sorting now takes zero minutes. I just share the link and everyone gets their photos automatically. My clients love it." },
    { name: "Vikram Sharma", role: "Event Photographer, Bangalore", avatar: "VS", rating: 5, quote: "The Google Drive import feature is a game-changer. I already store everything on Drive, so now I just paste the link and Wedography handles all the face indexing." },
  ]
  const colors = ["linear-gradient(135deg,#C4973A,#E8C474)", "linear-gradient(135deg,#8B9DC3,#A5B4D4)", "linear-gradient(135deg,#A58B9D,#C3A5B4)"]
  return (
    <section className="py-28" style={{ background: WHITE }}>
      <div className="px-[7%]">
        <FadeUp className="text-center mb-16">
          <p className="text-[11px] font-bold tracking-widest uppercase mb-4" style={{ color: GOLD }}>Testimonials</p>
          <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(2.2rem,4vw,3.5rem)", fontWeight: 600, color: DARK, lineHeight: 1.1, letterSpacing: "-0.02em" }}>
            Loved by photographers<br /><em style={{ fontStyle: "italic" }}>across India.</em>
          </h2>
        </FadeUp>
        <div className="grid md:grid-cols-3 gap-6">
          {list.map((t, i) => (
            <FadeUp key={t.name} delay={i * 0.1}>
              <div className="p-7 rounded-2xl h-full flex flex-col"
                style={{ background: CREAM, border: "1px solid rgba(0,0,0,0.06)" }}>
                <div className="flex gap-0.5 mb-5">
                  {[...Array(t.rating)].map((_,j)=><Star key={j} size={13} fill={GOLD} style={{ color: GOLD }} />)}
                </div>
                <p className="text-sm leading-relaxed flex-1 mb-6" style={{ color: "rgba(26,19,16,0.65)", fontStyle: "italic" }}>
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="flex items-center gap-3 pt-5 border-t" style={{ borderColor: "rgba(0,0,0,0.07)" }}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                    style={{ background: colors[i] }}>{t.avatar}</div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: DARK }}>{t.name}</p>
                    <p className="text-xs" style={{ color: "rgba(26,19,16,0.4)" }}>{t.role}</p>
                  </div>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Pricing ──────────────────────────────────────────────────────────────────
function Pricing() {
  const plans = [
    {
      name: "Free", price: "₹0", period: "forever",
      desc: "Perfect for trying Wedography on your next event.",
      features: ["1 event at a time","Up to 100 photos per event","AI face detection & matching","Shareable invite link","Guest photo downloads","Email support"],
      cta: "Get started free", dark: false,
    },
    {
      name: "Pro", price: "₹999", period: "per month",
      desc: "For photographers who shoot multiple events every month.",
      features: ["Unlimited events","Unlimited photos","Priority AI processing","Google Drive import","Analytics & insights","Custom branding","Priority support","Early access to new features"],
      cta: "Start Pro — 14 days free", dark: true,
    },
  ]
  return (
    <section id="pricing" className="py-28" style={{ background: CREAM }}>
      <div className="px-[7%]">
        <FadeUp className="text-center mb-16">
          <p className="text-[11px] font-bold tracking-widest uppercase mb-4" style={{ color: GOLD }}>Pricing</p>
          <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(2.2rem,4vw,3.5rem)", fontWeight: 600, color: DARK, lineHeight: 1.1, letterSpacing: "-0.02em" }}>
            Simple, transparent pricing.<br /><em style={{ fontStyle: "italic" }}>Start for free.</em>
          </h2>
        </FadeUp>
        <div className="grid md:grid-cols-2 gap-6 items-start">
          {plans.map((p, i) => (
            <FadeUp key={p.name} delay={i * 0.12}>
              <div className={`relative p-9 rounded-2xl h-full flex flex-col`}
                style={p.dark
                  ? { background: DARK, color: "#fff", boxShadow: "0 24px 60px rgba(26,19,16,0.25)" }
                  : { background: WHITE, border: "1px solid rgba(0,0,0,0.08)", boxShadow: "0 4px 16px rgba(0,0,0,0.04)" }}>
                {p.dark && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-[11px] font-bold tracking-wider uppercase"
                    style={{ background: `linear-gradient(135deg,${GOLD},${GOLD_LIGHT})`, color: "#fff" }}>
                    Most Popular
                  </div>
                )}
                <div className="mb-7">
                  <h3 className="font-semibold text-lg mb-1">{p.name}</h3>
                  <div className="flex items-baseline gap-1.5 mb-1">
                    <span style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "3rem", fontWeight: 600, lineHeight: 1 }}>{p.price}</span>
                    <span className="text-sm" style={{ color: p.dark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.35)" }}>/ {p.period}</span>
                  </div>
                  <p className="text-sm" style={{ color: p.dark ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.45)" }}>{p.desc}</p>
                </div>
                <ul className="space-y-3 mb-9 flex-1">
                  {p.features.map(f => (
                    <li key={f} className="flex items-center gap-3 text-sm"
                      style={{ color: p.dark ? "rgba(255,255,255,0.75)" : "rgba(26,19,16,0.65)" }}>
                      <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: p.dark ? "rgba(196,151,58,0.15)" : "rgba(196,151,58,0.1)" }}>
                        <Check size={11} style={{ color: GOLD }} strokeWidth={2.5} />
                      </div>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/register"
                  className="block text-center py-3.5 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02]"
                  style={p.dark
                    ? { background: `linear-gradient(135deg,${GOLD},${GOLD_LIGHT})`, color: "#fff" }
                    : { background: DARK, color: "#fff" }}>
                  {p.cta}
                </Link>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Final CTA ────────────────────────────────────────────────────────────────
function FinalCTA() {
  return (
    <section className="relative py-32 overflow-hidden" style={{ background: DARK }}>
      <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: `radial-gradient(ellipse 60% 50% at 50% 50%, rgba(196,151,58,0.1), transparent)` }} />
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ opacity: 0.04 }}>
        <div className="rounded-full" style={{ width: 600, height: 600, border: "1px solid #fff" }} />
        <div className="absolute rounded-full" style={{ width: 380, height: 380, border: "1px solid #fff" }} />
      </div>
      <FadeUp className="relative text-center max-w-2xl mx-auto">
        <p className="text-[11px] font-bold tracking-widest uppercase mb-5" style={{ color: GOLD }}>Ready to Get Started?</p>
        <h2 className="mb-5"
          style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(2.5rem,5vw,4.5rem)", fontWeight: 600, color: "#fff", lineHeight: 1.08, letterSpacing: "-0.025em" }}>
          Deliver photos your clients<br />
          <em style={{ fontStyle: "italic", color: GOLD }}>will never forget.</em>
        </h2>
        <p className="text-base mb-10" style={{ color: "rgba(255,255,255,0.45)", maxWidth: 420, margin: "0 auto 40px" }}>
          Join photographers who deliver photos the same day as the wedding. Free to start, no credit card required.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link href="/register"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl font-semibold text-sm transition-all hover:scale-[1.03]"
            style={{ background: `linear-gradient(135deg,${GOLD},${GOLD_LIGHT})`, color: "#fff", boxShadow: `0 8px 32px rgba(196,151,58,0.3)` }}>
            Create Free Account
            <ArrowRight size={16} />
          </Link>
          <Link href="/login"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-sm transition-all"
            style={{ border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.7)" }}>
            Sign In
          </Link>
        </div>
      </FadeUp>
    </section>
  )
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="py-12" style={{ background: "#0F0C0A", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
      <div className="px-[7%] flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "rgba(255,255,255,0.08)" }}>
            <Camera size={13} color="#fff" strokeWidth={2} />
          </div>
          <span style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 17, fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>Wedography</span>
        </div>
        <p className="text-xs text-center" style={{ color: "rgba(255,255,255,0.18)" }}>
          © 2026 Wedography · AI-powered photo delivery for wedding photographers
        </p>
        <div className="flex gap-6 text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
          <a href="#" className="hover:text-white transition-colors">Privacy</a>
          <a href="#" className="hover:text-white transition-colors">Terms</a>
          <a href="#" className="hover:text-white transition-colors">Contact</a>
        </div>
      </div>
    </footer>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <div style={{ background: CREAM, color: DARK, minHeight: "100vh" }}>
      <Navbar />
      <Hero />
      <TrustedBar />
      <HowItWorks />
      <Stats />
      <Features />
      <Testimonials />
      <Pricing />
      <FinalCTA />
      <Footer />
    </div>
  )
}
