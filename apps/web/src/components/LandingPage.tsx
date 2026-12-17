"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FileCheck,
  Loader2,
  Shield,
  Smartphone,
  Wallet,
} from "lucide-react";
import { ImageWithFallback } from "./ImageWithFallback";

const NAVY = "#0B1F3A";
const NAVY_DEEP = "#08172C";
const BLUE = "#0057B7";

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

const features = [
  {
    icon: Shield,
    title: "See all your policies",
    body: "Your cover, documents and renewal dates in one app.",
  },
  {
    icon: Wallet,
    title: "Pay with Mobile Money",
    body: "Pay premiums from your phone. We'll remind you before each one is due.",
  },
  {
    icon: FileCheck,
    title: "Track your claims",
    body: "Submit a claim online and see where it is at each step.",
  },
  {
    icon: Smartphone,
    title: "No branch visits",
    body: "Do it all from your phone, at any time of day.",
  },
];

// TODO: replace with the owner's final wording for "How it will work".
const howItWorks = [
  {
    title: "Choose your cover",
    body: "Compare plans in plain language and pick what suits your family.",
  },
  {
    title: "Pay with Mobile Money",
    body: "Set up your premium in a few taps, with no branch visit needed.",
  },
  {
    title: "Claim online",
    body: "Submit a claim from your phone and follow it until it is paid.",
  },
];

/* ─── Waitlist form ─── */
type FormState = "idle" | "submitting" | "done" | "error";

