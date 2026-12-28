"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { format, subDays } from "date-fns";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import {
  Heart,
  BookHeart,
  MessageCircleHeart,
  Sparkles,
  ArrowRight,
  Flower2,
  Award,
  Bell,
  CloudSun,
  Check,
  PenLine,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useEchoSoul } from "@/components/providers/EchoSoulProvider";
import {
  EMOTIONS,
  EMOTION_MAP,
  WEATHER_META,
  deriveWeatherMetaphor,
} from "@/lib/constants";
import { EmotionId } from "@/types";
import { cn, formatFriendlyDate } from "@/lib/utils";

export default function HomePage() {
  const {
    profile,
    notifications,
    moodCheckins,
    journalEntries,
    garden,
    selfCareActivities,
    dailyAffirmation,
    toggleFavoriteAffirmation,
    saveMoodCheckin,
  } = useEchoSoul();

  const [selectedEmotions, setSelectedEmotions] = useState<EmotionId[]>([]);
  const [intensity, setIntensity] = useState(6);
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [savingMood, setSavingMood] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const toggleEmotion = (id: EmotionId) => {
    setSelectedEmotions((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const handleSaveMood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedEmotions.length === 0) return;
    setSavingMood(true);
    try {
      await saveMoodCheckin({
        emotions: selectedEmotions,
        intensity,
        reason,
        notes,
      });
      setSelectedEmotions([]);
      setReason("");
      setNotes("");
      setIntensity(6);
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 3000);
    } finally {
      setSavingMood(false);
    }
  };

  const latestMood = moodCheckins[0] ?? null;
  const activeWeather = latestMood
    ? WEATHER_META[latestMood.weather_metaphor]
    : WEATHER_META[deriveWeatherMetaphor(selectedEmotions, intensity)];

  // 7-day real mood overview data
  const weeklyData = useMemo(() => {
    return Array.from({ length: 7 }).map((_, idx) => {
      const date = subDays(new Date(), 6 - idx);
      const iso = format(date, "yyyy-MM-dd");
      const dayEntries = moodCheckins.filter((m) => m.recorded_date === iso);
      const avg =
        dayEntries.length > 0
          ? dayEntries.reduce((sum, m) => sum + m.intensity, 0) / dayEntries.length
          : null;
      return {
        label: format(date, "EEE"),
        date: iso,
        intensity: avg ? Number(avg.toFixed(1)) : 0,
        hasEntry: dayEntries.length > 0,
      };
    });
  }, [moodCheckins]);

  const recentEntries = useMemo(
    () => journalEntries.filter((j) => !j.is_draft).slice(0, 3),
    [journalEntries]
  );

  const achievements = useMemo(() => {
    const list: { emoji: string; title: string; unlocked: boolean }[] = [
      { emoji: "🌼", title: "First gentle step", unlocked: true },
      { emoji: "💗", title: "First mood check-in", unlocked: moodCheckins.length >= 1 },
      { emoji: "📖", title: "Story keeper", unlocked: journalEntries.filter((j) => !j.is_draft).length >= 1 },
      { emoji: "🌿", title: "Self-care pause", unlocked: selfCareActivities.length >= 1 },
      { emoji: "🌈", title: "Five reflections", unlocked: moodCheckins.length + journalEntries.length >= 5 },
    ];
    return list;
  }, [moodCheckins.length, journalEntries, selfCareActivities.length]);

  const todayFormatted = format(new Date(), "EEEE, MMMM d");

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Top Greeting Header */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-[32px] border border-white/90 bg-gradient-to-r from-[#FFF0EA]/92 via-[#FDEEF2]/92 to-[#F2EEFD]/92 p-6 shadow-[0_14px_34px_-12px_rgba(185,167,245,0.28)] sm:p-7">
          <div className="flex items-center gap-4">
            <Link
              href="/profile"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-white text-3xl shadow-md ring-4 ring-white/70 transition hover:scale-105"
            >
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.display_name}
                  className="h-full w-full rounded-3xl object-cover"
                />
              ) : (
                profile?.avatar_emoji || "🌸"
              )}
            </Link>
            <div>
              <p className="text-xs font-bold tracking-wide text-[#8E74E6] uppercase">
                {todayFormatted}
              </p>
              <h1 className="mt-0.5 font-display text-2xl font-extrabold text-[#3A2E39] sm:text-3xl">
                Hey, beautiful soul! 💗
              </h1>
              <p className="mt-1 text-sm text-[#6C5B6E]">
                Welcome back, <span className="font-bold text-[#3A2E39]">{profile?.display_name}</span>. Whatever today feels like, there&apos;s room for it here.
              </p>
            </div>
          </div>

          {/* Emotional Weather Pill */}
          <Link
            href="/mood"
            className={`flex items-center gap-3 rounded-3xl border border-white bg-gradient-to-r ${activeWeather.gradient} px-4 py-3 shadow-sm transition hover:-translate-y-0.5`}
          >
            <span className="text-3xl">{activeWeather.emoji}</span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide opacity-75" style={{ color: activeWeather.text }}>
                Emotional Weather
              </p>
              <p className="font-display text-sm font-extrabold" style={{ color: activeWeather.text }}>
                {activeWeather.label}
              </p>
            </div>
          </Link>
        </section>

        {/* Hero Pair: Lumi Companion + Diary Shortcut */}
        <section className="grid gap-5 md:grid-cols-12">
          <div className="relative overflow-hidden rounded-[32px] border border-white/90 bg-gradient-to-br from-[#F2EEFD] via-[#FDEEF2] to-[#FFF0EA] p-6 shadow-[0_16px_38px_-12px_rgba(185,167,245,0.36)] md:col-span-7 sm:p-7">
            <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-[#FFD66B]/25 blur-2xl" />
            <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <img
                src="/images/lumi-avatar.jpg"
                alt="Lumi AI Companion"
                className="h-24 w-24 shrink-0 rounded-[28px] object-cover shadow-lg ring-4 ring-white animate-float-gentle sm:h-28 sm:w-28"
              />
              <div className="flex-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-[11px] font-bold text-[#6E53CC] shadow-xs">
                  <Sparkles className="h-3.5 w-3.5" />
                  Lumi · Always here to listen
                </span>
                <h2 className="mt-2.5 font-display text-2xl font-extrabold text-[#3A2E39]">
                  Need someone to listen?
                </h2>
                <p className="mt-1 text-sm text-[#6C5B6E]">
                  Your Lumi is just one conversation away. Choose Listening, Comfort, Reflection, or Let It Out mode.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <Link
                    href="/lumi"
                    className="btn-primary-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold"
                  >
                    <MessageCircleHeart className="h-4 w-4" />
                    Talk to Lumi
                  </Link>
                  <Link
                    href="/lumi?starter=I+had+a+difficult+day."
                    className="rounded-full bg-white/85 px-4 py-2.5 text-xs font-bold text-[#5A4485] shadow-xs transition hover:bg-white"
                  >
                    I had a rough day
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[32px] border border-white/90 bg-gradient-to-br from-[#FFF6D6] via-[#FFF0EA] to-[#FDEEF2] p-6 shadow-[0_14px_32px_-12px_rgba(255,180,154,0.34)] md:col-span-5 sm:p-7">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm">
                <BookHeart className="h-6 w-6 text-[#D95C6E]" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-extrabold text-[#3A2E39]">
                Your thoughts deserve to be heard.
              </h2>
              <p className="mt-1.5 text-sm text-[#6C5B6E]">
                A private, distraction-free diary with gentle prompts, photos, and Letters to Myself.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href="/diary?write=1"
                className="inline-flex items-center gap-2 rounded-full bg-[#3A2E39] px-5 py-3 text-sm font-bold text-[#FFFCF7] shadow-sm transition hover:bg-[#524250]"
              >
                <PenLine className="h-4 w-4" />
                Write in My Diary
              </Link>
              <Link
                href="/diary?tab=letters"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-3 text-xs font-bold text-[#7B5400] hover:bg-white"
              >
                Letters 💌
              </Link>
            </div>
          </div>
        </section>

        {/* MAIN FEATURE: HOW IS YOUR HEART TODAY? */}
        <section className="pastel-card rounded-[32px] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDEEF2] px-3 py-1 text-[11px] font-bold text-[#8B3651]">
                <Heart className="h-3.5 w-3.5 fill-[#FF7F87] text-[#FF7F87]" />
                Daily Mood Check-in
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#3A2E39]">
                How is your heart today?
              </h2>
              <p className="text-sm text-[#6C5B6E]">
                Select as many feelings as are visiting right now. Mixed emotions are always welcome.
              </p>
            </div>
            {latestMood && (
              <div className="rounded-2xl bg-[#FFF8EF] px-4 py-2 text-xs font-semibold text-[#6C5B6E]">
                Last check-in:{" "}
                <span className="font-bold text-[#3A2E39]">
                  {latestMood.emotions.map((e) => EMOTION_MAP[e]?.emoji).join(" ")} ({latestMood.intensity}/10)
                </span>
              </div>
            )}
          </div>

          <form onSubmit={handleSaveMood} className="mt-6 space-y-5">
            {/* Emotion pills */}
            <div className="flex flex-wrap gap-2.5">
              {EMOTIONS.map((emo) => {
                const selected = selectedEmotions.includes(emo.id);
                return (
                  <button
                    key={emo.id}
                    type="button"
                    onClick={() => toggleEmotion(emo.id)}
                    aria-pressed={selected}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-bold transition-all",
                      selected
                        ? "scale-[1.04] shadow-md ring-2 ring-[#3A2E39]/15"
                        : "hover:-translate-y-0.5 hover:shadow-xs opacity-90 hover:opacity-100"
                    )}
                    style={{
                      backgroundColor: selected ? emo.color : emo.bg,
                      borderColor: selected ? emo.color : emo.border,
                      color: selected ? "#3A2E39" : emo.text,
                    }}
                  >
                    <span className="text-base">{emo.emoji}</span>
                    {emo.label}
                  </button>
                );
              })}
            </div>

            {/* Intensity + Reason + Notes */}
            <div className="grid gap-5 md:grid-cols-12">
              <div className="rounded-3xl bg-[#FFF8EF]/85 p-4 md:col-span-5">
                <div className="mb-2 flex items-center justify-between text-xs font-bold">
                  <span className="text-[#6C5B6E]">Mood intensity</span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-sm font-extrabold text-[#3A2E39] shadow-xs">
                    {intensity} / 10
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={intensity}
                  onChange={(e) => setIntensity(Number(e.target.value))}
                  className="pastel-slider w-full"
                />
                <div className="mt-1.5 flex justify-between text-[11px] font-medium text-[#938196]">
                  <span>Gentle whisper</span>
                  <span>Really strong</span>
                </div>
              </div>

              <div className="space-y-3 md:col-span-7">
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="What made you feel this way? (optional)"
                  className="w-full rounded-2xl border border-[#E8DDF9] bg-white px-4 py-3 text-sm text-[#3A2E39] outline-none focus:border-[#B9A7F5] focus:ring-4 focus:ring-[#B9A7F5]/20"
                />
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any optional note to remember about today..."
                  className="w-full rounded-2xl border border-[#E8DDF9] bg-white px-4 py-3 text-sm text-[#3A2E39] outline-none focus:border-[#B9A7F5] focus:ring-4 focus:ring-[#B9A7F5]/20"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#938196]">
                {selectedEmotions.length === 0
                  ? "Pick at least one feeling above to save your check-in."
                  : `Selected: ${selectedEmotions.map((id) => `${EMOTION_MAP[id].emoji} ${EMOTION_MAP[id].label}`).join(", ")}`}
              </p>
              <button
                type="submit"
                disabled={selectedEmotions.length === 0 || savingMood}
                className="btn-primary-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold disabled:opacity-45"
              >
                {justSaved ? (
                  <>
                    <Check className="h-4 w-4" /> Saved to Your World
                  </>
                ) : savingMood ? (
                  "Saving..."
                ) : (
                  <>Save Mood (+12 Garden bloom)</>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Daily Affirmation + Weekly Mood Overview */}
        <section className="grid gap-5 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-[32px] border border-white/90 bg-gradient-to-br from-[#E8FBF4] via-[#E9F6FC] to-[#F2EEFD] p-6 shadow-[0_14px_32px_-12px_rgba(169,221,245,0.38)] lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-[11px] font-bold text-[#225B78]">
                <CloudSun className="h-3.5 w-3.5" />
                Daily Affirmation
              </span>
              <button
                onClick={() => toggleFavoriteAffirmation(dailyAffirmation.id)}
                className="rounded-full bg-white/85 p-2 transition hover:scale-105"
                title="Save to Safe Space"
              >
                <Heart
                  className={cn(
                    "h-4 w-4",
                    dailyAffirmation.is_favorite
                      ? "fill-[#FF7F87] text-[#FF7F87]"
                      : "text-[#938196]"
                  )}
                />
              </button>
            </div>
            <p className="my-6 font-display text-2xl leading-snug font-extrabold text-[#3A2E39]">
              “{dailyAffirmation.text}”
            </p>
            <div className="flex items-center justify-between text-xs font-bold text-[#6C5B6E]">
              <Link href="/self-care" className="inline-flex items-center gap-1 hover:text-[#3A2E39]">
                Visit Self-Care Corner <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link href="/garden" className="inline-flex items-center gap-1 text-[#2E8568]">
                <Flower2 className="h-3.5 w-3.5" />
                Level {garden?.level ?? 1} Garden
              </Link>
            </div>
          </div>

          <div className="pastel-card rounded-[32px] p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#3A2E39]">
                  Weekly Mood Overview
                </h3>
                <p className="text-xs text-[#938196]">
                  Average recorded emotional intensity over the last 7 days
                </p>
              </div>
              <Link
                href="/mood"
                className="rounded-full bg-[#FFF6D6] px-3.5 py-1.5 text-xs font-bold text-[#7B5400] hover:bg-[#FFEFA8]"
              >
                Full Tracker
              </Link>
            </div>

            {moodCheckins.length === 0 ? (
              <div className="flex h-44 flex-col items-center justify-center rounded-3xl bg-[#FFF8EF]/80 text-center">
                <span className="text-3xl">🌤️</span>
                <p className="mt-2 text-sm font-bold text-[#3A2E39]">
                  Your mood chart blooms with your first check-in
                </p>
                <p className="mt-0.5 text-xs text-[#938196]">
                  Record how your heart feels above to see your real trend here.
                </p>
              </div>
            ) : (
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyData} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="homeMoodGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#B9A7F5" stopOpacity={0.55} />
                        <stop offset="95%" stopColor="#F6B6C8" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#6C5B6E", fontSize: 12, fontWeight: 600 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FFFCF7",
                        borderColor: "#E8DDF9",
                        borderRadius: "16px",
                        fontSize: "12px",
                        color: "#3A2E39",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="intensity"
                      name="Intensity"
                      stroke="#9B82EA"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#homeMoodGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </section>

        {/* Bottom Trio: Recent Diary + Reminders + Little Achievements */}
        <section className="grid gap-5 lg:grid-cols-12">
          {/* Recent Journal Entries */}
          <div className="pastel-card rounded-[32px] p-6 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-[#3A2E39]">
                Recent Diary Entries
              </h3>
              <Link href="/diary" className="text-xs font-bold text-[#8E74E6] hover:underline">
                View all
              </Link>
            </div>
            {recentEntries.length === 0 ? (
              <div className="rounded-3xl bg-[#FDEEF2]/60 p-5 text-center">
                <p className="text-2xl">📖</p>
                <p className="mt-2 text-sm font-bold text-[#3A2E39]">No entries yet</p>
                <Link
                  href="/diary?write=1"
                  className="mt-3 inline-block rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#8B3651] shadow-xs"
                >
                  Write your first page
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentEntries.map((entry) => (
                  <Link
                    key={entry.id}
                    href={`/diary?entry=${entry.id}`}
                    className="block rounded-2xl border border-[#F5E8EF] bg-[#FFFDFB] p-3.5 transition hover:border-[#F6B6C8] hover:shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-bold text-[#3A2E39]">{entry.title}</p>
                      <span className="shrink-0 text-sm">
                        {entry.emotions.slice(0, 2).map((e) => EMOTION_MAP[e]?.emoji).join("")}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-[#6C5B6E]">
                      {entry.content_text || "Private reflection"}
                    </p>
                    <p className="mt-1.5 text-[10px] font-semibold text-[#938196]">
                      {formatFriendlyDate(entry.recorded_at)}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Self-Care Reminders */}
          <div className="pastel-card rounded-[32px] p-6 lg:col-span-3">
            <div className="mb-4 flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#FF7F87]" />
              <h3 className="font-display text-lg font-extrabold text-[#3A2E39]">
                Gentle Reminders
              </h3>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between rounded-2xl bg-[#FFF6D6]/75 px-3.5 py-3 font-semibold text-[#7B5400]">
                <span>Check in with heart</span>
                <span>{notifications?.daily_checkin_time ?? "09:00"}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-[#E8FBF4]/85 px-3.5 py-3 font-semibold text-[#22684B]">
                <span>Mindful breath break</span>
                <span>{notifications?.selfcare_reminder_time ?? "15:00"}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-[#F2EEFD]/85 px-3.5 py-3 font-semibold text-[#4B3A8C]">
                <span>Evening diary page</span>
                <span>{notifications?.journaling_reminder_time ?? "20:30"}</span>
              </div>
            </div>
            <Link
              href="/profile"
              className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#8E74E6] hover:underline"
            >
              Customize reminders <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {/* Little Achievements */}
          <div className="pastel-card rounded-[32px] p-6 lg:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[#B9A7F5]" />
                <h3 className="font-display text-lg font-extrabold text-[#3A2E39]">
                  Little Achievements
                </h3>
              </div>
              <span className="rounded-full bg-[#F2EEFD] px-2.5 py-0.5 text-[11px] font-bold text-[#5A4485]">
                {garden?.growth_points ?? 0} bloom
              </span>
            </div>
            <div className="grid gap-2">
              {achievements.map((a) => (
                <div
                  key={a.title}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-xs font-bold",
                    a.unlocked
                      ? "bg-gradient-to-r from-[#FFF8EF] to-[#FDEEF2]/70 text-[#3A2E39]"
                      : "bg-[#F5F2F8]/60 text-[#A494AA]"
                  )}
                >
                  <span className={cn("text-base", !a.unlocked && "grayscale opacity-60")}>
                    {a.emoji}
                  </span>
                  <span className="flex-1">{a.title}</span>
                  {a.unlocked && <Check className="h-4 w-4 text-[#2E8568]" />}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
