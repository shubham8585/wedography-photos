import Link from "next/link"
import Navbar from "@/components/layout/Navbar"

export default function HomePage() {
  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Navbar />

      {/* Hero */}
      <section className="text-center px-6 py-24 max-w-4xl mx-auto">
        <div className="inline-block mb-6 px-4 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase"
          style={{ background: "rgba(212,168,83,0.1)", color: "var(--gold)", border: "1px solid rgba(212,168,83,0.3)" }}>
          AI-Powered Photo Delivery
        </div>
        <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
          Every guest gets{" "}
          <span style={{ color: "var(--gold)" }}>their own photos</span>
          <br />automatically
        </h1>
        <p className="text-lg text-[var(--text-muted)] max-w-xl mx-auto mb-10">
          Photographers upload all event photos. Our AI finds each person's photos using face recognition — no manual sorting, no sharing entire albums.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link href="/register?role=PHOTOGRAPHER" className="btn-gold px-8 py-3 text-base">
            I'm a Photographer
          </Link>
          <Link href="/register?role=GUEST" className="px-8 py-3 text-base rounded-lg border border-[var(--border)] hover:border-[var(--gold)] transition-colors">
            I'm a Guest
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6 border-t border-[var(--border)]">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">How it works</h2>
          <p className="text-center text-[var(--text-muted)] mb-16">Three simple steps to deliver photos your clients will love</p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "01", icon: "📤", title: "Photographer uploads", desc: "Upload all photos from an event in one go. No sorting needed." },
              { step: "02", icon: "🤳", title: "Guests register face", desc: "Guests scan a quick selfie — takes 10 seconds." },
              { step: "03", icon: "✨", title: "AI delivers photos", desc: "Every guest instantly sees only their photos in the gallery." },
            ].map((item) => (
              <div key={item.step} className="card p-8 text-center">
                <div className="text-4xl mb-4">{item.icon}</div>
                <div className="text-xs font-bold tracking-widest mb-3" style={{ color: "var(--gold)" }}>STEP {item.step}</div>
                <h3 className="text-lg font-semibold mb-3">{item.title}</h3>
                <p className="text-sm text-[var(--text-muted)]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6">
        <div className="max-w-3xl mx-auto grid grid-cols-3 gap-8 text-center">
          {[
            { num: "99.9%", label: "Face recognition accuracy" },
            { num: "< 10s", label: "Guest selfie registration" },
            { num: "Zero", label: "Manual sorting needed" },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl font-bold mb-2" style={{ color: "var(--gold)" }}>{stat.num}</div>
              <div className="text-sm text-[var(--text-muted)]">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 text-center border-t border-[var(--border)]">
        <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
        <p className="text-[var(--text-muted)] mb-8">Create your first event gallery for free</p>
        <Link href="/register" className="btn-gold px-10 py-3 text-base inline-block">
          Create Free Account
        </Link>
      </section>

      <footer className="border-t border-[var(--border)] px-6 py-8 text-center text-sm text-[var(--text-muted)]">
        © 2026 Wedography Photos. All rights reserved.
      </footer>
    </div>
  )
}