function WaitlistForm() {
  const [state, setState] = useState<FormState>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<
      string,
      string
    >;
    setState("submitting");
    setError("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error || "Something went wrong.");
      setState("done");
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="bg-white rounded-xl p-8 text-center">
        <CheckCircle2
          className="h-10 w-10 mx-auto mb-3"
          style={{ color: BLUE }}
        />
        <p className="text-lg font-bold" style={{ color: NAVY }}>
          You&apos;re on the list
        </p>
        <p className="text-sm text-slate-600 mt-1">
          We&apos;ll let you know as soon as DEBS is ready.
        </p>
      </div>
    );
  }

  const input =
    "w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057B7]/40 focus:border-[#0057B7]";

  return (
    <form
      onSubmit={onSubmit}
      className="bg-white rounded-xl p-6 sm:p-8 text-left space-y-4"
      noValidate={false}
    >
      <div>
        <label
          htmlFor="wl-name"
          className="block text-sm font-semibold text-slate-800 mb-1.5"
        >
          Full name
        </label>
        <input
          id="wl-name"
          name="name"
          required
          maxLength={120}
          autoComplete="name"
          className={input}
          placeholder="e.g. Chanda Banda"
        />
      </div>
      <div>
        <label
          htmlFor="wl-email"
          className="block text-sm font-semibold text-slate-800 mb-1.5"
        >
          Email
        </label>
        <input
          id="wl-email"
          name="email"
          type="email"
          required
          maxLength={200}
          autoComplete="email"
          className={input}
          placeholder="you@example.com"
        />
      </div>
      <div>
        <label
          htmlFor="wl-phone"
          className="block text-sm font-semibold text-slate-800 mb-1.5"
        >
          Phone <span className="font-normal text-slate-500">(optional)</span>
        </label>
        <input
          id="wl-phone"
          name="phone"
          type="tel"
          maxLength={30}
          autoComplete="tel"
          className={input}
          placeholder="+260 ..."
        />
      </div>
      <div>
        <label
          htmlFor="wl-message"
          className="block text-sm font-semibold text-slate-800 mb-1.5"
        >
          Message <span className="font-normal text-slate-500">(optional)</span>
        </label>
        <textarea
          id="wl-message"
          name="message"
          rows={3}
          maxLength={1000}
          className={`${input} resize-y`}
          placeholder="Anything you'd like us to know, e.g. the cover you're interested in"
        />
      </div>
      {/* Spam trap: hidden from people, filled in by bots */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {state === "error" && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={state === "submitting"}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-bold text-white transition-colors disabled:opacity-70 bg-[#0057B7] hover:bg-[#00489A]"
      >
        {state === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Joining...
          </>
        ) : (
          "Join the waitlist"
        )}
      </button>
      <p className="text-xs text-slate-500 text-center">
        We only use your details to tell you when DEBS launches.
      </p>
    </form>
  );
}

/* ─── Page ─── */
export function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 overflow-x-hidden">
      {/* ── Header ── */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
        <div className="max-w-[1180px] mx-auto px-5 md:px-7 flex items-center justify-between h-16">
          <a href="/" className="flex items-center gap-2.5 shrink-0">
            <DebsMark size={30} />
            <span
              className="text-[17px] font-extrabold tracking-tight"
              style={{ color: NAVY, letterSpacing: "-0.02em" }}
            >
              Debs Insurance
            </span>
          </a>
          <nav className="hidden md:flex items-center gap-8">
            {[
              ["How it works", "#how-it-works"],
              ["Features", "#features"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="text-[14.5px] font-semibold text-slate-600 hover:text-slate-900 transition-colors"
              >
                {label}
              </a>
            ))}
          </nav>
          <a
            href="#waitlist"
            className="inline-flex items-center rounded-lg px-4 py-2 text-sm font-bold text-white bg-[#0057B7] hover:bg-[#00489A] transition-colors"
          >
            Join the waitlist
          </a>
        </div>
      </header>

      {/* ── Hero ── */}
      <section style={{ background: NAVY }} className="text-white">
        <div className="max-w-[1180px] mx-auto px-5 md:px-7 py-16 md:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div className="animate-fade-up text-center lg:text-left">
            <h1
              className="text-[clamp(36px,4.8vw,54px)] font-semibold leading-[1.08] mb-5"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Insurance you can manage from your phone.
            </h1>
            <p className="text-[17px] text-white/80 leading-relaxed max-w-[480px] mb-8 mx-auto lg:mx-0">
              DEBS lets Zambian families buy cover, pay premiums with Mobile
              Money and make claims online. We&apos;re not open yet. Join the
              waitlist and we&apos;ll let you know when you can sign up.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <a
                href="#waitlist"
                className="inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 font-bold text-white bg-[#0057B7] hover:bg-[#00489A] transition-colors"
              >
                Join the waitlist <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center rounded-lg px-6 py-3.5 font-bold text-white border border-white/30 hover:bg-white/10 transition-colors"
              >
                See how it works
              </a>
            </div>
          </div>
          <div className="hidden lg:block">
            <div
              className="overflow-hidden rounded-2xl border border-white/10"
              style={{ aspectRatio: "4/3" }}
            >
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1609843502380-e39ddeaff979?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
                alt="A Zambian family at home"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section
        id="how-it-works"
        className="scroll-mt-16 py-16 md:py-20 border-b border-slate-200"
      >
        <div className="max-w-[1180px] mx-auto px-5 md:px-7">
          <h2
            className="text-[clamp(26px,3.2vw,34px)] font-semibold text-center mb-12"
            style={{ fontFamily: "var(--font-serif)", color: NAVY }}
          >
            How DEBS will work
          </h2>
          <div className="grid sm:grid-cols-3 gap-10">
            {howItWorks.map((step, i) => (
              <div key={step.title} className="text-center px-2">
                <div
                  className="mx-auto mb-4 h-11 w-11 rounded-full flex items-center justify-center text-white font-bold"
                  style={{ background: NAVY }}
                >
                  {i + 1}
                </div>
                <p
                  className="font-bold text-[16px] mb-1.5"
                  style={{ color: NAVY }}
                >
                  {step.title}
                </p>
                <p className="text-[14.5px] text-slate-600 leading-relaxed">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section
        id="features"
        className="scroll-mt-16 py-16 md:py-20 bg-slate-50"
      >
        <div className="max-w-[1180px] mx-auto px-5 md:px-7">
          <h2
            className="text-[clamp(26px,3.2vw,34px)] font-semibold text-center mb-12"
            style={{ fontFamily: "var(--font-serif)", color: NAVY }}
          >
            What you&apos;ll be able to do
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="bg-white border border-slate-200 rounded-xl p-6"
                >
                  <div className="h-11 w-11 rounded-lg flex items-center justify-center mb-4 bg-[#0057B7]/10">
                    <Icon className="h-5 w-5" style={{ color: BLUE }} />
                  </div>
                  <p
                    className="font-bold text-[15.5px] mb-2"
                    style={{ color: NAVY }}
                  >
                    {f.title}
                  </p>
                  <p className="text-[14px] text-slate-600 leading-relaxed">
                    {f.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Waitlist ── */}
      <section
        id="waitlist"
        className="scroll-mt-16 py-16 md:py-20 text-white"
        style={{ background: NAVY }}
      >
        <div className="max-w-[1180px] mx-auto px-5 md:px-7 grid lg:grid-cols-2 gap-10 items-center">
          <div className="text-center lg:text-left">
            <h2
              className="text-[clamp(28px,3.4vw,38px)] font-semibold mb-4"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Join the waitlist
            </h2>
            <p className="text-[16.5px] text-white/80 leading-relaxed max-w-[460px] mx-auto lg:mx-0">
              We&apos;re still building DEBS. Leave your details and we&apos;ll
              contact you when it opens.
            </p>
          </div>
          <div className="w-full max-w-[460px] mx-auto lg:mx-0 lg:justify-self-end">
            <WaitlistForm />
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-10 text-white/70" style={{ background: NAVY_DEEP }}>
        <div className="max-w-[1180px] mx-auto px-5 md:px-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px]">
          <div className="flex items-center gap-2.5">
            <DebsMark size={24} />
            <span className="font-bold text-white">Debs Insurance</span>
            <span className="hidden sm:inline">· Lusaka, Zambia</span>
          </div>
          <p>
            © {new Date().getFullYear()} Debs Insurance. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
