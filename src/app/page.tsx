"use client"
import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import {
  Camera, Users, Download, Zap, ArrowRight, Shield,
  Star, Upload, Scan, Sparkles, ChevronDown, Check, Menu, X
} from "lucide-react"

gsap.registerPlugin(ScrollTrigger)

const WeddingScene = dynamic(() => import("@/components/3d/WeddingScene"), { ssr: false })

const PHASES = [
  {
    phase: 0,
    badge: "AI Face Recognition",
    headline: ["Every guest.", "Every photo.", "Automatically."],
    sub: "Upload all wedding photos once. Our AI finds every person using face recognition and delivers only their photos — no manual sorting, ever.",
    cta: "Start Free",
    ctaLink: "/register?role=PHOTOGRAPHER",
    ghost: "See how it works",
    ghostLink: "#how-it-works",
  },
  {
    phase: 1,
    badge: "For Photographers",
    headline: ["Upload once.", "Deliver to all."],
    sub: "Share one invite link with all guests. We handle the rest — sorting, delivery, downloads. You keep shooting.",
    cta: "Create Your Event",
    ctaLink: "/register?role=PHOTOGRAPHER",
    ghost: "See pricing",
    ghostLink: "/register",
  },
  {
    phase: 2,
    badge: "For Guests",
    headline: ["One selfie.", "All your photos."],
    sub: "No app. No login. Just visit the invite link, upload a selfie, and instantly see every photo you appear in.",
    cta: "Try it Now",
    ctaLink: "/register?role=GUEST",
    ghost: "Learn more",
    ghostLink: "#features",
  },
  {
    phase: 3,
    badge: "AI-Powered",
    headline: ["Powered by", "AWS Rekognition."],
    sub: "Military-grade face recognition with 99.9% accuracy. Your photos and selfies stay private — never shared, never stored beyond your event.",
    cta: "Get Started Free",
    ctaLink: "/register",
    ghost: "Read about privacy",
    ghostLink: "/register",
  },
]

const FEATURES = [
  { icon: Upload, title: "Bulk Upload", desc: "Upload hundreds of photos in seconds. AI processes every face automatically." },
  { icon: Scan, title: "Face Detection", desc: "AWS Rekognition identifies every person with 99.9% accuracy." },
  { icon: Users, title: "Guest Access", desc: "Guests get a private gallery of only their photos via a simple invite link." },
  { icon: Download, title: "Easy Download", desc: "One-click download of all personal photos in full resolution." },
  { icon: Shield, title: "Privacy First", desc: "Photos are encrypted on AWS S3. Selfies are never stored." },
  { icon: Zap, title: "Instant Delivery", desc: "Photos are ready in seconds after the photographer uploads." },
]

const STATS = [
  { num: "99.9%", label: "Recognition Accuracy" },
  { num: "< 5s", label: "Face Match Speed" },
  { num: "0", label: "Manual Sorting" },
  { num: "∞", label: "Guests Per Event" },
]

function NavBar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    window.addEventListener("scroll", fn)
    return () => window.removeEventListener("scroll", fn)
  }, [])
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{ background: scrolled ? "rgba(5,5,5,0.85)" : "transparent", backdropFilter: scrolled ? "blur(20px)" : "none", borderBottom: scrolled ? "1px solid rgba(201,168,76,0.15)" : "none" }}>
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Camera size={20} style={{ color: "var(--gold)" }} />
          <span className="font-bold text-lg tracking-wide">Wedography</span>
        </Link>
        <div className="hidden md:flex items-center gap-8 text-sm text-[var(--text-muted)]">
          <a href="#how-it-works" className="hover:text-white transition-colors">How it works</a>
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <Link href="/login" className="hover:text-white transition-colors">Login</Link>
          <Link href="/register" className="px-5 py-2 rounded-lg text-sm font-semibold transition-all"
            style={{ background: "var(--gold)", color: "#0a0a0a" }}>
            Get Started
          </Link>
        </div>
        <button className="md:hidden" onClick={() => setOpen(o => !o)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="md:hidden px-6 pb-6 flex flex-col gap-4 text-sm"
            style={{ background: "rgba(5,5,5,0.95)", backdropFilter: "blur(20px)" }}>
            <a href="#how-it-works" onClick={() => setOpen(false)} className="text-[var(--text-muted)] hover:text-white">How it works</a>
            <a href="#features" onClick={() => setOpen(false)} className="text-[var(--text-muted)] hover:text-white">Features</a>
            <Link href="/login" onClick={() => setOpen(false)} className="text-[var(--text-muted)] hover:text-white">Login</Link>
            <Link href="/register" onClick={() => setOpen(false)} className="btn-gold text-center py-3 rounded-lg font-semibold">Get Started</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}

