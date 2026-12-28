"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Heart, Mail, Lock, UserRound, ArrowRight, Sparkles, Info } from "lucide-react";
import { useEchoSoul } from "@/components/providers/EchoSoulProvider";
import { cn } from "@/lib/utils";

function AuthFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const initialTab = params.get("tab") === "login" ? "login" : params.get("tab") === "reset" ? "reset" : "signup";

  const { backendMode, signIn, signUp, requestPasswordReset, enterDemoSanctuary } = useEchoSoul();
  const [tab, setTab] = useState<"login" | "signup" | "reset">(initialTab);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);
    setSubmitting(true);
    try {
      if (tab === "signup") {
        const res = await signUp(email, password, name);
        if (!res.ok) {
          setError(res.error ?? "Unable to create account.");
          return;
        }
        router.push("/onboarding");
      } else if (tab === "login") {
        const res = await signIn(email, password);
        if (!res.ok) {
          setError(res.error ?? "Unable to sign in.");
          return;
        }
        router.push("/home");
      } else {
        const res = await requestPasswordReset(email);
        if (res.ok) setInfoMsg(res.message);
        else setError(res.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-[36px] border border-white/90 bg-[#FFFCF7]/92 shadow-[0_24px_60px_-18px_rgba(185,167,245,0.38)] backdrop-blur-xl lg:grid-cols-12">
        {/* Left pastel visual panel */}
        <div className="relative hidden flex-col justify-between bg-gradient-to-br from-[#FDEEF2] via-[#F2EEFD] to-[#FFF0EA] p-8 lg:col-span-5 lg:flex">
          <Link href="/" className="flex items-center gap-2">
            <img
              src="/images/lumi-avatar.jpg"
              alt="Lumi"
              className="h-10 w-10 rounded-2xl object-cover ring-2 ring-white"
            />
            <span className="flex items-center gap-1 font-display text-xl font-extrabold text-[#3A2E39]">
              EchoSoul <Heart className="h-4 w-4 fill-[#FF7F87] text-[#FF7F87]" />
            </span>
          </Link>

          <div className="my-6">
            <img
              src="/images/echosoul-hero.jpg"
              alt="Pastel sanctuary"
              className="w-full rounded-[24px] object-cover shadow-md ring-2 ring-white/80"
            />
            <h2 className="mt-5 font-display text-2xl font-extrabold leading-snug text-[#3A2E39]">
              A little space where every feeling finds a voice.
            </h2>
            <p className="mt-2 text-sm text-[#6C5B6E]">
              Journal privately, check in with your heart, and talk gently with Lumi whenever you need support.
            </p>
          </div>

          <div className="rounded-2xl bg-white/75 px-3.5 py-2.5 text-xs font-medium text-[#6C5B6E]">
            {backendMode === "supabase" ? (
              <span className="text-[#22684B]">● Connected to Supabase Auth &amp; Database</span>
            ) : (
              <span>
                <strong className="text-[#7B5B00]">Local Sanctuary Mode:</strong> Accounts are saved privately in this browser with hashed passwords. Add Supabase keys in <code>.env.local</code> for cloud sync.
              </span>
            )}
          </div>
        </div>

        {/* Right form panel */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Link href="/" className="flex items-center gap-2">
              <img
                src="/images/lumi-avatar.jpg"
                alt="Lumi"
                className="h-9 w-9 rounded-xl object-cover"
              />
              <span className="font-display text-lg font-extrabold text-[#3A2E39]">
                EchoSoul ♡
              </span>
            </Link>
          </div>

          <div className="inline-flex rounded-full bg-[#F5F0FA] p-1">
            {(["signup", "login", "reset"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTab(t);
                  setError(null);
                  setInfoMsg(null);
                }}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-bold transition",
                  tab === t
                    ? "bg-white text-[#3A2E39] shadow-xs"
                    : "text-[#6C5B6E] hover:text-[#3A2E39]"
                )}
              >
                {t === "signup" ? "Create Account" : t === "login" ? "Sign In" : "Recovery"}
              </button>
            ))}
          </div>

          <h1 className="mt-5 font-display text-2xl font-extrabold text-[#3A2E39] sm:text-3xl">
            {tab === "signup"
              ? "Welcome home, beautiful soul 💗"
              : tab === "login"
                ? "Good to see you again 🌸"
                : "Password recovery"}
          </h1>
          <p className="mt-1.5 text-sm text-[#6C5B6E]">
            {tab === "signup"
              ? "Let’s create your private emotional sanctuary."
              : tab === "login"
                ? "Your diary, moods, and Lumi are right where you left them."
                : "Enter your email and we’ll help you regain access."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {tab === "signup" && (
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#6C5B6E]">
                  What should we call you?
                </label>
                <div className="relative">
                  <UserRound className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#938196]" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your first name or nickname"
                    className="w-full rounded-2xl border border-[#E8DDF9] bg-white py-3 pr-4 pl-11 text-sm text-[#3A2E39] outline-none transition focus:border-[#B9A7F5] focus:ring-4 focus:ring-[#B9A7F5]/20"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#6C5B6E]">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#938196]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-[#E8DDF9] bg-white py-3 pr-4 pl-11 text-sm text-[#3A2E39] outline-none transition focus:border-[#B9A7F5] focus:ring-4 focus:ring-[#B9A7F5]/20"
                />
              </div>
            </div>

            {tab !== "reset" && (
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#6C5B6E]">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#938196]" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-2xl border border-[#E8DDF9] bg-white py-3 pr-4 pl-11 text-sm text-[#3A2E39] outline-none transition focus:border-[#B9A7F5] focus:ring-4 focus:ring-[#B9A7F5]/20"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-2xl border border-[#FFB0B5] bg-[#FFE8EA] px-4 py-3 text-xs font-semibold text-[#8F2730]">
                {error}
              </div>
            )}

            {infoMsg && (
              <div className="flex items-start gap-2 rounded-2xl border border-[#C5E7F8] bg-[#E9F6FC] px-4 py-3 text-xs font-medium text-[#225B78]">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{infoMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary-gradient flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-extrabold disabled:opacity-60"
            >
              {submitting
                ? "Please wait..."
                : tab === "signup"
                  ? "Start Your Journey"
                  : tab === "login"
                    ? "Enter EchoSoul"
                    : "Send Recovery Link"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-[11px] font-semibold text-[#938196]">
            <span className="h-px flex-1 bg-[#E8DDF9]" />
            or explore gently first
            <span className="h-px flex-1 bg-[#E8DDF9]" />
          </div>

          <button
            type="button"
            onClick={async () => {
              await enterDemoSanctuary();
              router.push("/home");
            }}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#E8DDF9] bg-[#FFF8EF] px-5 py-3 text-sm font-bold text-[#5A4485] transition hover:bg-[#F2EEFD]"
          >
            <Sparkles className="h-4 w-4 text-[#B9A7F5]" />
            Explore Demo Sanctuary (Local)
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-[#6C5B6E]">
          Loading EchoSoul...
        </div>
      }
    >
      <AuthFormInner />
    </Suspense>
  );
}
