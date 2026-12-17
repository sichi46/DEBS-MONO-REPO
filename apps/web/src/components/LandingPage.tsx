"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle,
  Shield,
  Wallet,
  TrendingUp,
  FileCheck,
} from "lucide-react";
import { ImageWithFallback } from "./ImageWithFallback";
import { APP_URL, WAITLIST_URL } from "@/lib/site";

/* ─── DebsMark SVG logo mark ─── */
function DebsMark({
  size = 36,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient
          id="dm-shield"
          x1="24"
          y1="3.5"
          x2="24"
          y2="39"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#2D6BD4" />
          <stop offset="1" stopColor="#0D3C85" />
        </linearGradient>
      </defs>
      {/* Shield body */}
      <path
        d="M24 3.5l15 5.2v10.8c0 9.7-6.4 16.8-15 19.5C15.4 36.3 9 29.2 9 19.5V8.7z"
        fill="url(#dm-shield)"
      />
      {/* Upper chevron */}
      <path
        d="M15.5 27.5L24 19l8.5 8.5"
        stroke="white"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity=".95"
        fill="none"
      />
      {/* Lower chevron */}
      <path
        d="M15.5 21L24 12.5l8.5 8.5"
        stroke="white"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity=".42"
        fill="none"
      />
      {/* Amber spark */}
      <circle cx="24" cy="11" r="2.4" fill="#DB8E2C" />
    </svg>
  );
}

/* ─── Scroll-reveal wrapper ─── */
function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("in-view");
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}

const features = [
  {
    icon: Shield,
    accentColor: "#0057B7",
    barColor: "#0057B7",
    title: "Cover that fits your family",
    body: "Choose the protection you need and see every policy in one place.",
  },
  {
    icon: Wallet,
    accentColor: "#28A745",
    barColor: "#28A745",
    title: "Pay with Mobile Money",
    body: "Pay premiums from your phone, with reminders before each one is due.",
  },
  {
    icon: FileCheck,
    accentColor: "#DB8E2C",
    barColor: "#DB8E2C",
    title: "Claims you can follow",
    body: "Submit a claim online and track its status from start to payout.",
  },
  {
    icon: TrendingUp,
    accentColor: "#0057B7",
    barColor: "#0057B7",
    title: "Everything on your phone",
    body: "Policies, payments and claims, all in one app, no paperwork queues.",
  },
];

const howItWorks = [
  {
    title: "Choose your cover",
    body: "Compare plans in plain language and pick what suits your family.",
  },
  {
    title: "Pay with Mobile Money",
    body: "Set up your premium in a few taps, no branch visit needed.",
  },
  {
    title: "Claim online",
    body: "Submit a claim from your phone and follow it until it is paid.",
  },
];

