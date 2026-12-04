"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  Camera, Upload, Scan, Download, Shield, Zap,
  ArrowRight, Check, Menu, X, Star, ChevronDown
} from "lucide-react"

// ─── Fade-in wrapper ──────────────────────────────────────────────────────────
function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// ─── Navbar ───────────────────────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    window.addEventListener("scroll", fn)
    return () => window.removeEventListener("scroll", fn)
  }, [])

  return (
    <header
      className="fixed top-0 inset-x-0 z-50 transition-all duration-500"
      style={{
        background: scrolled ? "rgba(255,255,255,0.97)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(0,0,0,0.06)" : "none",
        boxShadow: scrolled ? "0 1px 24px rgba(0,0,0,0.04)" : "none",
      }}
    >
      <div className="max-w-6xl mx-auto px-6 h-[72px] flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#111" }}>
            <Camera size={15} color="#fff" strokeWidth={2} />
          </div>
          <span style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 20, fontWeight: 600, color: "#111", letterSpacing: "-0.02em" }}>
            Wedography
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-9">
          {[["How it works", "#how-it-works"], ["Features", "#features"], ["Pricing", "#pricing"]].map(([label, href]) => (
            <a key={label} href={href}
              className="text-sm transition-colors"
              style={{ color: "rgba(0,0,0,0.5)", letterSpacing: "0.01em" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#111")}
              onMouseLeave={e => (e.currentTarget.style.color = "rgba(0,0,0,0.5)")}>
              {label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link href="/login" className="text-sm px-4 py-2 rounded-lg transition-colors" style={{ color: "rgba(0,0,0,0.5)" }}>
            Login
          </Link>
          <Link href="/register"
            className="text-sm px-5 py-2.5 rounded-xl font-semibold transition-all hover:scale-[1.02]"
            style={{ background: "#111", color: "#fff" }}>
            Get Started
          </Link>
        </div>

        <button className="md:hidden p-2" onClick={() => setMobileOpen(o => !o)}>
          {mobileOpen ? <X size={22} color="#111" /> : <Menu size={22} color="#111" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden px-6 pb-6 flex flex-col gap-5 border-t"
          style={{ background: "rgba(255,255,255,0.98)", borderColor: "rgba(0,0,0,0.06)" }}>
          {[["How it works", "#how-it-works"], ["Features", "#features"], ["Pricing", "#pricing"], ["Login", "/login"]].map(([l, h]) => (
            <a key={l} href={h} onClick={() => setMobileOpen(false)} className="text-sm" style={{ color: "rgba(0,0,0,0.6)" }}>{l}</a>
          ))}
          <Link href="/register" onClick={() => setMobileOpen(false)}
            className="text-sm py-3 rounded-xl font-semibold text-center"
            style={{ background: "#111", color: "#fff" }}>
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
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-20"
      style={{ background: "#FAFAF8" }}>

      {/* Decorative rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none" style={{ opacity: 0.07 }}>
        <div className="absolute rounded-full" style={{ width: 600, height: 600, border: "1px solid #000" }} />
        <div className="absolute rounded-full" style={{ width: 420, height: 420, border: "1px solid #000" }} />
        <div className="absolute rounded-full" style={{ width: 260, height: 260, border: "1px solid #000" }} />
      </div>

      <div className="relative text-center px-6 max-w-5xl mx-auto">
        {/* Badge */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 mb-10 px-4 py-1.5 rounded-full text-[11px] font-semibold tracking-[0.12em] uppercase"
          style={{ background: "rgba(0,0,0,0.04)", color: "rgba(0,0,0,0.4)", border: "1px solid rgba(0,0,0,0.07)" }}>
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
          AI-Powered Wedding Photo Delivery
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: "clamp(3.5rem, 8vw, 7.5rem)",
            fontWeight: 400,
            lineHeight: 1.0,
            letterSpacing: "-0.025em",
            color: "#111",
          }}>
          Every guest receives<br />
          <em style={{ fontStyle: "italic", color: "#B8972A" }}>their photos</em> — instantly.
        </motion.h1>

        {/* Thin rule */}
        <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
          transition={{ duration: 1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-8 mb-8"
          style={{ height: 1, background: "rgba(0,0,0,0.1)", maxWidth: 480, transformOrigin: "left" }} />

        {/* Subtext */}
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="text-lg mx-auto mb-10 leading-relaxed"
          style={{ color: "rgba(0,0,0,0.5)", maxWidth: 480, fontWeight: 400 }}>
          Upload all wedding photos once. AI face recognition finds every person and delivers only their photos — no manual sorting, no shared albums.
        </motion.p>

        {/* CTAs */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.55 }}
          className="flex flex-wrap gap-3 justify-center mb-16">
          <Link href="/register?role=PHOTOGRAPHER"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl font-semibold text-sm transition-all hover:scale-[1.03] hover:shadow-xl"
            style={{ background: "#111", color: "#fff", letterSpacing: "0.01em" }}>
            Start Free — No Credit Card
            <ArrowRight size={16} />
          </Link>
          <a href="#how-it-works"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-medium text-sm transition-all hover:border-black"
            style={{ border: "1px solid rgba(0,0,0,0.12)", color: "rgba(0,0,0,0.6)", background: "#fff" }}>
            See how it works
          </a>
        </motion.div>

        {/* Trust badges */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.7 }}
          className="flex flex-wrap justify-center gap-7 text-xs" style={{ color: "rgba(0,0,0,0.35)" }}>
          {["Free to start", "No app required for guests", "Setup in 2 minutes"].map(t => (
            <span key={t} className="flex items-center gap-1.5">
              <Check size={12} style={{ color: "#B8972A" }} strokeWidth={2.5} />
              {t}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Scroll cue */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 0.8 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
        style={{ color: "rgba(0,0,0,0.25)" }}>
        <span className="text-[10px] tracking-widest uppercase">Scroll</span>
        <ChevronDown size={14} />
      </motion.div>
    </section>
  )
}

// ─── Divider ──────────────────────────────────────────────────────────────────
function Divider() {
  return <div style={{ height: 1, background: "rgba(0,0,0,0.06)" }} />
}

// ─── How it works ─────────────────────────────────────────────────────────────
function HowItWorks() {
  const steps = [
    { n: "01", icon: Upload, title: "Photographer uploads", body: "Drag and drop hundreds of photos or import directly from Google Drive. AI immediately detects and indexes every face." },
    { n: "02", icon: Scan, title: "Guest opens invite link", body: "The photographer shares one link. Guests open it on their phone and upload a quick selfie — no app download, no account needed." },
    { n: "03", icon: Download, title: "AI delivers their photos", body: "In seconds, every guest sees a private gallery of only the photos they appear in. One-click download, full resolution." },
  ]
  return (
    <section id="how-it-works" className="py-32 px-6" style={{ background: "#fff" }}>
      <div className="max-w-6xl mx-auto">
        <FadeIn className="mb-20">
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase mb-5" style={{ color: "#B8972A" }}>The Process</p>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.5rem, 4vw, 4rem)", fontWeight: 400, lineHeight: 1.1, color: "#111", letterSpacing: "-0.02em" }}>
            Three steps.<br /><em style={{ fontStyle: "italic" }}>Zero sorting.</em>
          </h2>
        </FadeIn>

        <div className="grid md:grid-cols-3 gap-px" style={{ background: "rgba(0,0,0,0.06)" }}>
          {steps.map((s, i) => (
            <FadeIn key={s.n} delay={i * 0.1}>
              <div className="p-10 h-full flex flex-col" style={{ background: "#fff" }}>
                <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 72, fontWeight: 400, color: "rgba(0,0,0,0.06)", lineHeight: 1, marginBottom: 24 }}>
                  {s.n}
                </p>
                <div className="mb-5 w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "#F5F5F3" }}>
                  <s.icon size={18} color="#111" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-[16px] mb-3" style={{ color: "#111", letterSpacing: "-0.01em" }}>{s.title}</h3>
                <p className="text-sm leading-relaxed flex-1" style={{ color: "rgba(0,0,0,0.45)" }}>{s.body}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Stats ────────────────────────────────────────────────────────────────────
function Stats() {
  const data = [
    { n: "99.9%", l: "Face Recognition Accuracy" },
    { n: "< 5s", l: "Match Speed Per Guest" },
    { n: "0", l: "Hours of Manual Sorting" },
    { n: "∞", l: "Guests Per Event" },
  ]
  return (
    <section style={{ background: "#111" }}>
      <div className="max-w-5xl mx-auto px-6 py-20 grid grid-cols-2 md:grid-cols-4 gap-10">
        {data.map((s, i) => (
          <FadeIn key={s.l} delay={i * 0.08} className="text-center">
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(2.2rem, 4vw, 3rem)", fontWeight: 400, color: "#B8972A", lineHeight: 1 }}>
              {s.n}
            </div>
            <div className="text-xs tracking-wide uppercase mt-2" style={{ color: "rgba(255,255,255,0.35)" }}>{s.l}</div>
          </FadeIn>
        ))}
      </div>
    </section>
  )
}

// ─── Features ─────────────────────────────────────────────────────────────────
function Features() {
  const list = [
    { icon: Upload, title: "Bulk Upload", desc: "Upload hundreds of event photos at once. Each photo is indexed automatically with no manual tagging." },
    { icon: Scan, title: "Face Detection", desc: "AWS Rekognition with 99.9% accuracy identifies every person in every photo, even in large groups." },
    { icon: Camera, title: "No App Needed", desc: "Guests open a link, take a selfie — works instantly on any phone browser with no download required." },
    { icon: Download, title: "Instant Download", desc: "Guests download their photos individually or all at once in full original resolution." },
    { icon: Shield, title: "Privacy First", desc: "Photos live on encrypted AWS S3. Guest selfies are never stored or used after matching." },
    { icon: Zap, title: "Real-Time Delivery", desc: "Photos are available to guests the moment the photographer uploads them. No waiting." },
  ]
  return (
    <section id="features" className="py-32 px-6" style={{ background: "#FAFAF8" }}>
      <div className="max-w-6xl mx-auto">
        <FadeIn className="mb-16">
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase mb-5" style={{ color: "#B8972A" }}>Features</p>
          <h2 className="max-w-lg" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2rem, 3.5vw, 3.2rem)", fontWeight: 400, lineHeight: 1.15, color: "#111", letterSpacing: "-0.02em" }}>
            Built for wedding photographers<br /><em style={{ fontStyle: "italic" }}>who value their time.</em>
          </h2>
        </FadeIn>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px" style={{ background: "rgba(0,0,0,0.06)" }}>
          {list.map((f, i) => (
            <FadeIn key={f.title} delay={i * 0.06}>
              <motion.div
                whileHover={{ background: "#fff" }}
                transition={{ duration: 0.2 }}
                className="p-8 h-full flex flex-col cursor-default"
                style={{ background: "#FAFAF8" }}>
                <div className="mb-5 w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "rgba(0,0,0,0.05)" }}>
                  <f.icon size={16} color="#111" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-[15px] mb-2" style={{ color: "#111", letterSpacing: "-0.01em" }}>{f.title}</h3>
                <p className="text-sm leading-relaxed flex-1" style={{ color: "rgba(0,0,0,0.45)" }}>{f.desc}</p>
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
    <section className="py-28 px-6" style={{ background: "#fff" }}>
      <FadeIn className="max-w-3xl mx-auto text-center">
        <div className="flex justify-center gap-1 mb-10">
          {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="#B8972A" style={{ color: "#B8972A" }} />)}
        </div>
        <blockquote
          className="mb-10 leading-relaxed"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(1.4rem, 2.5vw, 2rem)", fontWeight: 400, fontStyle: "italic", color: "#111", lineHeight: 1.5 }}>
          &ldquo;What used to take me 3 hours of manual sorting now takes zero minutes. My clients receive their photos the same evening as the wedding.&rdquo;
        </blockquote>
        <div style={{ height: 1, background: "rgba(0,0,0,0.08)", maxWidth: 80, margin: "0 auto 24px" }} />
        <div className="flex items-center justify-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm"
            style={{ background: "#111", color: "#fff" }}>SK</div>
          <div className="text-left">
            <p className="text-sm font-semibold" style={{ color: "#111" }}>Shubham Khandelwal</p>
            <p className="text-xs" style={{ color: "rgba(0,0,0,0.4)" }}>Wedding Photographer, Wedography</p>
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
      sub: "No credit card required",
      features: ["1 event at a time", "Up to 100 photos", "AI face recognition", "Invite link sharing", "Guest photo downloads"],
      cta: "Get started free",
      highlight: false,
    },
    {
      name: "Pro",
      price: "₹999",
      sub: "per month",
      features: ["Unlimited events", "Unlimited photos", "Priority AI processing", "Google Drive import", "Analytics dashboard", "Priority support"],
      cta: "Start Pro",
      highlight: true,
    },
  ]
  return (
    <section id="pricing" className="py-32 px-6" style={{ background: "#FAFAF8" }}>
      <div className="max-w-4xl mx-auto">
        <FadeIn className="text-center mb-16">
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase mb-5" style={{ color: "#B8972A" }}>Pricing</p>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.2rem, 4vw, 3.5rem)", fontWeight: 400, lineHeight: 1.1, color: "#111", letterSpacing: "-0.02em" }}>
            Simple pricing.<br /><em style={{ fontStyle: "italic" }}>Start for free.</em>
          </h2>
        </FadeIn>

        <div className="grid md:grid-cols-2 gap-6">
          {plans.map((p, i) => (
            <FadeIn key={p.name} delay={i * 0.1}>
              <div className="relative p-10 rounded-2xl h-full flex flex-col"
                style={p.highlight
                  ? { background: "#111", color: "#fff" }
                  : { background: "#fff", border: "1px solid rgba(0,0,0,0.08)" }}>
                {p.highlight && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase"
                    style={{ background: "#B8972A", color: "#fff" }}>
                    Most Popular
                  </span>
                )}
                <div className="mb-8">
                  <h3 className="font-semibold text-lg mb-2">{p.name}</h3>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "2.8rem", fontWeight: 400, lineHeight: 1 }}>{p.price}</span>
                  </div>
                  <p className="text-xs" style={{ color: p.highlight ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.35)" }}>{p.sub}</p>
                </div>

                <ul className="space-y-3.5 mb-10 flex-1">
                  {p.features.map(f => (
                    <li key={f} className="flex items-center gap-3 text-sm"
                      style={{ color: p.highlight ? "rgba(255,255,255,0.75)" : "rgba(0,0,0,0.65)" }}>
                      <Check size={14} style={{ color: "#B8972A", flexShrink: 0 }} strokeWidth={2.5} />
                      {f}
                    </li>
                  ))}
                </ul>

                <Link href="/register"
                  className="block text-center py-3.5 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02]"
                  style={p.highlight
                    ? { background: "#B8972A", color: "#fff" }
                    : { background: "#111", color: "#fff" }}>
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
    <section className="relative py-40 px-6 overflow-hidden" style={{ background: "#111" }}>
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none" style={{ opacity: 0.05 }}>
        <div className="absolute rounded-full" style={{ width: 700, height: 700, border: "1px solid #fff" }} />
        <div className="absolute rounded-full" style={{ width: 450, height: 450, border: "1px solid #fff" }} />
      </div>
      <FadeIn className="relative text-center max-w-2xl mx-auto">
        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase mb-6" style={{ color: "#B8972A" }}>Get Started Today</p>
        <h2 className="mb-6"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.8rem, 5.5vw, 5rem)", fontWeight: 400, color: "#fff", lineHeight: 1.05, letterSpacing: "-0.025em" }}>
          Your next wedding.<br /><em style={{ fontStyle: "italic", color: "#B8972A" }}>Zero sorting.</em>
        </h2>
        <p className="text-base mb-12" style={{ color: "rgba(255,255,255,0.4)" }}>
          Join photographers who deliver photos the same day as the event.
        </p>
        <Link href="/register"
          className="inline-flex items-center gap-3 px-10 py-4 rounded-xl font-semibold text-sm transition-all hover:scale-[1.03]"
          style={{ background: "#fff", color: "#111" }}>
          Create Free Account
          <ArrowRight size={16} />
        </Link>
      </FadeIn>
    </section>
  )
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="px-6 py-12" style={{ background: "#111", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: "rgba(255,255,255,0.1)" }}>
            <Camera size={12} color="#fff" strokeWidth={2} />
          </div>
          <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 16, fontWeight: 600, color: "rgba(255,255,255,0.8)" }}>Wedography</span>
        </div>
        <p className="text-xs text-center" style={{ color: "rgba(255,255,255,0.2)" }}>
          © 2026 Wedography · AI-powered photo delivery for wedding photographers
        </p>
        <div className="flex gap-6 text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
        </div>
      </div>
    </footer>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <div style={{ background: "#FAFAF8", color: "#111", minHeight: "100vh" }}>
      <Navbar />
      <Hero />
      <Divider />
      <HowItWorks />
      <Stats />
      <Divider />
      <Features />
      <Divider />
      <Testimonial />
      <Divider />
      <Pricing />
      <FinalCTA />
      <Footer />
    </div>
  )
}
