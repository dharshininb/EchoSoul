"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Heart,
  Sparkles,
  BookHeart,
  MessageCircleHeart,
  BarChart3,
  Flower2,
  ShieldCheck,
  ArrowRight,
  CloudSun,
  Leaf,
} from "lucide-react";
import { useEchoSoul } from "@/components/providers/EchoSoulProvider";
import { BRAND, EMOTIONS } from "@/lib/constants";

const HIGHLIGHTS = [
  {
    icon: MessageCircleHeart,
    title: "Meet Lumi",
    desc: "An empathetic AI companion with 6 support modes—from Listening to Let It Out—always gentle, never judgmental.",
    bg: "from-[#F2EEFD] to-[#FDEEF2]",
    chip: "#B9A7F5",
  },
  {
    icon: BookHeart,
    title: "Emotional Diary",
    desc: "Distraction-free writing, rich formatting, mood tagging, prompts, photo memories, and Letters to Myself.",
    bg: "from-[#FDEEF2] to-[#FFF0EA]",
    chip: "#F6B6C8",
  },
  {
    icon: BarChart3,
    title: "Smart Mood Tracker",
    desc: "Interactive calendar, emotional weather metaphors, intensity trends, energy, sleep, and stress insights.",
    bg: "from-[#FFF6D6] to-[#FFF0EA]",
    chip: "#FFD66B",
  },
  {
    icon: Flower2,
    title: "Growth Garden & Safe Space",
    desc: "Every reflection quietly blooms your virtual garden. Never punished for missed days—only celebrated.",
    bg: "from-[#E8FBF4] to-[#E9F6FC]",
    chip: "#A8E6CF",
  },
];