export default function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scrollPhase, setScrollPhase] = useState(0)
  const { scrollYProgress } = useScroll()
  const heroOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0])

  useEffect(() => {
    const triggers = PHASES.map((_, i) => {
      return ScrollTrigger.create({
        trigger: `#phase-${i}`,
        start: "top center",
        end: "bottom center",
        onEnter: () => setScrollPhase(i),
        onEnterBack: () => setScrollPhase(i),
      })
    })
    return () => triggers.forEach(t => t.kill())
  }, [])

  // Stagger text animations on scroll
  useEffect(() => {
    gsap.utils.toArray<HTMLElement>(".reveal-up").forEach(el => {
      gsap.fromTo(el, { y: 60, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none none" },
      })
    })
    gsap.utils.toArray<HTMLElement>(".reveal-left").forEach(el => {
      gsap.fromTo(el, { x: -50, opacity: 0 }, {
        x: 0, opacity: 1, duration: 0.8, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none none" },
      })
    })
  }, [])

  return (
    <div ref={containerRef} className="relative" style={{ background: "#050505", color: "#fff" }}>
      <NavBar />

      {/* ── STICKY 3D SCENE ── */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <WeddingScene scrollPhase={scrollPhase} />
        {/* Dark overlay gradient */}
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 30%, #050505 80%)" }} />
      </div>

      {/* ── HERO + SCROLL SECTIONS ── */}
      <div className="relative z-10">
        {PHASES.map((p, i) => (
          <section key={i} id={`phase-${i}`}
            className="min-h-screen flex items-center justify-start px-6 md:px-20 max-w-7xl mx-auto">
            <div className="max-w-xl pt-24">
              <motion.div
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2 mb-6 px-4 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase"
                style={{ background: "rgba(201,168,76,0.1)", color: "var(--gold)", border: "1px solid rgba(201,168,76,0.25)" }}>
                <Sparkles size={12} />
                {p.badge}
              </motion.div>

              {p.headline.map((line, li) => (
                <motion.h1 key={li}
                  initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ duration: 0.7, delay: 0.1 + li * 0.1 }}
                  className="font-bold leading-tight mb-1"
                  style={{ fontSize: "clamp(2.4rem, 5vw, 4.2rem)", letterSpacing: "-0.02em", fontFamily: "Georgia, serif" }}>
                  {li === 0 ? <span style={{ color: "var(--gold)" }}>{line}</span> : line}
                </motion.h1>
              ))}

              <motion.p
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.7, delay: 0.4 }}
                className="mt-6 mb-10 text-base md:text-lg leading-relaxed"
                style={{ color: "rgba(255,255,255,0.65)", maxWidth: "480px" }}>
                {p.sub}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.5 }}
                className="flex flex-wrap gap-4">
                <Link href={p.ctaLink}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-sm transition-all hover:scale-105"
                  style={{ background: "linear-gradient(135deg, #C9A84C, #F0D078)", color: "#0a0a0a", boxShadow: "0 0 30px rgba(201,168,76,0.35)" }}>
                  {p.cta}
                  <ArrowRight size={16} />
                </Link>
                <a href={p.ghostLink}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-sm transition-all hover:border-[var(--gold)]"
                  style={{ border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.7)" }}>
                  {p.ghost}
                </a>
              </motion.div>

              {i === 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}
                  className="mt-16 flex items-center gap-3 text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
                  <ChevronDown size={16} className="animate-bounce" />
                  Scroll to explore
                </motion.div>
              )}
            </div>
          </section>
        ))}
      </div>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="relative z-10 py-32 px-6"
        style={{ background: "linear-gradient(to bottom, transparent, #0a0a0a 20%, #0a0a0a 80%, transparent)" }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20 reveal-up">
            <p className="text-xs font-bold tracking-widest uppercase mb-4" style={{ color: "var(--gold)" }}>The Process</p>
            <h2 className="text-4xl md:text-5xl font-bold mb-5" style={{ fontFamily: "Georgia, serif" }}>
              Three steps.<br /><span style={{ color: "var(--gold)" }}>Zero effort.</span>
            </h2>
            <p className="text-base" style={{ color: "rgba(255,255,255,0.5)" }}>
              From upload to delivery in minutes — not hours.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { n: "01", icon: Upload, title: "Photographer Uploads", desc: "Bulk upload hundreds of photos. AI immediately begins indexing every face in every photo." },
              { n: "02", icon: Scan, title: "Guest Visits Link", desc: "Guests open the invite link on their phone, take a quick selfie — no app download, no sign-up." },
              { n: "03", icon: Sparkles, title: "AI Delivers Photos", desc: "In seconds, the guest sees only their photos. Download individually or all at once." },
            ].map((step, i) => (
              <motion.div key={step.n}
                initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.15 }}
                className="relative p-8 rounded-2xl overflow-hidden group"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(201,168,76,0.12)", backdropFilter: "blur(10px)" }}>
                {/* Hover glow */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ background: "radial-gradient(ellipse at top left, rgba(201,168,76,0.08), transparent 70%)" }} />
                <div className="text-6xl font-bold mb-6" style={{ color: "rgba(201,168,76,0.12)", fontFamily: "Georgia, serif" }}>{step.n}</div>
                <div className="mb-4 p-3 rounded-xl inline-flex" style={{ background: "rgba(201,168,76,0.1)" }}>
                  <step.icon size={22} style={{ color: "var(--gold)" }} />
                </div>
                <h3 className="text-lg font-semibold mb-3">{step.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.5)" }}>{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="relative z-10 py-20 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}
              className="text-center p-6 rounded-2xl"
              style={{ background: "rgba(201,168,76,0.05)", border: "1px solid rgba(201,168,76,0.1)" }}>
              <div className="text-4xl font-bold mb-2" style={{ color: "var(--gold)", fontFamily: "Georgia, serif" }}>{s.num}</div>
              <div className="text-xs tracking-wide uppercase" style={{ color: "rgba(255,255,255,0.4)" }}>{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="relative z-10 py-32 px-6"
        style={{ background: "linear-gradient(to bottom, transparent, #080808 20%, #080808 80%, transparent)" }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20 reveal-up">
            <p className="text-xs font-bold tracking-widest uppercase mb-4" style={{ color: "var(--gold)" }}>Features</p>
            <h2 className="text-4xl md:text-5xl font-bold" style={{ fontFamily: "Georgia, serif" }}>
              Built for <span style={{ color: "var(--gold)" }}>wedding photographers</span>
            </h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div key={f.title}
                initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.08 }}
                whileHover={{ y: -4, borderColor: "rgba(201,168,76,0.4)" }}
                className="p-7 rounded-2xl transition-all duration-300"
                style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <div className="mb-5 p-3 rounded-xl inline-flex" style={{ background: "rgba(201,168,76,0.08)" }}>
                  <f.icon size={20} style={{ color: "var(--gold)" }} />
                </div>
                <h3 className="font-semibold text-base mb-2">{f.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIAL / TRUST ── */}
      <section className="relative z-10 py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="flex justify-center gap-1 mb-6">
            {[...Array(5)].map((_, i) => <Star key={i} size={18} fill="#C9A84C" style={{ color: "var(--gold)" }} />)}
          </div>
          <blockquote className="text-xl md:text-2xl font-light leading-relaxed mb-8"
            style={{ fontFamily: "Georgia, serif", color: "rgba(255,255,255,0.85)" }}>
            &ldquo;What used to take me 3 hours of manual sorting now takes zero minutes.
            My clients get their photos the same day as the wedding.&rdquo;
          </blockquote>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>— Shubham Khandelwal, Wedding Photographer</p>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section className="relative z-10 py-32 px-6"
        style={{ background: "linear-gradient(to bottom, transparent, #0a0a0a 20%, #0a0a0a 80%, transparent)" }}>
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16 reveal-up">
            <p className="text-xs font-bold tracking-widest uppercase mb-4" style={{ color: "var(--gold)" }}>Simple Pricing</p>
            <h2 className="text-4xl md:text-5xl font-bold" style={{ fontFamily: "Georgia, serif" }}>
              Start free.<br /><span style={{ color: "var(--gold)" }}>Scale as you grow.</span>
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { name: "Free", price: "₹0", period: "forever", features: ["1 event at a time", "Up to 100 photos", "AI face recognition", "Invite link sharing", "Guest downloads"], highlight: false },
              { name: "Pro", price: "₹999", period: "per month", features: ["Unlimited events", "Unlimited photos", "Priority AI processing", "Custom branding", "24/7 support", "Analytics dashboard"], highlight: true },
            ].map((plan) => (
              <motion.div key={plan.name}
                initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.6 }}
                className="p-8 rounded-2xl relative overflow-hidden"
                style={{
                  background: plan.highlight ? "linear-gradient(135deg, rgba(201,168,76,0.12), rgba(201,168,76,0.04))" : "rgba(255,255,255,0.03)",
                  border: plan.highlight ? "1px solid rgba(201,168,76,0.4)" : "1px solid rgba(255,255,255,0.07)",
                }}>
                {plan.highlight && (
                  <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold" style={{ background: "var(--gold)", color: "#0a0a0a" }}>
                    POPULAR
                  </div>
                )}
                <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold" style={{ color: plan.highlight ? "var(--gold)" : "#fff", fontFamily: "Georgia, serif" }}>{plan.price}</span>
                  <span className="text-sm ml-2" style={{ color: "rgba(255,255,255,0.4)" }}>/ {plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-3 text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>
                      <Check size={15} style={{ color: "var(--gold)", flexShrink: 0 }} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/register"
                  className="block text-center py-3 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02]"
                  style={plan.highlight
                    ? { background: "linear-gradient(135deg, #C9A84C, #F0D078)", color: "#0a0a0a" }
                    : { border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.8)" }}>
                  Get Started
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="relative z-10 py-40 px-6 text-center">
        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
          <p className="text-xs font-bold tracking-widest uppercase mb-6" style={{ color: "var(--gold)" }}>Get Started Today</p>
          <h2 className="text-5xl md:text-6xl font-bold mb-6" style={{ fontFamily: "Georgia, serif", lineHeight: 1.1 }}>
            Your next wedding.<br />
            <span style={{ color: "var(--gold)" }}>Zero sorting.</span>
          </h2>
          <p className="text-base mb-12 max-w-md mx-auto" style={{ color: "rgba(255,255,255,0.5)" }}>
            Join photographers who deliver photos the same day as the event.
          </p>
          <Link href="/register"
            className="inline-flex items-center gap-3 px-10 py-4 rounded-xl font-bold text-base transition-all hover:scale-105"
            style={{ background: "linear-gradient(135deg, #C9A84C, #F0D078)", color: "#0a0a0a", boxShadow: "0 0 60px rgba(201,168,76,0.4)" }}>
            Create Free Account
            <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="relative z-10 px-6 py-12 text-center"
        style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center justify-center gap-2 mb-4">
          <Camera size={18} style={{ color: "var(--gold)" }} />
          <span className="font-bold tracking-wide">Wedography</span>
        </div>
        <p className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
          © 2026 Wedography. AI-powered photo delivery for wedding photographers.
        </p>
      </footer>
    </div>
  )
}
