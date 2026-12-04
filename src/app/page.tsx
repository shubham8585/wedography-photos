"use client"
import { useRef, useState, useEffect } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  Camera, Upload, Scan, Download, Shield, Zap,
  ArrowRight, Check, Menu, X, ChevronRight, Star
} from "lucide-react"

const WeddingScene = dynamic(() => import("@/components/3d/WeddingScene"), { ssr: false })

// ─── Navbar ───────────────────────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50)
    window.addEventListener("scroll", fn)
    return () => window.removeEventListener("scroll", fn)
  }, [])
  return (
    <header className="fixed top-0 inset-x-0 z-50 transition-all duration-500"
      style={{ background: scrolled ? "rgba(5,5,5,0.9)" : "transparent", backdropFilter: scrolled ? "blur(24px)" : "none", borderBottom: scrolled ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
      <div className="max-w-6xl mx-auto px-6 h-[70px] flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg,#C9A84C,#F0D078)" }}>
            <Camera size={16} color="#0a0a0a" strokeWidth={2.5} />
          </div>
          <span className="font-semibold text-[15px] tracking-wide">Wedography</span>
        </Link>
        <nav className="hidden md:flex items-center gap-8">
          {[["How it works", "#how-it-works"], ["Features", "#features"], ["Pricing", "#pricing"]].map(([label, href]) => (
            <a key={label} href={href} className="text-sm transition-colors" style={{ color: "rgba(255,255,255,0.5)" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#fff")}
              onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.5)")}>
              {label}
            </a>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-3">
          <Link href="/login" className="text-sm px-4 py-2 rounded-lg transition-colors" style={{ color: "rgba(255,255,255,0.6)" }}>Login</Link>
          <Link href="/register" className="text-sm px-5 py-2.5 rounded-xl font-semibold transition-all hover:scale-105"
            style={{ background: "linear-gradient(135deg,#C9A84C,#F0D078)", color: "#0a0a0a" }}>
            Get Started
          </Link>
        </div>
        <button className="md:hidden p-2" onClick={() => setMobileOpen(o => !o)} style={{ color: "rgba(255,255,255,0.7)" }}>
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {mobileOpen && (
        <div className="md:hidden px-6 pb-6 flex flex-col gap-5 border-t" style={{ background: "rgba(5,5,5,0.98)", borderColor: "rgba(255,255,255,0.06)" }}>
          {[["How it works", "#how-it-works"], ["Features", "#features"], ["Pricing", "#pricing"], ["Login", "/login"]].map(([l, h]) => (
            <a key={l} href={h} onClick={() => setMobileOpen(false)} className="text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>{l}</a>
          ))}
          <Link href="/register" onClick={() => setMobileOpen(false)} className="text-sm py-3 rounded-xl font-semibold text-center" style={{ background: "linear-gradient(135deg,#C9A84C,#F0D078)", color: "#0a0a0a" }}>
            Get Started Free
          </Link>
        </div>
      )}
    </header>
  )
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* 3D Background - subtle, right side */}
      <div className="absolute inset-0 z-0">
        <div className="absolute right-0 top-0 w-full md:w-[55%] h-full opacity-70">
          <WeddingScene />
        </div>
        {/* Left fade */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(to right, #050505 40%, rgba(5,5,5,0.4) 70%, transparent 100%)" }} />
        {/* Bottom fade */}
        <div className="absolute bottom-0 inset-x-0 h-40" style={{ background: "linear-gradient(to top, #050505, transparent)" }} />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-32 pb-24 w-full">
        <div className="max-w-[620px]">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-semibold tracking-widest uppercase mb-8"
            style={{ background: "rgba(201,168,76,0.1)", color: "#C9A84C", border: "1px solid rgba(201,168,76,0.2)" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            AI-Powered Photo Delivery
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
            className="mb-6 font-bold tracking-tight leading-none"
            style={{ fontSize: "clamp(3rem, 6vw, 5.5rem)", fontFamily: "'Cormorant Garamond', Georgia, serif", lineHeight: 1.05 }}>
            Every guest.<br />
            <span style={{ color: "#C9A84C" }}>Their photos.</span><br />
            Automatically.
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25 }}
            className="text-lg mb-10 leading-relaxed" style={{ color: "rgba(255,255,255,0.55)", maxWidth: 480 }}>
            Upload all wedding photos once. AI face recognition finds every person and delivers only their photos — no manual sorting, no shared albums.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.35 }}
            className="flex flex-wrap gap-3 mb-14">
            <Link href="/register?role=PHOTOGRAPHER"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-sm transition-all hover:scale-[1.03] hover:shadow-2xl"
              style={{ background: "linear-gradient(135deg,#C9A84C,#F0D078)", color: "#0a0a0a", boxShadow: "0 0 32px rgba(201,168,76,0.25)" }}>
              Start Free — No Credit Card
              <ArrowRight size={16} />
            </Link>
            <a href="#how-it-works"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-medium text-sm transition-all"
              style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.65)" }}>
              See how it works
              <ChevronRight size={15} />
            </a>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.5 }}
            className="flex flex-wrap items-center gap-6 text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>
            {["Free to start", "No app required", "Setup in 2 minutes"].map(t => (
              <span key={t} className="flex items-center gap-1.5">
                <Check size={13} style={{ color: "#C9A84C" }} />
                {t}
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// ─── Fade-in wrapper ──────────────────────────────────────────────────────────
function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.7, delay }}
      className={className}>
      {children}
    </motion.div>
  )
}

