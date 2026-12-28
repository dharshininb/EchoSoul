"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Sparkles, ShieldCheck, BookHeart, Heart, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useEchoSoul } from "@/components/providers/EchoSoulProvider";
import { EMOTION_MAP } from "@/lib/constants";
import { EmotionId } from "@/types";
import { extractKeywords } from "@/lib/utils";

export default function InsightsPage() {
  const {
    profile,
    preferences,
    updatePreferences,
    moodCheckins,
    journalEntries,
    selfCareActivities,
    notify,
  } = useEchoSoul();

  const [aiReflection, setAiReflection] = useState<string | null>(null);
  const [aiIsDemo, setAiIsDemo] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);

  const stats = useMemo(() => {
    const counts = new Map<EmotionId, number>();
    for (const m of moodCheckins) {
      for (const e of m.emotions) counts.set(e, (counts.get(e) ?? 0) + 1);
    }
    for (const j of journalEntries) {
      for (const e of j.emotions) counts.set(e, (counts.get(e) ?? 0) + 1);
    }
    const sorted = Array.from(counts.entries())
      .map(([id, count]) => ({ id, count, meta: EMOTION_MAP[id] }))
      .sort((a, b) => b.count - a.count);

    const avgIntensity =
      moodCheckins.length > 0
        ? moodCheckins.reduce((s, m) => s + m.intensity, 0) / moodCheckins.length
        : 0;

    const allTexts = [
      ...moodCheckins.map((m) => `${m.reason} ${m.notes}`),
      ...journalEntries.map((j) => `${j.title} ${j.content_text}`),
    ];
    const topics = extractKeywords(allTexts);

    const positiveMoments = moodCheckins.filter(
      (m) => m.emotions.some((e) => ["happy", "loved", "grateful", "peaceful", "hopeful", "excited"].includes(e)) && m.reason
    );
    const stressors = moodCheckins.filter(
      (m) => (m.stress_level >= 6 || m.emotions.some((e) => ["overwhelmed", "anxious", "exhausted", "angry"].includes(e))) && m.reason
    );

    return { sorted, avgIntensity, topics, positiveMoments, stressors };
  }, [moodCheckins, journalEntries]);

  const generateReflection = async () => {
    if (!preferences?.ai_journal_analysis_consent) {
      notify("Enable AI analysis consent first to generate a reflection.", "info");
      return;
    }
    setLoadingAI(true);
    try {
      const res = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consentGranted: true,
          userName: profile?.display_name,
          topEmotions: stats.sorted.slice(0, 5).map((s) => s.meta.label),
          avgIntensity: stats.avgIntensity,
          journalCount: journalEntries.filter((j) => !j.is_draft).length,
          checkinCount: moodCheckins.length,
          recentTopics: stats.topics.map((t) => t.word),
          recentSnippets: journalEntries
            .filter((j) => !j.is_draft && j.content_text)
            .slice(0, 4)
            .map((j) => j.content_text.slice(0, 260)),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error ?? "Unable to generate reflection.", "error");
        return;
      }
      setAiReflection(data.reflection);
      setAiIsDemo(Boolean(data.isDemo));
    } catch {
      notify("Unable to reach reflection service right now.", "error");
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#3A2E39]">
            Emotional Insights ✨
          </h1>
          <p className="mt-1 text-sm text-[#6C5B6E]">
            Gentle reflections on your emotional patterns—never medical diagnoses or assumed causes.
          </p>
        </div>

        {/* Opt-in AI Reflection Card */}
        <section className="rounded-[32px] border border-white/90 bg-gradient-to-br from-[#F2EEFD] via-[#FDEEF2] to-[#FFF6D6] p-6 shadow-[0_16px_38px_-14px_rgba(185,167,245,0.38)] sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <img
                src="/images/lumi-avatar.jpg"
                alt="Lumi"
                className="h-14 w-14 shrink-0 rounded-2xl object-cover ring-2 ring-white"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl font-extrabold text-[#3A2E39]">
                    Weekly Reflection Report
                  </h2>
                  {aiReflection && (
                    <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-[10px] font-bold text-[#6E53CC]">
                      {aiIsDemo ? "Demo Summary" : "AI Reflection"}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#6C5B6E]">
                  Generated only with your explicit opt-in consent.
                </p>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 rounded-full bg-white/85 px-4 py-2 text-xs font-bold text-[#3A2E39] shadow-xs">
              <ShieldCheck className="h-4 w-4 text-[#2E8568]" />
              <span>AI analysis consent</span>
              <input
                type="checkbox"
                checked={preferences?.ai_journal_analysis_consent ?? false}
                onChange={(e) =>
                  updatePreferences({ ai_journal_analysis_consent: e.target.checked })
                }
                className="h-4 w-4 accent-[#2E8568]"
              />
            </label>
          </div>

          {aiReflection ? (
            <div className="mt-5 rounded-3xl border border-white bg-white/90 p-5 text-sm leading-relaxed whitespace-pre-wrap text-[#3A2E39]">
              {aiReflection}
            </div>
          ) : (
            <div className="mt-5 rounded-3xl border border-white/80 bg-white/65 p-5 text-sm text-[#6C5B6E]">
              {moodCheckins.length === 0 && journalEntries.length === 0
                ? "Record a mood check-in or diary entry first, then generate your gentle reflection summary."
                : preferences?.ai_journal_analysis_consent
                  ? "Ready whenever you are! Tap below to create a warm, non-diagnostic reflection based on your recent check-ins and diary."
                  : "AI analysis is turned off to protect your privacy. Toggle consent on above anytime if you'd like Lumi to summarize patterns gently."}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              onClick={generateReflection}
              disabled={loadingAI || !(preferences?.ai_journal_analysis_consent)}
              className="btn-primary-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold disabled:opacity-45"
            >
              <Sparkles className="h-4 w-4" />
              {loadingAI ? "Reflecting gently..." : "Generate Weekly Reflection"}
            </button>
            <Link
              href="/lumi?mode=reflection"
              className="inline-flex items-center gap-1 rounded-full bg-white/85 px-4 py-2.5 text-xs font-bold text-[#5A4485] hover:bg-white"
            >
              Explore with Lumi <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* Core Insights Grid */}
        <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {/* Most Frequent Emotions */}
          <div className="pastel-card rounded-[28px] p-6">
            <h3 className="font-display text-lg font-extrabold text-[#3A2E39]">
              Frequent Emotions
            </h3>
            {stats.sorted.length === 0 ? (
              <p className="mt-4 text-xs text-[#938196]">No emotions recorded yet.</p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {stats.sorted.slice(0, 6).map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <span className="text-lg">{item.meta.emoji}</span>
                    <div className="flex-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-[#3A2E39]">{item.meta.label}</span>
                        <span className="text-[#938196]">{item.count}×</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#F2EBF8]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            backgroundColor: item.meta.color,
                            width: `${Math.min(100, (item.count / stats.sorted[0].count) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Journaling Habits */}
          <div className="pastel-card rounded-[28px] p-6">
            <h3 className="font-display text-lg font-extrabold text-[#3A2E39]">
              Reflection Habits
            </h3>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-2xl bg-[#FDEEF2]/70 p-3.5">
                <span className="flex items-center gap-2 text-xs font-bold text-[#8B3651]">
                  <BookHeart className="h-4 w-4" /> Diary entries
                </span>
                <span className="font-display text-xl font-extrabold text-[#3A2E39]">
                  {journalEntries.filter((j) => !j.is_draft).length}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-[#FFF6D6]/75 p-3.5">
                <span className="flex items-center gap-2 text-xs font-bold text-[#7B5400]">
                  <Heart className="h-4 w-4" /> Mood check-ins
                </span>
                <span className="font-display text-xl font-extrabold text-[#3A2E39]">
                  {moodCheckins.length}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-[#E8FBF4]/85 p-3.5">
                <span className="text-xs font-bold text-[#22684B]">🌿 Self-care pauses</span>
                <span className="font-display text-xl font-extrabold text-[#3A2E39]">
                  {selfCareActivities.length}
                </span>
              </div>
            </div>
          </div>

          {/* Frequent Topics */}
          <div className="pastel-card rounded-[28px] p-6">
            <h3 className="font-display text-lg font-extrabold text-[#3A2E39]">
              Recurring Words &amp; Topics
            </h3>
            {stats.topics.length === 0 ? (
              <p className="mt-4 text-xs text-[#938196]">
                Write a few journal entries or mood notes to spot themes that visit often.
              </p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {stats.topics.map((t) => (
                  <span
                    key={t.word}
                    className="rounded-full bg-gradient-to-r from-[#F2EEFD] to-[#E9F6FC] px-3.5 py-1.5 text-xs font-bold text-[#4B3A8C]"
                  >
                    {t.word} <span className="opacity-60">({t.count})</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Positive Moments & Common Stressors */}
        <section className="grid gap-5 md:grid-cols-2">
          <div className="rounded-[28px] border border-white/90 bg-gradient-to-br from-[#FFF6D6]/85 to-[#E8FBF4]/75 p-6 shadow-sm">
            <h3 className="font-display text-lg font-extrabold text-[#3A2E39]">
              Bright Moments You Saved 🌻
            </h3>
            {stats.positiveMoments.length === 0 ? (
              <p className="mt-3 text-xs text-[#6C5B6E]">
                When you record happy, grateful, or peaceful check-ins with notes, they&apos;ll gather here to remind you of soft sparks.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {stats.positiveMoments.slice(0, 4).map((m) => (
                  <li key={m.id} className="rounded-2xl bg-white/80 px-4 py-3 text-xs text-[#3A2E39]">
                    <span className="font-bold">{m.recorded_date}:</span> {m.reason}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-[28px] border border-white/90 bg-gradient-to-br from-[#F2EEFD]/85 to-[#FDEEF2]/80 p-6 shadow-sm">
            <h3 className="font-display text-lg font-extrabold text-[#3A2E39]">
              Recurring Stressors to Notice Gently ☁️
            </h3>
            {stats.stressors.length === 0 ? (
              <p className="mt-3 text-xs text-[#6C5B6E]">
                Higher-stress check-ins with context appear here so you can notice patterns with kindness, not blame.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {stats.stressors.slice(0, 4).map((m) => (
                  <li key={m.id} className="rounded-2xl bg-white/80 px-4 py-3 text-xs text-[#3A2E39]">
                    <span className="font-bold">{m.recorded_date}:</span> {m.reason}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <p className="text-center text-xs font-medium text-[#938196]">
          EchoSoul reflections support gentle self-awareness only and never constitute medical advice or diagnosis.
        </p>
      </div>
    </AppShell>
  );
}