export default function LandingPage() {
  const router = useRouter();
  const { isAuthenticated, enterDemoSanctuary } = useEchoSoul();

  const handleDemo = async () => {
    await enterDemoSanctuary();
    router.push("/home");
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Floating Pastel Ambient Orbs */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-20 -left-24 h-80 w-80 rounded-full bg-[#FFB49A]/30 blur-3xl animate-float-slow" />
        <div className="absolute top-28 -right-24 h-96 w-96 rounded-full bg-[#B9A7F5]/30 blur-3xl animate-float-gentle" />
        <div className="absolute bottom-10 left-1/4 h-72 w-72 rounded-full bg-[#A8E6CF]/30 blur-3xl animate-float-slow" />
        <div className="absolute right-1/4 bottom-24 h-64 w-64 rounded-full bg-[#F6B6C8]/30 blur-3xl" />
      </div>

      {/* Header */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <img
            src="/images/lumi-avatar.jpg"
            alt="EchoSoul logo"
            className="h-10 w-10 rounded-2xl object-cover shadow-md ring-2 ring-white"
          />
          <span className="flex items-center gap-1.5 font-display text-2xl font-extrabold text-[#3A2E39]">
            EchoSoul <span className="text-[#FF7F87]">♡</span>
          </span>
        </Link>

        <div className="flex items-center gap-2.5">
          {isAuthenticated ? (
            <Link
              href="/home"
              className="btn-primary-gradient flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold"
            >
              Open My Sanctuary <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/auth?tab=login"
                className="rounded-full px-4 py-2 text-sm font-bold text-[#6C5B6E] transition hover:bg-white/70 hover:text-[#3A2E39]"
              >
                Sign In
              </Link>
              <Link
                href="/auth?tab=signup"
                className="btn-primary-gradient rounded-full px-5 py-2.5 text-sm font-bold"
              >
                Start Free
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-6 pb-20 sm:px-8 lg:grid-cols-12 lg:pt-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-6"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/80 px-4 py-1.5 text-xs font-bold text-[#6C5B6E] shadow-sm backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#B9A7F5]" />
            {BRAND.supportingTagline}
          </div>

          <h1 className="font-display text-4xl leading-[1.12] font-extrabold tracking-tight text-[#3A2E39] sm:text-5xl lg:text-[56px]">
            Your feelings deserve a{" "}
            <span className="text-gradient-soul">place to belong.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#6C5B6E] sm:text-lg">
            An emotional companion that listens, understands, and helps you discover yourself, one feeling at a time. Meet <strong className="text-[#3A2E39]">Lumi</strong>, keep a comforting diary, and watch your inner garden bloom.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href={isAuthenticated ? "/home" : "/auth?tab=signup"}
              className="btn-primary-gradient flex items-center gap-2 rounded-full px-7 py-4 text-sm font-extrabold sm:text-base"
            >
              Start Your Journey
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              onClick={async () => {
                if (!isAuthenticated) {
                  await enterDemoSanctuary();
                }
                router.push("/lumi");
              }}
              className="flex items-center gap-2.5 rounded-full border border-white bg-[#FFFCF7]/92 px-6 py-3.5 text-sm font-extrabold text-[#5A4485] shadow-[0_10px_26px_-10px_rgba(185,167,245,0.45)] transition hover:-translate-y-0.5 hover:bg-white sm:text-base"
            >
              <img
                src="/images/lumi-avatar.jpg"
                alt="Lumi"
                className="h-6 w-6 rounded-full object-cover"
              />
              Meet Lumi
            </button>
          </div>

          {!isAuthenticated && (
            <button
              onClick={handleDemo}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#8E74E6] transition hover:text-[#6E53CC]"
            >
              <CloudSun className="h-4 w-4" />
              Or explore instantly in Local Demo Sanctuary (no account required)
            </button>
          )}

          {/* Soft Emotion Ribbon */}
          <div className="mt-9 flex flex-wrap gap-2">
            {EMOTIONS.slice(0, 7).map((emo) => (
              <span
                key={emo.id}
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold shadow-xs"
                style={{
                  backgroundColor: emo.bg,
                  borderColor: emo.border,
                  color: emo.text,
                }}
              >
                <span>{emo.emoji}</span>
                {emo.label}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Hero Illustration Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="relative lg:col-span-6"
        >
          <div className="pastel-card relative overflow-hidden rounded-[36px] p-3 sm:p-4">
            <img
              src="/images/echosoul-hero.jpg"
              alt="EchoSoul pastel sanctuary garden with open journal, tea cup, and rainbow"
              className="aspect-[4/3] w-full rounded-[28px] object-cover"
            />
          </div>

          {/* Floating Lumi preview pill */}
          <div className="pastel-card animate-float-gentle absolute -bottom-5 left-4 flex max-w-[265px] items-center gap-3 rounded-3xl p-3.5 sm:-left-6">
            <img
              src="/images/lumi-avatar.jpg"
              alt="Lumi"
              className="h-12 w-12 shrink-0 rounded-2xl object-cover ring-2 ring-white"
            />
            <div>
              <p className="text-[11px] font-extrabold text-[#8E74E6]">Lumi · Listening Mode</p>
              <p className="text-xs leading-snug font-medium text-[#3A2E39]">
                “Whatever today feels like, there’s room for it here.”
              </p>
            </div>
          </div>

          {/* Floating Weather pill */}
          <div className="pastel-card absolute -top-4 right-4 hidden items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-[#3A2E39] sm:flex">
            <span>🌈</span>
            Rainbow Weather · Safe &amp; Private
          </div>
        </motion.div>
      </section>

      {/* Feature Highlights */}
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDEEF2] px-4 py-1.5 text-xs font-bold text-[#8B3651]">
            <Heart className="h-3.5 w-3.5 fill-[#FF7F87] text-[#FF7F87]" />
            Built for gentle reflection
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold text-[#3A2E39] sm:text-4xl">
            Everything inside your little corner of the world
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#6C5B6E] sm:text-base">
            EchoSoul doesn&apos;t promise happiness every single day. It gives you a soft, honest sanctuary to make room for every feeling.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`pastel-card-hover rounded-[28px] border border-white/90 bg-gradient-to-br ${item.bg} p-6 shadow-[0_12px_30px_-10px_rgba(185,167,245,0.25)]`}
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm"
                  style={{ color: "#3A2E39" }}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-extrabold text-[#3A2E39]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6C5B6E]">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Lumi Conversation Preview + Privacy Promise */}
      <section className="mx-auto grid max-w-6xl gap-6 px-5 py-12 sm:px-8 lg:grid-cols-12">
        <div className="pastel-card rounded-[32px] p-6 sm:p-8 lg:col-span-7">
          <div className="flex items-center gap-3">
            <img
              src="/images/lumi-avatar.jpg"
              alt="Lumi"
              className="h-12 w-12 rounded-2xl object-cover ring-2 ring-white"
            />
            <div>
              <p className="font-display text-lg font-extrabold text-[#3A2E39]">
                A glimpse into talking with Lumi
              </p>
              <p className="text-xs font-medium text-[#938196]">
                Warm, transparent AI companion · Never claims to be a therapist
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3.5 text-sm">
            <div className="ml-auto max-w-[82%] rounded-3xl rounded-br-lg bg-gradient-to-r from-[#FFE3DA] to-[#FDEEF2] px-4 py-3 text-[#3A2E39] shadow-xs">
              I feel like nobody understands me today.
            </div>
            <div className="mr-auto max-w-[88%] rounded-3xl rounded-bl-lg border border-[#E8DDF9] bg-white px-4 py-3 leading-relaxed text-[#3A2E39] shadow-xs">
              That sounds really lonely. Sometimes it hurts even more when it feels like nobody sees what you&apos;re going through. I&apos;m here to listen. Would you like to tell me what happened?
            </div>
            <div className="ml-auto max-w-[75%] rounded-3xl rounded-br-lg bg-gradient-to-r from-[#FFE3DA] to-[#FDEEF2] px-4 py-3 text-[#3A2E39] shadow-xs">
              I don&apos;t even know why I&apos;m sad.
            </div>
            <div className="mr-auto max-w-[88%] rounded-3xl rounded-bl-lg border border-[#E8DDF9] bg-white px-4 py-3 leading-relaxed text-[#3A2E39] shadow-xs">
              That&apos;s okay. You don&apos;t need to have a reason for every feeling. Sometimes we just need space to understand what&apos;s happening inside. How has today been for you?
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[32px] border border-white/90 bg-gradient-to-br from-[#E8FBF4] via-[#FFFCF7] to-[#F2EEFD] p-6 shadow-[0_14px_34px_-12px_rgba(168,230,207,0.45)] sm:p-8 lg:col-span-5">
          <div>
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm">
              <ShieldCheck className="h-6 w-6 text-[#2E8568]" />
            </span>
            <h3 className="mt-5 font-display text-2xl font-extrabold text-[#3A2E39]">
              Your heart stays private.
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#6C5B6E]">
              <li className="flex items-start gap-2.5">
                <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-[#49A584]" />
                Row-level security policies ensure only you can access your records.
              </li>
              <li className="flex items-start gap-2.5">
                <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-[#49A584]" />
                Opt-in AI journal analysis—you control memory and consent at any time.
              </li>
              <li className="flex items-start gap-2.5">
                <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-[#49A584]" />
                Export your entire story or delete conversations and accounts anytime.
              </li>
              <li className="flex items-start gap-2.5">
                <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-[#49A584]" />
                Compassionate safety guardrails with real crisis support resources.
              </li>
            </ul>
          </div>

          <Link
            href={isAuthenticated ? "/home" : "/auth?tab=signup"}
            className="btn-primary-gradient mt-8 inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-extrabold"
          >
            Create Your Safe Space <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-5 py-10 text-center text-xs font-medium text-[#938196]">
        <p className="font-display text-sm font-bold text-[#6C5B6E]">
          EchoSoul ♡ — {BRAND.tagline}
        </p>
        <p className="mt-1">
          Lumi is an AI emotional companion, not a therapist or medical service. If you are in crisis, please reach out to local emergency or crisis services.
        </p>
      </footer>
    </div>
  );
}