export function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* ── Nav ── */}
      <header
        className="fixed top-0 inset-x-0 z-50 transition-all duration-300"
        style={{
          background: scrolled
            ? "color-mix(in srgb, var(--color-card) 86%, transparent)"
            : "transparent",
          backdropFilter: scrolled ? "blur(14px)" : "none",
          borderBottom: scrolled
            ? "1px solid var(--color-border)"
            : "1px solid transparent",
        }}
      >
        <div className="max-w-[1180px] mx-auto px-4 md:px-7 flex items-center justify-between h-[66px]">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2.5 shrink-0">
            <DebsMark size={30} />
            <span
              className="text-[17px] font-extrabold tracking-tight whitespace-nowrap transition-colors"
              style={{
                letterSpacing: "-0.02em",
                color: scrolled ? "var(--color-foreground)" : "#fff",
              }}
            >
              Debs{" "}
              <span
                style={{
                  color: scrolled ? "var(--color-primary)" : "#EFB35E",
                  transition: "color 0.3s",
                }}
              >
                Insurance
              </span>
            </span>
          </a>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-[30px]">
            {["Features", "How it works", "Waitlist"].map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase().replace(/ /g, "-")}`}
                className={`relative text-[14.5px] font-semibold transition-colors py-1 group ${scrolled ? "text-muted-foreground hover:text-foreground" : "text-white/80 hover:text-white"}`}
              >
                {l}
                <span className="absolute bottom-0 left-0 w-full h-[2px] rounded-full bg-brand-accent scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-200" />
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1.5 md:gap-2.5">
            <a
              href={`${APP_URL}/login`}
              className={`hidden sm:block text-sm font-semibold transition-colors px-3 py-1.5 ${scrolled ? "text-muted-foreground hover:text-foreground" : "text-white/80 hover:text-white"}`}
            >
              Log in
            </a>
            <a
              href="#waitlist"
              className="inline-flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 md:px-4 md:py-2 rounded-lg transition-all"
              style={{ background: "var(--color-brand-accent)", color: "#fff" }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background =
                  "var(--color-brand-accent-deep)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "var(--color-brand-accent)")
              }
            >
              Join the waitlist
            </a>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section
        className="relative text-white overflow-hidden"
        style={{
          marginTop: -66,
          paddingTop: 66,
          background:
            "radial-gradient(125% 130% at 82% -15%, #00489A 0%, #003A7D 52%, #00264C 100%)",
        }}
      >
        {/* Dot grid overlay */}
        <div className="lp-dot-grid absolute inset-0 pointer-events-none" />

        {/* DebsMark watermark */}
        <div className="absolute right-[-70px] top-[-50px] opacity-[.09] pointer-events-none select-none">
          <DebsMark size={440} />
        </div>

        <div className="relative max-w-[1180px] mx-auto px-7 py-[104px] pb-[110px] grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          {/* Left — animated */}
          <div>
            <p
              className="hero-anim text-[11px] font-bold uppercase tracking-[.14em] mb-4"
              style={{ color: "#EFB35E" }}
            >
              Built in Zambia · Coming soon
            </p>
            <h1
              className="hero-anim hero-anim-delay-1 text-[clamp(40px,5.2vw,60px)] font-semibold leading-[1.04] mb-5"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Secure Your Future,{" "}
              <span className="italic" style={{ color: "#EFB35E" }}>
                Simply.
              </span>
            </h1>
            <p className="hero-anim hero-anim-delay-2 text-[17.5px] opacity-90 leading-relaxed max-w-[460px] mb-8">
              A modern, transparent way for Zambian families to buy, pay for and
              claim on insurance — all from your phone. DEBS is in development;
              join the waitlist to hear first when we launch.
            </p>

            {/* CTAs */}
            <div className="hero-anim hero-anim-delay-3 flex flex-col sm:flex-row gap-3 mb-8">
              <a
                href="#waitlist"
                className="inline-flex items-center justify-center gap-2 font-bold text-base px-6 py-[15px] rounded-lg transition-all"
                style={{
                  background: "var(--color-brand-accent)",
                  color: "#fff",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background =
                    "var(--color-brand-accent-deep)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background =
                    "var(--color-brand-accent)")
                }
              >
                Join the waitlist <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center font-bold text-base px-6 py-[15px] rounded-lg transition-all"
                style={{
                  border: "1px solid rgba(255,255,255,.4)",
                  background: "rgba(255,255,255,.08)",
                  color: "#fff",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,.18)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,.08)";
                }}
              >
                See how it works
              </a>
            </div>

            {/* Trust badges */}
            <div className="hero-anim hero-anim-delay-4 flex flex-wrap gap-5">
              {[
                "Built in Lusaka",
                "Mobile Money payments",
                "Launching soon",
              ].map((t) => (
                <div
                  key={t}
                  className="flex items-center gap-1.5 text-[13px] font-semibold opacity-90"
                >
                  <CheckCircle
                    className="h-4 w-4 shrink-0"
                    style={{ color: "#7FD3A6" }}
                  />
                  {t}
                </div>
              ))}
            </div>
          </div>

          {/* Right — image placeholder with floating cards */}
          <div className="relative hidden lg:block">
            {/* Hero image */}
            <div
              className="relative overflow-hidden"
              style={{
                aspectRatio: "4/3",
                borderRadius: 22,
                boxShadow: "0 34px 70px rgba(0,0,0,.4)",
                border: "1px solid rgba(255,255,255,.22)",
              }}
            >
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1609843502380-e39ddeaff979?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwZmFtaWx5JTIwc2VjdXJpdHl8ZW58MXx8fHwxNzYwODMxMjE2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Zambian family"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Floating card 1 — top left */}
            <div
              className="animate-float absolute bg-card text-foreground rounded-xl shadow-lg px-4 py-3 flex items-center gap-3"
              style={{ left: -26, top: 28, minWidth: 190 }}
            >
              <div className="h-9 w-9 rounded-lg bg-success/10 flex items-center justify-center shrink-0">
                <Shield className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-xs font-bold text-foreground">Your policy</p>
                <p className="text-[11px] text-muted-foreground">
                  Active · renews monthly
                </p>
              </div>
            </div>

            {/* Floating card 2 — bottom right */}
            <div
              className="animate-float-delayed absolute bg-card text-foreground rounded-xl shadow-lg px-4 py-3 flex items-center gap-3"
              style={{ right: -22, bottom: 36, minWidth: 200 }}
            >
              <div
                className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: "var(--color-brand-accent-tint)" }}
              >
                <CheckCircle
                  className="h-5 w-5"
                  style={{ color: "var(--color-brand-accent)" }}
                />
              </div>
              <div>
                <p className="text-xs font-bold text-foreground">
                  Claim submitted
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Track every step
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" className="border-b border-border bg-card">
        <div className="max-w-[1180px] mx-auto px-7 py-12">
          <p
            className="text-center text-[11px] font-bold uppercase tracking-[.14em] mb-8"
            style={{ color: "var(--color-brand-accent-deep)" }}
          >
            How it will work
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-0 text-center sm:divide-x divide-border">
            {howItWorks.map((step, i) => (
              <div key={step.title} className="px-6">
                <p
                  className="text-[34px] font-semibold text-primary leading-none mb-3"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {i + 1}
                </p>
                <p className="font-bold text-[15px] text-foreground mb-1.5">
                  {step.title}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-20 bg-background">
        <div className="max-w-[1180px] mx-auto px-7">
          <Reveal className="text-center mb-10">
            <p
              className="text-[11px] font-bold uppercase tracking-[.14em] mb-3"
              style={{ color: "var(--color-brand-accent-deep)" }}
            >
              What we're building
            </p>
            <h2
              className="text-[clamp(26px,3.4vw,36px)] font-semibold text-foreground"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Built around your family
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[18px]">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <Reveal key={i} delay={i * 80}>
                  <div className="group relative bg-card border border-border rounded-2xl p-[22px] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg cursor-default h-full">
                    {/* Top accent line */}
                    <div
                      className="lp-feat-line"
                      style={{ background: f.barColor }}
                    />

                    {/* Icon chip — rotate -5deg on hover */}
                    <div
                      className="w-fit mb-[15px] p-3 rounded-xl transition-transform duration-300 group-hover:scale-110"
                      style={{
                        background: `color-mix(in srgb, ${f.accentColor} 12%, transparent)`,
                        transition: "transform 0.3s ease, rotate 0.3s ease",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.transform =
                          "scale(1.1) rotate(-5deg)";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.transform =
                          "scale(1) rotate(0deg)";
                      }}
                    >
                      <Icon
                        className="h-6 w-6"
                        style={{ color: f.accentColor }}
                      />
                    </div>

                    <p className="font-bold text-[15px] text-foreground mb-2">
                      {f.title}
                    </p>
                    <p className="text-[13.5px] text-muted-foreground leading-relaxed">
                      {f.body}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Waitlist ── */}
      <section id="waitlist" className="py-16 pb-[72px]">
        <div className="max-w-[1180px] mx-auto px-7">
          <Reveal>
            <div
              className="relative rounded-[28px] p-[56px_32px] text-center text-white overflow-hidden"
              style={{
                background:
                  "radial-gradient(125% 130% at 80% -20%, #00489A, #003A7D 60%, #00264C)",
              }}
            >
              {/* Accent overlay */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "radial-gradient(60% 100% at 50% 0%, color-mix(in srgb, #DB8E2C 28%, transparent), transparent 62%)",
                }}
              />
              {/* DebsMark watermark */}
              <div className="absolute right-[-40px] bottom-[-60px] opacity-[.12] pointer-events-none select-none">
                <DebsMark size={300} />
              </div>

              <div className="relative max-w-[640px] mx-auto">
                <h2
                  className="text-[clamp(28px,3.6vw,38px)] font-semibold mb-4"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  Be the first to know when we launch
                </h2>
                <p className="text-[16.5px] opacity-90 mb-8 leading-relaxed">
                  DEBS is still being built. Join the waitlist and we will let
                  you know as soon as you can sign up.
                </p>
                <a
                  href={WAITLIST_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-bold text-base px-7 py-[15px] rounded-lg transition-all"
                  style={{
                    background: "var(--color-brand-accent)",
                    color: "#fff",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background =
                      "var(--color-brand-accent-deep)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background =
                      "var(--color-brand-accent)")
                  }
                >
                  Join the waitlist <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer
        style={{
          background: "var(--color-foreground)",
          color: "var(--color-background)",
        }}
        className="py-12"
      >
        <div className="max-w-[1180px] mx-auto px-7">
          <div className="flex flex-wrap justify-between gap-8">
            {/* Brand */}
            <div className="max-w-[280px]">
              <div className="flex items-center gap-2.5 mb-4">
                <DebsMark size={26} />
                <span
                  className="font-extrabold text-[15px]"
                  style={{ color: "#fff", letterSpacing: "-0.02em" }}
                >
                  Debs Insurance
                </span>
              </div>
              <p className="text-[13px]" style={{ opacity: 0.66 }}>
                Transparent, modern insurance for Zambian families. Currently in
                development.
              </p>
            </div>

            {/* Contact — plain spans, no icons */}
            <div>
              <h3
                className="font-bold text-[14px] mb-3"
                style={{ color: "#fff" }}
              >
                Contact
              </h3>
              <ul className="space-y-2 text-[13px]" style={{ opacity: 0.66 }}>
                {["Lusaka, Zambia"].map((item) => (
                  <li key={item}>
                    <span className="hover:opacity-100 hover:translate-x-0.5 transition inline-block">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div
            className="mt-10 pt-8 border-t text-[13px] text-center"
            style={{ borderColor: "rgba(255,255,255,.1)", opacity: 0.4 }}
          >
            © {new Date().getFullYear()} Debs Insurance. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
