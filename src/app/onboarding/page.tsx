"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Heart, ShieldCheck, Sparkles } from "lucide-react";
import { useEchoSoul } from "@/components/providers/EchoSoulProvider";
import { ONBOARDING_REASONS, LUMI_STYLES } from "@/lib/constants";
import { LumiStyle } from "@/types";
import { cn } from "@/lib/utils";

export default function OnboardingPage() {
  const router = useRouter();
  const { profile, completeOnboarding } = useEchoSoul();

  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState(profile?.display_name || "");

  useEffect(() => {
    if (profile?.display_name && !displayName) {
      setDisplayName(profile.display_name);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.display_name]);
  const [reasons, setReasons] = useState<string[]>([]);
  const [lumiStyle, setLumiStyle] = useState<LumiStyle>("soft");
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [aiJournalConsent, setAiJournalConsent] = useState(false);
  const [saving, setSaving] = useState(false);

  const totalSteps = 5;

  const toggleReason = (id: string) => {
    setReasons((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  };

  const finish = async () => {
    setSaving(true);
    try {
      await completeOnboarding({
        displayName: displayName || profile?.display_name || "Beautiful Soul",
        reasons,
        lumiStyle,
        remindersEnabled,
        aiJournalConsent,
      });
      router.push("/home");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="pastel-card w-full max-w-2xl rounded-[36px] p-6 sm:p-10">
        {/* Top Progress Dots */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="/images/lumi-avatar.jpg"
              alt="Lumi"
              className="h-9 w-9 rounded-xl object-cover ring-2 ring-white"
            />
            <span className="font-display text-lg font-extrabold text-[#3A2E39]">
              EchoSoul ♡
            </span>
          </div>
          <div className="flex items-center gap-2">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-2 rounded-full transition-all",
                  i === step ? "w-7 bg-[#FF7F87]" : i < step ? "w-2 bg-[#B9A7F5]" : "w-2 bg-[#E8DDF9]"
                )}
              />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.24 }}
          >
            {step === 0 && (
              <div>
                <p className="text-xs font-extrabold tracking-wide text-[#8E74E6] uppercase">
                  Step 1 of 5
                </p>
                <h1 className="mt-2 font-display text-3xl font-extrabold text-[#3A2E39]">
                  What should we call you?
                </h1>
                <p className="mt-2 text-sm text-[#6C5B6E]">
                  A first name, a gentle nickname, or whatever feels like home.
                </p>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Maya, Sam, Sunshine..."
                  className="mt-6 w-full rounded-2xl border border-[#E8DDF9] bg-white px-5 py-4 text-base font-semibold text-[#3A2E39] outline-none focus:border-[#B9A7F5] focus:ring-4 focus:ring-[#B9A7F5]/20"
                />
              </div>
            )}

            {step === 1 && (
              <div>
                <p className="text-xs font-extrabold tracking-wide text-[#8E74E6] uppercase">
                  Optional · Step 2 of 5
                </p>
                <h1 className="mt-2 font-display text-3xl font-extrabold text-[#3A2E39]">
                  What brought you to EchoSoul?
                </h1>
                <p className="mt-2 text-sm text-[#6C5B6E]">
                  Choose as many as resonate—or skip this anytime.
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {ONBOARDING_REASONS.map((r) => {
                    const selected = reasons.includes(r.id);
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => toggleReason(r.id)}
                        className={cn(
                          "flex items-center gap-3 rounded-2xl border p-4 text-left text-sm font-bold transition",
                          selected
                            ? "border-[#B9A7F5] bg-[#F2EEFD] text-[#3A2E39] shadow-sm"
                            : "border-[#E8DDF9] bg-white/85 text-[#6C5B6E] hover:bg-white"
                        )}
                      >
                        <span className="text-xl">{r.emoji}</span>
                        <span className="flex-1">{r.label}</span>
                        {selected && <Check className="h-4 w-4 text-[#7C5FD6]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <p className="text-xs font-extrabold tracking-wide text-[#8E74E6] uppercase">
                  Step 3 of 5
                </p>
                <h1 className="mt-2 font-display text-3xl font-extrabold text-[#3A2E39]">
                  How would you like Lumi to communicate?
                </h1>
                <p className="mt-2 text-sm text-[#6C5B6E]">
                  You can always change Lumi&apos;s voice in your profile later.
                </p>
                <div className="mt-6 space-y-3">
                  {LUMI_STYLES.map((st) => {
                    const active = lumiStyle === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setLumiStyle(st.id)}
                        className={cn(
                          "flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition",
                          active
                            ? "border-[#FF7F87] bg-gradient-to-r from-[#FFF0EA] to-[#FDEEF2] shadow-sm"
                            : "border-[#E8DDF9] bg-white/85 hover:bg-white"
                        )}
                      >
                        <span className="text-2xl">{st.emoji}</span>
                        <div className="flex-1">
                          <p className="text-sm font-extrabold text-[#3A2E39]">{st.label}</p>
                          <p className="text-xs text-[#6C5B6E]">{st.description}</p>
                        </div>
                        {active && (
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FF7F87] text-white">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <p className="text-xs font-extrabold tracking-wide text-[#8E74E6] uppercase">
                  Optional · Step 4 of 5
                </p>
                <h1 className="mt-2 font-display text-3xl font-extrabold text-[#3A2E39]">
                  Your privacy &amp; gentle reminders
                </h1>
                <p className="mt-2 text-sm text-[#6C5B6E]">
                  You are always in complete control of notifications and AI analysis.
                </p>

                <div className="mt-6 space-y-4">
                  <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#E8DDF9] bg-white p-5">
                    <div>
                      <p className="text-sm font-extrabold text-[#3A2E39]">
                        Daily emotional reminders 🌼
                      </p>
                      <p className="mt-1 text-xs text-[#6C5B6E]">
                        Gentle check-in nudges for moods, journaling, and self-care. Never guilt-tripping.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={remindersEnabled}
                      onChange={(e) => setRemindersEnabled(e.target.checked)}
                      className="mt-1 h-5 w-5 accent-[#B9A7F5]"
                    />
                  </label>

                  <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#E8DDF9] bg-white p-5">
                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-extrabold text-[#3A2E39]">
                        <ShieldCheck className="h-4 w-4 text-[#2E8568]" />
                        Allow AI to analyze journal entries
                      </p>
                      <p className="mt-1 text-xs text-[#6C5B6E]">
                        Opt-in only. Used solely to create gentle personal reflections in Emotional Insights—never to train external AI models or diagnose.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={aiJournalConsent}
                      onChange={(e) => setAiJournalConsent(e.target.checked)}
                      className="mt-1 h-5 w-5 accent-[#2E8568]"
                    />
                  </label>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="text-center">
                <div className="relative mx-auto w-fit">
                  <img
                    src="/images/lumi-avatar.jpg"
                    alt="Lumi welcomes you"
                    className="h-32 w-32 rounded-full object-cover shadow-xl ring-4 ring-white animate-float-gentle"
                  />
                  <span className="absolute -right-1 -bottom-1 flex h-10 w-10 items-center justify-center rounded-full bg-[#FFD66B] text-xl shadow-md">
                    💗
                  </span>
                </div>
                <h1 className="mt-6 font-display text-3xl font-extrabold text-[#3A2E39]">
                  Hi {displayName.trim() || "beautiful soul"}, I&apos;m Lumi!
                </h1>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#6C5B6E]">
                  I&apos;m your AI emotional companion inside EchoSoul. I&apos;m not a human or a therapist—just a warm, patient space to listen, reflect, and help you honor every feeling.
                </p>
                <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full bg-[#E8FBF4] px-4 py-2 text-xs font-bold text-[#22684B]">
                  <Sparkles className="h-4 w-4" />
                  Your first Sunlit Daisy is already planted in your Growth Garden!
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Controls */}
        <div className="mt-8 flex items-center justify-between gap-3">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold text-[#6C5B6E] transition hover:bg-white"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2.5">
            {step > 0 && step < 4 && (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="rounded-full px-4 py-2.5 text-sm font-bold text-[#938196] transition hover:text-[#3A2E39]"
              >
                Skip
              </button>
            )}
            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="btn-primary-gradient flex items-center gap-1.5 rounded-full px-6 py-3 text-sm font-extrabold"
              >
                Continue <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={finish}
                className="btn-primary-gradient flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-extrabold disabled:opacity-60"
              >
                <Heart className="h-4 w-4 fill-white" />
                Enter My Safe Space
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