// ─── How it works ─────────────────────────────────────────────────────────────
function HowItWorks() {
  const steps = [
    { n: "01", icon: Upload, title: "Photographer uploads", body: "Drag and drop hundreds of photos. Our AI immediately begins detecting and indexing every face — no manual tagging." },
    { n: "02", icon: Scan, title: "Guest opens invite link", body: "The photographer shares one link. Guests open it on their phone and upload a quick selfie — no app download, no account needed." },
    { n: "03", icon: Download, title: "AI delivers their photos", body: "In seconds, every guest sees a private gallery of only the photos they appear in. One-click download, full resolution." },
  ]
  return (
    <section id="how-it-works" className="py-32 px-6" style={{ background: "#080808" }}>
      <div className="max-w-6xl mx-auto">
        <FadeIn className="text-center mb-20">
          <p className="text-[11px] font-bold tracking-widest uppercase mb-4" style={{ color: "#C9A84C" }}>The Process</p>
          <h2 className="font-bold tracking-tight" style={{ fontSize: "clamp(2.2rem,4vw,3.5rem)", fontFamily: "'Cormorant Garamond',Georgia,serif", lineHeight: 1.1 }}>
            Three steps.<br /><span style={{ color: "#C9A84C" }}>Zero sorting.</span>
          </h2>
        </FadeIn>
        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((s, i) => (
            <FadeIn key={s.n} delay={i * 0.12}>
              <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}
                className="relative p-8 rounded-2xl h-full flex flex-col"
                style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <div className="text-7xl font-bold mb-6 select-none" style={{ color: "rgba(201,168,76,0.08)", fontFamily: "'Cormorant Garamond',serif", lineHeight: 1 }}>{s.n}</div>
                <div className="mb-5 w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(201,168,76,0.1)" }}>
                  <s.icon size={18} style={{ color: "#C9A84C" }} />
                </div>
                <h3 className="font-semibold text-[17px] mb-3">{s.title}</h3>
                <p className="text-sm leading-relaxed flex-1" style={{ color: "rgba(255,255,255,0.45)" }}>{s.body}</p>
              </motion.div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Stats bar ────────────────────────────────────────────────────────────────
function Stats() {
  const data = [
    { n: "99.9%", l: "Face Recognition Accuracy" },
    { n: "< 5s", l: "Match Speed" },
    { n: "0", l: "Manual Sorting" },
    { n: "∞", l: "Guests Per Event" },
  ]
  return (
    <section className="py-20 px-6" style={{ background: "rgba(201,168,76,0.03)", borderTop: "1px solid rgba(201,168,76,0.08)", borderBottom: "1px solid rgba(201,168,76,0.08)" }}>
      <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10">
        {data.map((s, i) => (
          <FadeIn key={s.l} delay={i * 0.08} className="text-center">
            <div className="font-bold mb-1" style={{ fontSize: "clamp(2rem,3.5vw,2.8rem)", color: "#C9A84C", fontFamily: "'Cormorant Garamond',serif" }}>{s.n}</div>
            <div className="text-xs tracking-wide uppercase" style={{ color: "rgba(255,255,255,0.35)" }}>{s.l}</div>
          </FadeIn>
        ))}
      </div>
    </section>
  )
}

// ─── Features ─────────────────────────────────────────────────────────────────
function Features() {
  const list = [
    { icon: Upload, title: "Bulk Upload", desc: "Upload hundreds of event photos at once. Each photo is indexed automatically." },
    { icon: Scan, title: "Face Detection", desc: "AWS Rekognition with 99.9% accuracy identifies every person in every photo." },
    { icon: Camera, title: "No App Needed", desc: "Guests open a link, take a selfie — works on any phone browser in seconds." },
    { icon: Download, title: "Instant Download", desc: "Guests download their photos individually or all at once in full resolution." },
    { icon: Shield, title: "Privacy First", desc: "Photos live on encrypted AWS S3. Guest selfies are never stored after matching." },
    { icon: Zap, title: "Real-Time Delivery", desc: "Photos are available to guests the moment the photographer uploads them." },
  ]
  return (
    <section id="features" className="py-32 px-6" style={{ background: "#080808" }}>
      <div className="max-w-6xl mx-auto">
        <FadeIn className="mb-16">
          <p className="text-[11px] font-bold tracking-widest uppercase mb-4" style={{ color: "#C9A84C" }}>Features</p>
          <h2 className="font-bold tracking-tight max-w-lg" style={{ fontSize: "clamp(2rem,3.5vw,3rem)", fontFamily: "'Cormorant Garamond',Georgia,serif", lineHeight: 1.15 }}>
            Built for wedding photographers who value their time.
          </h2>
        </FadeIn>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((f, i) => (
            <FadeIn key={f.title} delay={i * 0.07}>
              <motion.div whileHover={{ borderColor: "rgba(201,168,76,0.3)", y: -3 }} transition={{ duration: 0.2 }}
                className="p-7 rounded-2xl" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="mb-5 w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(201,168,76,0.08)" }}>
                  <f.icon size={18} style={{ color: "#C9A84C" }} />
                </div>
                <h3 className="font-semibold text-[15px] mb-2">{f.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.4)" }}>{f.desc}</p>
              </motion.div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Testimonial ──────────────────────────────────────────────────────────────
function Testimonial() {
  return (
    <section className="py-28 px-6">
      <FadeIn className="max-w-3xl mx-auto text-center">
        <div className="flex justify-center gap-1 mb-8">
          {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="#C9A84C" style={{ color: "#C9A84C" }} />)}
        </div>
        <blockquote className="mb-8 font-light leading-relaxed"
          style={{ fontSize: "clamp(1.3rem,2.5vw,1.8rem)", fontFamily: "'Cormorant Garamond',Georgia,serif", color: "rgba(255,255,255,0.85)", lineHeight: 1.5 }}>
          &ldquo;What used to take me 3 hours of manual sorting now takes zero minutes. My clients get their photos the same evening as the wedding.&rdquo;
        </blockquote>
        <div className="flex items-center justify-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm" style={{ background: "linear-gradient(135deg,#C9A84C,#F0D078)", color: "#0a0a0a" }}>SK</div>
          <div className="text-left">
            <p className="text-sm font-medium">Shubham Khandelwal</p>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Wedding Photographer, Wedography</p>
          </div>
        </div>
      </FadeIn>
    </section>
  )
}

// ─── Pricing ──────────────────────────────────────────────────────────────────
function Pricing() {
  const plans = [
    {
      name: "Free",
      price: "₹0",
      sub: "Perfect to get started",
      features: ["1 event at a time", "Up to 100 photos", "AI face recognition", "Invite link sharing", "Guest photo downloads"],
      cta: "Get started free",
      highlight: false,
    },
    {
      name: "Pro",
      price: "₹999",
      sub: "per month, billed monthly",
      features: ["Unlimited events", "Unlimited photos", "Priority AI processing", "Custom branding", "Analytics dashboard", "Priority support"],
      cta: "Start Pro",
      highlight: true,
    },
  ]
  return (
    <section id="pricing" className="py-32 px-6" style={{ background: "#080808" }}>
      <div className="max-w-4xl mx-auto">
        <FadeIn className="text-center mb-16">
          <p className="text-[11px] font-bold tracking-widest uppercase mb-4" style={{ color: "#C9A84C" }}>Pricing</p>
          <h2 className="font-bold tracking-tight" style={{ fontSize: "clamp(2rem,4vw,3rem)", fontFamily: "'Cormorant Garamond',Georgia,serif" }}>
            Simple pricing.<br /><span style={{ color: "#C9A84C" }}>Start for free.</span>
          </h2>
        </FadeIn>
        <div className="grid md:grid-cols-2 gap-5">
          {plans.map((p, i) => (
            <FadeIn key={p.name} delay={i * 0.1}>
              <div className="relative p-8 rounded-2xl h-full flex flex-col"
                style={{
                  background: p.highlight ? "rgba(201,168,76,0.05)" : "rgba(255,255,255,0.02)",
                  border: p.highlight ? "1px solid rgba(201,168,76,0.3)" : "1px solid rgba(255,255,255,0.07)",
                }}>
                {p.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase"
                    style={{ background: "linear-gradient(135deg,#C9A84C,#F0D078)", color: "#0a0a0a" }}>
                    Most Popular
                  </span>
                )}
                <div className="mb-6">
                  <h3 className="font-semibold text-lg mb-1">{p.name}</h3>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="font-bold" style={{ fontSize: "2.4rem", color: p.highlight ? "#C9A84C" : "#fff", fontFamily: "'Cormorant Garamond',serif" }}>{p.price}</span>
                  </div>
                  <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>{p.sub}</p>
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  {p.features.map(f => (
                    <li key={f} className="flex items-center gap-3 text-sm" style={{ color: "rgba(255,255,255,0.65)" }}>
                      <Check size={14} style={{ color: "#C9A84C", flexShrink: 0 }} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/register"
                  className="block text-center py-3 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02]"
                  style={p.highlight
                    ? { background: "linear-gradient(135deg,#C9A84C,#F0D078)", color: "#0a0a0a" }
                    : { border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.75)" }}>
                  {p.cta}
                </Link>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Final CTA ────────────────────────────────────────────────────────────────
function FinalCTA() {
  return (
    <section className="relative py-40 px-6 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 60% at 50% 50%, rgba(201,168,76,0.07), transparent)" }} />
      <FadeIn className="relative text-center max-w-2xl mx-auto">
        <p className="text-[11px] font-bold tracking-widest uppercase mb-6" style={{ color: "#C9A84C" }}>Get Started Today</p>
        <h2 className="font-bold tracking-tight mb-6"
          style={{ fontSize: "clamp(2.5rem,5vw,4.5rem)", fontFamily: "'Cormorant Garamond',Georgia,serif", lineHeight: 1.05 }}>
          Your next wedding.<br /><span style={{ color: "#C9A84C" }}>Zero sorting.</span>
        </h2>
        <p className="text-base mb-12" style={{ color: "rgba(255,255,255,0.45)" }}>
          Join photographers who deliver photos the same day as the event.
        </p>
        <Link href="/register"
          className="inline-flex items-center gap-3 px-10 py-4 rounded-xl font-bold text-base transition-all hover:scale-105"
          style={{ background: "linear-gradient(135deg,#C9A84C,#F0D078)", color: "#0a0a0a", boxShadow: "0 0 60px rgba(201,168,76,0.3)" }}>
          Create Free Account
          <ArrowRight size={18} />
        </Link>
      </FadeIn>
    </section>
  )
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="px-6 py-12 text-center" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
      <div className="flex items-center justify-center gap-2 mb-3">
        <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: "linear-gradient(135deg,#C9A84C,#F0D078)" }}>
          <Camera size={12} color="#0a0a0a" strokeWidth={2.5} />
        </div>
        <span className="font-semibold text-sm">Wedography</span>
      </div>
      <p className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>
        © 2026 Wedography. AI-powered photo delivery for wedding photographers.
      </p>
    </footer>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <div style={{ background: "#050505", color: "#fff", minHeight: "100vh" }}>
      <Navbar />
      <Hero />
      <HowItWorks />
      <Stats />
      <Features />
      <Testimonial />
      <Pricing />
      <FinalCTA />
      <Footer />
    </div>
  )
}
