"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";

function useInView() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
}

function FadeIn({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, visible } = useInView();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(30px)",
        transition: `opacity 0.7s ease ${delay}s, transform 0.7s ease ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

export default function Home() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    guests: "",
    typ: "",
    anlass: "",
    ort: "",
    koch: "",
    budget: "",
    message: "",
  });
  const [step, setStep] = useState(1);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/anfrage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("Fehler beim Senden");
      setSent(true);
    } catch {
      setError("Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut oder rufen Sie uns an.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* ── NAV ── */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/90 backdrop-blur-md border-b border-border">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-10 h-20 flex items-center justify-between">
          <a href="#" className="flex items-center gap-3">
            <Image src="/images/logo-black.png" alt="Kaiten by Yorokobi" width={280} height={62} className="h-12 w-auto" />
          </a>
          <div className="hidden sm:flex items-center gap-10 text-base text-muted">
            <a href="#angebot" className="hover:text-foreground transition-colors">Angebot</a>
            <a href="#ablauf" className="hover:text-foreground transition-colors">Ablauf</a>
            <a href="#referenzen" className="hover:text-foreground transition-colors">Referenzen</a>
          </div>
          <div className="flex items-center gap-4">
            <a href="#anfrage" className="hidden sm:inline-block bg-accent hover:bg-accent-hover text-white px-7 py-3 text-sm tracking-[0.12em] uppercase transition-colors rounded-sm">
              Anfrage
            </a>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="sm:hidden flex flex-col gap-[5px] p-2 cursor-pointer"
              aria-label="Menü"
            >
              <span className={`block w-6 h-[2px] bg-foreground transition-all duration-300 ${menuOpen ? "rotate-45 translate-y-[7px]" : ""}`} />
              <span className={`block w-6 h-[2px] bg-foreground transition-all duration-300 ${menuOpen ? "opacity-0" : ""}`} />
              <span className={`block w-6 h-[2px] bg-foreground transition-all duration-300 ${menuOpen ? "-rotate-45 -translate-y-[7px]" : ""}`} />
            </button>
          </div>
        </div>
      </nav>

      {/* ── MOBILE MENU ── */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-white pt-24 px-8 flex flex-col gap-8 sm:hidden">
          <a href="#angebot" onClick={() => setMenuOpen(false)} className="text-2xl font-display text-foreground">Angebot</a>
          <a href="#ablauf" onClick={() => setMenuOpen(false)} className="text-2xl font-display text-foreground">Ablauf</a>
          <a href="#referenzen" onClick={() => setMenuOpen(false)} className="text-2xl font-display text-foreground">Referenzen</a>
          <a href="#anfrage" onClick={() => setMenuOpen(false)} className="mt-4 bg-accent text-white px-8 py-4 text-sm tracking-[0.15em] uppercase text-center rounded-sm">
            Anfrage senden
          </a>
          <div className="mt-auto pb-10 text-sm text-muted">
            <p><a href="tel:+41412449999">041 244 99 99</a></p>
            <p>info@yorokobi.ch</p>
          </div>
        </div>
      )}

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex flex-col justify-end pb-20 sm:pb-28 overflow-hidden pt-20">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-sushi.jpg"
            alt="Sushi Catering Platte"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/30" />
        </div>

        <div className="relative max-w-[1400px] mx-auto px-5 sm:px-10 w-full">
          <p className="text-white/80 text-sm tracking-[0.35em] uppercase mb-8">
            Kaiten Sushi · Luzern · Kriens · Sursee
          </p>

          <h1 className="font-display leading-[0.88] mb-10">
            <span className="block text-[clamp(3.5rem,11vw,10rem)] text-white">
              Frisch
            </span>
            <span className="block text-[clamp(3.5rem,11vw,10rem)] text-white/30" style={{ WebkitTextStroke: '2.5px white' }}>
              gerollt,
            </span>
            <span className="block text-[clamp(2.2rem,5.5vw,4.5rem)] text-white/80 font-sans font-light mt-3">
              direkt zu Ihnen.
            </span>
          </h1>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-10 mt-14">
            <p className="max-w-lg text-base text-white/85 leading-relaxed">
              Sushi Catering für die Schweiz — Firmenevents, Hochzeiten, Privatanlässe.
              Mit Live-Koch oder als fertige Platten. Ab 8 Personen.
            </p>
            <a
              href="#anfrage"
              className="shrink-0 border-2 border-white/40 hover:bg-white hover:text-foreground text-white px-10 py-5 text-sm tracking-[0.18em] uppercase transition-all"
            >
              Jetzt anfragen
            </a>
          </div>
        </div>
      </section>

      {/* ── ANGEBOTE ── */}
      <section id="angebot" className="border-t border-border">
        <div className="max-w-[1400px] mx-auto">

          {/* Live Catering */}
          <div className="grid md:grid-cols-2 border-b border-border">
            <FadeIn className="p-10 sm:p-20 flex flex-col justify-center">
              <span className="text-accent text-sm tracking-[0.3em] uppercase mb-5 block font-medium">01</span>
              <h2 className="font-display text-5xl sm:text-6xl text-foreground mb-5 leading-tight">
                Live Catering
              </h2>
              <p className="text-base text-muted leading-relaxed mb-8 max-w-md">
                Unser Sushi-Koch kommt zu Ihnen und rollt frisches Sushi direkt
                vor Ihren Gästen. Ein Show-Element, das jeden Event aufwertet.
              </p>
              <ul className="space-y-3 text-sm text-muted">
                <li>— Sushikoch vor Ort: CHF 80/Std.</li>
                <li>— Plus pro Person nach Paket</li>
                <li>— Apéro ab CHF 12 · Lunch ab CHF 32 · Dinner ab CHF 48</li>
              </ul>
            </FadeIn>
            <div className="relative min-h-[350px] md:min-h-[500px]">
              <Image src="/images/live-catering.jpg" alt="Frisch gerolltes Sushi auf dem Teller" fill className="object-cover" />
            </div>
          </div>

          {/* Sushi Platten */}
          <div className="grid md:grid-cols-2 border-b border-border">
            <div className="relative min-h-[350px] md:min-h-[500px] order-2 md:order-1">
              <Image src="/images/sushi-platten.jpg" alt="Grosse Sushi Catering Platten" fill className="object-cover" />
            </div>
            <FadeIn className="p-10 sm:p-20 flex flex-col justify-center order-1 md:order-2">
              <span className="text-accent text-sm tracking-[0.3em] uppercase mb-5 block font-medium">02</span>
              <h2 className="font-display text-5xl sm:text-6xl text-foreground mb-5 leading-tight">
                Sushi Platten
              </h2>
              <p className="text-base text-muted leading-relaxed mb-8 max-w-md">
                Wunderschön angerichtete Platten, fertig geliefert. Maki, Nigiri,
                Inside-Out und Spezialitäten — kein Koch nötig, einfach geniessen.
              </p>
              <ul className="space-y-3 text-sm text-muted">
                <li>— Apéro (4 Stk.) ab CHF 12 · Apéro Riche (8 Stk.) ab CHF 23</li>
                <li>— Lunch (12 Stk.) ab CHF 32 · Dinner (18 Stk.) ab CHF 48</li>
                <li>— Anfahrt: CHF 1.20/km</li>
              </ul>
            </FadeIn>
          </div>

          {/* Workshop */}
          <div className="grid md:grid-cols-2 border-b border-border">
            <FadeIn className="p-10 sm:p-20 flex flex-col justify-center">
              <span className="text-accent text-sm tracking-[0.3em] uppercase mb-5 block font-medium">03</span>
              <h2 className="font-display text-5xl sm:text-6xl text-foreground mb-5 leading-tight">
                Sushi Workshop
              </h2>
              <p className="text-base text-muted leading-relaxed mb-8 max-w-md">
                Teambuilding der besonderen Art. Ihre Gruppe lernt unter Anleitung
                unseres Sushi-Meisters, selbst zu rollen — und isst das Ergebnis.
              </p>
              <ul className="space-y-3 text-sm text-muted">
                <li>— CHF 125 pro Person · ab 17 Personen</li>
                <li>— Alle Zutaten & Utensilien gestellt</li>
                <li>— Getränke nicht inbegriffen</li>
              </ul>
            </FadeIn>
            <div className="relative min-h-[350px] md:min-h-[500px]">
              <Image src="/images/workshop-sushi.jpg" alt="Sushi Spezialitäten Workshop" fill className="object-cover" />
            </div>
          </div>

          {/* Personal & Anfahrt */}
          <div className="grid md:grid-cols-2 border-b border-border">
            <div className="relative min-h-[350px] md:min-h-[500px] order-2 md:order-1">
              <Image src="/images/restaurant.jpg" alt="Kaiten Sushi Team" fill className="object-cover" />
            </div>
            <FadeIn className="p-10 sm:p-20 flex flex-col justify-center order-1 md:order-2">
              <span className="text-accent text-sm tracking-[0.3em] uppercase mb-5 block font-medium">04</span>
              <h2 className="font-display text-5xl sm:text-6xl text-foreground mb-5 leading-tight">
                Personal & Anfahrt
              </h2>
              <p className="text-base text-muted leading-relaxed mb-8 max-w-md">
                Transparente Kosten für Ihr Catering — Koch, Servicepersonal und Anfahrt
                werden separat nach Aufwand berechnet.
              </p>
              <ul className="space-y-3 text-sm text-muted">
                <li>— Sushikoch: CHF 80/Std.</li>
                <li>— Servicepersonal: CHF 60/Std.</li>
                <li>— Kurier / Lieferung: CHF 60/Std.</li>
                <li>— Anfahrt: CHF 1.20/km</li>
                <li>— Geschirrpauschale: ab CHF 50</li>
              </ul>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ── ABLAUF ── */}
      <section id="ablauf" className="py-28 sm:py-36">
        <div className="max-w-[1100px] mx-auto px-5 sm:px-10">
          <FadeIn>
            <p className="text-accent text-sm tracking-[0.3em] uppercase mb-5 font-medium">So gehts</p>
            <h2 className="font-display text-5xl sm:text-6xl text-foreground mb-20 leading-tight">
              In vier Schritten<br />zum Sushi-Erlebnis.
            </h2>
          </FadeIn>

          <div className="grid sm:grid-cols-2 gap-x-20 gap-y-16">
            {[
              { n: "01", t: "Anfrage senden", d: "Erzählen Sie uns von Ihrem Event — Datum, Gästeanzahl und Ihre Wünsche." },
              { n: "02", t: "Offerte erhalten", d: "Innerhalb von 24 Stunden erhalten Sie ein massgeschneidertes Angebot." },
              { n: "03", t: "Details klären", d: "Wir besprechen Menü, Allergien, Aufbau und alle Details persönlich." },
              { n: "04", t: "Geniessen", d: "Wir liefern, bauen auf und sorgen für ein unvergessliches Erlebnis." },
            ].map((s, i) => (
              <FadeIn key={s.n} delay={i * 0.1}>
                <div className="flex gap-7">
                  <span className="font-display text-5xl text-accent/15 shrink-0">{s.n}</span>
                  <div>
                    <h3 className="text-foreground text-xl font-semibold mb-3">{s.t}</h3>
                    <p className="text-muted text-base leading-relaxed">{s.d}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATEMENT with Kaiten Box ── */}
      <section className="relative py-24 sm:py-36 overflow-hidden">
        <div className="absolute inset-0">
          <Image src="/images/kaiten-box.jpg" alt="Kaiten Sushi Box" fill className="object-cover" />
          <div className="absolute inset-0 bg-black/55" />
        </div>
        <FadeIn className="relative max-w-[1400px] mx-auto px-5 sm:px-10">
          <h2 className="font-display text-4xl sm:text-6xl md:text-7xl text-white leading-tight text-center">
            Über <span className="text-accent">500 Events.</span><br />
            Drei Standorte.<br />
            <span className="italic text-white/50">Zwanzig Jahre Erfahrung.</span>
          </h2>
        </FadeIn>
      </section>

      {/* ── REFERENZEN ── */}
      <section id="referenzen" className="py-24 sm:py-32">
        <div className="max-w-[1100px] mx-auto px-5 sm:px-10">
          <p className="text-accent text-sm tracking-[0.3em] uppercase mb-14 font-medium">Stimmen</p>

          <div className="space-y-20">
            {[
              { q: "Das Live-Catering war der Höhepunkt unserer Firmenfeier. Jeder Gast war begeistert.", who: "Sandra M., Eventmanagerin" },
              { q: "Wir buchen seit drei Jahren für unsere Weihnachtsfeier. Jedes Mal perfekt.", who: "Thomas K., CEO TechStart Zürich" },
              { q: "Der Workshop war das beste Teambuilding, das wir je organisiert haben.", who: "Lisa W., HR Lead" },
            ].map((t, i) => (
              <FadeIn key={t.who} delay={i * 0.1}>
                <blockquote className="border-l-[3px] border-accent/30 pl-10">
                  <p className="font-display text-2xl sm:text-3xl text-foreground/80 italic leading-relaxed mb-4">
                    {t.q}
                  </p>
                  <cite className="text-muted text-sm not-italic tracking-wide">{t.who}</cite>
                </blockquote>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── ANFRAGE FUNNEL ── */}
      <section id="anfrage" className="border-t border-border bg-surface py-24 sm:py-32">
        <div className="max-w-[800px] mx-auto px-5 sm:px-10">
          <FadeIn>
            <div className="mb-10">
              <p className="text-accent text-sm tracking-[0.3em] uppercase mb-5 font-medium">Anfrage</p>
              <h2 className="font-display text-5xl sm:text-6xl text-foreground mb-4 leading-tight">
                Ihr Event, unser Sushi.
              </h2>
              <p className="text-muted text-lg">
                Unverbindlich — wir melden uns innert 24 Stunden.
              </p>
            </div>
          </FadeIn>

          {sent ? (
            <FadeIn>
              <div className="py-20 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-accent/10 mb-8">
                  <svg className="w-10 h-10 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                </div>
                <p className="font-display text-4xl text-foreground mb-4">Merci vielmals!</p>
                <p className="text-muted text-lg max-w-md mx-auto">Wir haben Ihre Anfrage erhalten und melden uns innert 24 Stunden mit einem Vorschlag bei Ihnen.</p>
              </div>
            </FadeIn>
          ) : (
            <div>
              {/* Progress */}
              <div className="flex items-center gap-3 mb-10">
                {[
                  { n: 1, label: "Event" },
                  { n: 2, label: "Catering" },
                  { n: 3, label: "Kontakt" },
                ].map((s) => (
                  <div key={s.n} className="flex items-center gap-3 flex-1">
                    <div className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                      step > s.n ? "bg-accent text-white" : step === s.n ? "bg-accent text-white shadow-md shadow-accent/30" : "bg-border/40 text-muted/60"
                    }`}>
                      {step > s.n ? (
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                      ) : s.n}
                    </div>
                    <span className={`text-sm font-medium transition-colors hidden sm:block ${step >= s.n ? "text-foreground" : "text-muted/50"}`}>{s.label}</span>
                    {s.n < 3 && <div className={`flex-1 h-[2px] transition-colors duration-300 ${step > s.n ? "bg-accent" : "bg-border/40"}`} />}
                  </div>
                ))}
              </div>

              <form onSubmit={handleSubmit}>
                {/* Step 1: Event */}
                {step === 1 && (
                  <div className="space-y-5">
                    <div className="mb-2">
                      <h3 className="font-display text-2xl text-foreground mb-1">Erzählen Sie uns von Ihrem Event</h3>
                      <p className="text-muted text-sm">Was planen Sie? Wir stellen das perfekte Paket zusammen.</p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted tracking-wide uppercase mb-2">Was für ein Anlass? *</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {["Firmenanlass", "Hochzeit", "Geburtstag", "Teambuilding", "Apéro / Empfang", "Anderer Anlass"].map((a) => (
                          <button type="button" key={a} onClick={() => setFormData({ ...formData, anlass: a })}
                            className={`px-4 py-3.5 rounded-lg border text-sm font-medium transition-all cursor-pointer ${
                              formData.anlass === a
                                ? "border-accent bg-accent/5 text-accent shadow-sm"
                                : "border-border/50 bg-white text-muted hover:border-accent/40 hover:text-foreground shadow-sm"
                            }`}>
                            {a}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-medium text-muted tracking-wide uppercase mb-2">Wunschdatum</label>
                        <input type="text" placeholder="z.B. 15. März 2027"
                          value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                          className="bg-white border border-border/60 rounded-lg px-5 py-4 text-foreground text-base focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-all placeholder:text-muted/40 w-full shadow-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-muted tracking-wide uppercase mb-2">Wo findet der Anlass statt?</label>
                        <input type="text" placeholder="PLZ oder Ort, z.B. 6003 Luzern"
                          value={formData.ort} onChange={(e) => setFormData({ ...formData, ort: e.target.value })}
                          className="bg-white border border-border/60 rounded-lg px-5 py-4 text-foreground text-base focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-all placeholder:text-muted/40 w-full shadow-sm" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted tracking-wide uppercase mb-2">Anzahl Gäste *</label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {["8–20", "20–50", "50–100", "100+"].map((g) => (
                          <button type="button" key={g} onClick={() => setFormData({ ...formData, guests: g })}
                            className={`px-4 py-3.5 rounded-lg border text-sm font-medium transition-all cursor-pointer ${
                              formData.guests === g
                                ? "border-accent bg-accent/5 text-accent shadow-sm"
                                : "border-border/50 bg-white text-muted hover:border-accent/40 hover:text-foreground shadow-sm"
                            }`}>
                            {g} Personen
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex justify-end pt-4">
                      <button type="button"
                        onClick={() => { if (formData.anlass && formData.guests) setStep(2); }}
                        className={`px-10 py-4 text-sm tracking-[0.15em] uppercase rounded-lg transition-all cursor-pointer ${
                          formData.anlass && formData.guests
                            ? "bg-accent hover:bg-accent-hover text-white shadow-md hover:shadow-lg"
                            : "bg-border/30 text-muted/50 cursor-not-allowed"
                        }`}>
                        Weiter
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 2: Catering */}
                {step === 2 && (
                  <div className="space-y-5">
                    <div className="mb-2">
                      <h3 className="font-display text-2xl text-foreground mb-1">Wie stellen Sie sich das Catering vor?</h3>
                      <p className="text-muted text-sm">Wir passen unser Angebot an Ihre Vorstellungen an.</p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted tracking-wide uppercase mb-2">Art des Caterings *</label>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {[
                          { val: "live", label: "Live Catering", desc: "Sushi-Koch vor Ort als Show-Element" },
                          { val: "catering", label: "Catering (ohne Koch)", desc: "Fertig zubereitetes Sushi, schön angerichtet" },
                          { val: "platte", label: "Sushi Platten", desc: "Platten geliefert — einfach hinstellen und geniessen" },
                          { val: "workshop", label: "Sushi Workshop", desc: "Gemeinsam rollen lernen — das perfekte Teambuilding" },
                        ].map((t) => (
                          <button type="button" key={t.val} onClick={() => setFormData({ ...formData, typ: t.val })}
                            className={`px-5 py-4 rounded-lg border text-left transition-all cursor-pointer ${
                              formData.typ === t.val
                                ? "border-accent bg-accent/5 shadow-sm"
                                : "border-border/50 bg-white hover:border-accent/40 shadow-sm"
                            }`}>
                            <span className={`block text-sm font-semibold mb-1 ${formData.typ === t.val ? "text-accent" : "text-foreground"}`}>{t.label}</span>
                            <span className="block text-xs text-muted leading-relaxed">{t.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    {(formData.typ === "live" || formData.typ === "catering" || formData.typ === "") && (
                      <div>
                        <label className="block text-xs font-medium text-muted tracking-wide uppercase mb-2">Sushi-Koch als Show-Element?</label>
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { val: "ja", label: "Ja, unbedingt" },
                            { val: "vielleicht", label: "Vielleicht" },
                            { val: "nein", label: "Nein, danke" },
                          ].map((k) => (
                            <button type="button" key={k.val} onClick={() => setFormData({ ...formData, koch: k.val })}
                              className={`px-4 py-3.5 rounded-lg border text-sm font-medium transition-all cursor-pointer ${
                                formData.koch === k.val
                                  ? "border-accent bg-accent/5 text-accent shadow-sm"
                                  : "border-border/50 bg-white text-muted hover:border-accent/40 hover:text-foreground shadow-sm"
                              }`}>
                              {k.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-medium text-muted tracking-wide uppercase mb-2">Budget-Vorstellung</label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {["Bis CHF 500", "CHF 500–1500", "CHF 1500–3000", "Über CHF 3000"].map((b) => (
                          <button type="button" key={b} onClick={() => setFormData({ ...formData, budget: b })}
                            className={`px-4 py-3.5 rounded-lg border text-sm font-medium transition-all cursor-pointer ${
                              formData.budget === b
                                ? "border-accent bg-accent/5 text-accent shadow-sm"
                                : "border-border/50 bg-white text-muted hover:border-accent/40 hover:text-foreground shadow-sm"
                            }`}>
                            {b}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex justify-between pt-4">
                      <button type="button" onClick={() => setStep(1)}
                        className="px-8 py-4 text-sm tracking-[0.12em] uppercase text-muted hover:text-foreground transition-colors cursor-pointer">
                        Zurück
                      </button>
                      <button type="button"
                        onClick={() => { if (formData.typ) setStep(3); }}
                        className={`px-10 py-4 text-sm tracking-[0.15em] uppercase rounded-lg transition-all cursor-pointer ${
                          formData.typ
                            ? "bg-accent hover:bg-accent-hover text-white shadow-md hover:shadow-lg"
                            : "bg-border/30 text-muted/50 cursor-not-allowed"
                        }`}>
                        Weiter
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 3: Contact */}
                {step === 3 && (
                  <div className="space-y-5">
                    <div className="mb-2">
                      <h3 className="font-display text-2xl text-foreground mb-1">Fast geschafft — wie erreichen wir Sie?</h3>
                      <p className="text-muted text-sm">Wir melden uns persönlich mit einem massgeschneiderten Vorschlag.</p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-medium text-muted tracking-wide uppercase mb-2">Name *</label>
                        <input required type="text" placeholder="Ihr vollständiger Name"
                          value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="bg-white border border-border/60 rounded-lg px-5 py-4 text-foreground text-base focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-all placeholder:text-muted/40 w-full shadow-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-muted tracking-wide uppercase mb-2">E-Mail *</label>
                        <input required type="email" placeholder="ihre@email.ch"
                          value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="bg-white border border-border/60 rounded-lg px-5 py-4 text-foreground text-base focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-all placeholder:text-muted/40 w-full shadow-sm" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted tracking-wide uppercase mb-2">Telefon</label>
                      <input type="tel" placeholder="079 123 45 67"
                        value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="bg-white border border-border/60 rounded-lg px-5 py-4 text-foreground text-base focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-all placeholder:text-muted/40 w-full shadow-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted tracking-wide uppercase mb-2">Noch etwas, das wir wissen sollten?</label>
                      <textarea rows={3} placeholder="Besondere Wünsche, Allergien, Fragen..."
                        value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="bg-white border border-border/60 rounded-lg px-5 py-4 text-foreground text-base focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-all placeholder:text-muted/40 w-full resize-none shadow-sm" />
                    </div>

                    {/* Summary */}
                    <div className="bg-white rounded-lg border border-border/40 p-5 shadow-sm">
                      <p className="text-xs font-medium text-muted tracking-wide uppercase mb-3">Ihre Angaben</p>
                      <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                        <div><span className="text-muted">Anlass:</span> <span className="text-foreground font-medium">{formData.anlass}</span></div>
                        <div><span className="text-muted">Gäste:</span> <span className="text-foreground font-medium">{formData.guests}</span></div>
                        {formData.date && <div><span className="text-muted">Datum:</span> <span className="text-foreground font-medium">{formData.date}</span></div>}
                        {formData.ort && <div><span className="text-muted">Ort:</span> <span className="text-foreground font-medium">{formData.ort}</span></div>}
                        <div><span className="text-muted">Catering:</span> <span className="text-foreground font-medium">{
                          { live: "Live Catering", catering: "Catering (ohne Koch)", platte: "Sushi Platten", workshop: "Workshop", beratung: "Beratung" }[formData.typ] || formData.typ
                        }</span></div>
                        {formData.budget && <div><span className="text-muted">Budget:</span> <span className="text-foreground font-medium">{formData.budget}</span></div>}
                      </div>
                    </div>

                    {error && <p className="text-accent text-sm">{error}</p>}
                    <div className="flex justify-between pt-4">
                      <button type="button" onClick={() => setStep(2)}
                        className="px-8 py-4 text-sm tracking-[0.12em] uppercase text-muted hover:text-foreground transition-colors cursor-pointer">
                        Zurück
                      </button>
                      <button type="submit" disabled={sending || !formData.name || !formData.email}
                        className="px-12 py-4 text-sm tracking-[0.15em] uppercase rounded-lg bg-accent hover:bg-accent-hover text-white shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                        {sending ? "Wird gesendet..." : "Anfrage absenden"}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          )}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-border py-16">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-10 mb-10">
            <div>
              <Image src="/images/logo-black.png" alt="Kaiten by Yorokobi" width={240} height={53} className="h-10 w-auto mb-4" />
              <p className="text-sm text-muted">
                Sushi Catering von{" "}
                <a href="https://www.kaiten.ch" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground transition-colors">
                  kaiten.ch
                </a>
              </p>
            </div>
            <div className="text-sm text-muted space-y-2 sm:text-right">
              <p>info@yorokobi.ch · <a href="tel:+41412449999" className="hover:text-foreground transition-colors">041 244 99 99</a></p>
              <p>Luzern · Kriens · Sursee</p>
            </div>
          </div>
          <div className="border-t border-border pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-muted/50">
            <p>© {new Date().getFullYear()} Yorokobi AG · <span className="text-muted/30">v2.0.0</span></p>
            <div className="flex gap-6">
              <Link href="/impressum" className="hover:text-foreground transition-colors">Impressum</Link>
              <Link href="/datenschutz" className="hover:text-foreground transition-colors">Datenschutz</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
