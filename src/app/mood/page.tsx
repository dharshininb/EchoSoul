"use client";

import React, { useMemo, useState } from "react";
import {
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  endOfWeek,
  subDays,
  subMonths,
  addMonths,
} from "date-fns";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { ChevronLeft, ChevronRight, Trash2, Plus, X } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useEchoSoul } from "@/components/providers/EchoSoulProvider";
import { EMOTIONS, EMOTION_MAP, WEATHER_META } from "@/lib/constants";
import { EmotionId } from "@/types";
import { cn, todayISO } from "@/lib/utils";

export default function MoodTrackerPage() {
  const { moodCheckins, journalEntries, saveMoodCheckin, deleteMoodCheckin } = useEchoSoul();

  const [range, setRange] = useState<"weekly" | "monthly" | "yearly">("weekly");
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(todayISO());
  const [showForm, setShowForm] = useState(false);

  // Full check-in form state
  const [emotions, setEmotions] = useState<EmotionId[]>([]);
  const [intensity, setIntensity] = useState(6);
  const [energy, setEnergy] = useState(6);
  const [sleep, setSleep] = useState(6);
  const [stress, setStress] = useState(4);
  const [social, setSocial] = useState(6);
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [recordDate, setRecordDate] = useState(todayISO());

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (emotions.length === 0) return;
    await saveMoodCheckin({
      emotions,
      intensity,
      energy_level: energy,
      sleep_quality: sleep,
      stress_level: stress,
      social_connection: social,
      reason,
      notes,
      recorded_date: recordDate,
    });
    setEmotions([]);
    setReason("");
    setNotes("");
    setShowForm(false);
    setSelectedDate(recordDate);
  };

  // Filtered trend data
  const rangeCheckins = useMemo(() => {
    const days = range === "weekly" ? 7 : range === "monthly" ? 30 : 365;
    const cutoff = format(subDays(new Date(), days - 1), "yyyy-MM-dd");
    return moodCheckins.filter((m) => m.recorded_date >= cutoff);
  }, [moodCheckins, range]);

  const trendSeries = useMemo(() => {
    const sorted = [...rangeCheckins].sort((a, b) =>
      a.recorded_date.localeCompare(b.recorded_date)
    );
    return sorted.map((m) => ({
      date: format(new Date(m.recorded_date + "T12:00:00"), "MMM d"),
      intensity: m.intensity,
      energy: m.energy_level,
      sleep: m.sleep_quality,
      stress: m.stress_level,
      social: m.social_connection,
    }));
  }, [rangeCheckins]);

  const emotionFreq = useMemo(() => {
    const counts = new Map<EmotionId, number>();
    for (const m of rangeCheckins) {
      for (const e of m.emotions) {
        counts.set(e, (counts.get(e) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([id, count]) => ({
        id,
        name: EMOTION_MAP[id]?.label ?? id,
        emoji: EMOTION_MAP[id]?.emoji ?? "",
        color: EMOTION_MAP[id]?.color ?? "#B9A7F5",
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [rangeCheckins]);

  const categoryDist = useMemo(() => {
    const buckets: Record<string, { name: string; value: number; color: string }> = {
      uplifting: { name: "Uplifting", value: 0, color: "#FFD66B" },
      calm: { name: "Calm", value: 0, color: "#A8E6CF" },
      tender: { name: "Tender", value: 0, color: "#A9DDF5" },
      heavy: { name: "Heavy", value: 0, color: "#B9A7F5" },
    };
    for (const m of rangeCheckins) {
      for (const e of m.emotions) {
        const cat = EMOTION_MAP[e]?.category ?? "calm";
        buckets[cat].value += 1;
      }
    }
    return Object.values(buckets).filter((b) => b.value > 0);
  }, [rangeCheckins]);

  const averages = useMemo(() => {
    if (rangeCheckins.length === 0) return null;
    const sum = (fn: (m: (typeof rangeCheckins)[0]) => number) =>
      rangeCheckins.reduce((acc, m) => acc + fn(m), 0) / rangeCheckins.length;
    return {
      intensity: sum((m) => m.intensity),
      energy: sum((m) => m.energy_level),
      sleep: sum((m) => m.sleep_quality),
      stress: sum((m) => m.stress_level),
      social: sum((m) => m.social_connection),
    };
  }, [rangeCheckins]);

  // Calendar grid
  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(calendarMonth));
    const end = endOfWeek(endOfMonth(calendarMonth));
    return eachDayOfInterval({ start, end });
  }, [calendarMonth]);

  const moodsByDate = useMemo(() => {
    const map = new Map<string, typeof moodCheckins>();
    for (const m of moodCheckins) {
      const list = map.get(m.recorded_date) ?? [];
      list.push(m);
      map.set(m.recorded_date, list);
    }
    return map;
  }, [moodCheckins]);

  const selectedDayMoods = selectedDate ? moodsByDate.get(selectedDate) ?? [] : [];
  const selectedDayJournals = selectedDate
    ? journalEntries.filter((j) => j.recorded_at.startsWith(selectedDate))
    : [];

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-[#3A2E39]">
              Smart Mood Tracker 📊
            </h1>
            <p className="mt-1 text-sm text-[#6C5B6E]">
              Track emotions, intensity, energy, sleep, stress, and social warmth—all from your real records.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="inline-flex rounded-full bg-white/85 p-1 shadow-xs">
              {(["weekly", "monthly", "yearly"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition",
                    range === r ? "bg-[#FFF6D6] text-[#7B5400]" : "text-[#6C5B6E]"
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary-gradient inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-extrabold"
            >
              <Plus className="h-4 w-4" /> Log Check-in
            </button>
          </div>
        </div>

        {/* Summary Metric Cards */}
        {averages && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              { label: "Intensity", val: averages.intensity, emoji: "💗", bg: "bg-[#FDEEF2]" },
              { label: "Energy", val: averages.energy, emoji: "☀️", bg: "bg-[#FFF6D6]" },
              { label: "Sleep", val: averages.sleep, emoji: "🌙", bg: "bg-[#F2EEFD]" },
              { label: "Stress", val: averages.stress, emoji: "🌬️", bg: "bg-[#FFF0EA]" },
              { label: "Connection", val: averages.social, emoji: "🫂", bg: "bg-[#E8FBF4]" },
            ].map((s) => (
              <div key={s.label} className={`rounded-3xl border border-white/90 ${s.bg} p-4 shadow-xs`}>
                <p className="text-xs font-bold text-[#6C5B6E]">
                  {s.emoji} {s.label}
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-[#3A2E39]">
                  {s.val.toFixed(1)}
                  <span className="text-xs font-semibold text-[#938196]">/10</span>
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Charts Row */}
        {rangeCheckins.length === 0 ? (
          <div className="pastel-card rounded-[32px] p-12 text-center">
            <span className="text-4xl">🌈</span>
            <h3 className="mt-3 font-display text-xl font-extrabold text-[#3A2E39]">
              No check-ins in this period yet
            </h3>
            <p className="mt-1 text-sm text-[#6C5B6E]">
              Every chart here uses your real stored mood entries—log one to watch your emotional weather come alive.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary-gradient mt-5 rounded-full px-6 py-3 text-sm font-extrabold"
            >
              Record Your First Mood
            </button>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Intensity Trend */}
            <div className="pastel-card rounded-[32px] p-6 lg:col-span-8">
              <h3 className="font-display text-lg font-extrabold text-[#3A2E39]">
                Mood Intensity &amp; Energy Trend
              </h3>
              <p className="text-xs text-[#938196]">
                Compare how strongly you felt alongside your energy &amp; stress levels
              </p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendSeries} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="moodIntGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FF7F87" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#FFB49A" stopOpacity={0.04} />
                      </linearGradient>
                      <linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#A8E6CF" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#A9DDF5" stopOpacity={0.04} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFE8F7" vertical={false} />
                    <XAxis dataKey="date" tick={{ fill: "#6C5B6E", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 10]} tick={{ fill: "#938196", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FFFCF7",
                        borderColor: "#E8DDF9",
                        borderRadius: "16px",
                        fontSize: "12px",
                      }}
                    />
                    <Area type="monotone" dataKey="intensity" name="Intensity" stroke="#FF7F87" strokeWidth={2.5} fill="url(#moodIntGrad)" />
                    <Area type="monotone" dataKey="energy" name="Energy" stroke="#4BAE8C" strokeWidth={2.5} fill="url(#energyGrad)" />
                    <Area type="monotone" dataKey="stress" name="Stress" stroke="#B9A7F5" strokeWidth={2} fillOpacity={0} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Mood Distribution Pie */}
            <div className="pastel-card rounded-[32px] p-6 lg:col-span-4">
              <h3 className="font-display text-lg font-extrabold text-[#3A2E39]">
                Mood Distribution
              </h3>
              <p className="text-xs text-[#938196]">Balance across emotional tones</p>
              <div className="mt-2 h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryDist}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={78}
                      paddingAngle={4}
                    >
                      {categoryDist.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} stroke="#FFFCF7" strokeWidth={2} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FFFCF7",
                        borderColor: "#E8DDF9",
                        borderRadius: "16px",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-2 text-xs font-bold">
                {categoryDist.map((c) => (
                  <span key={c.name} className="inline-flex items-center gap-1.5 text-[#6C5B6E]">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                    {c.name} ({c.value})
                  </span>
                ))}
              </div>
            </div>

            {/* Emotion Frequency */}
            <div className="pastel-card rounded-[32px] p-6 lg:col-span-12">
              <h3 className="font-display text-lg font-extrabold text-[#3A2E39]">
                Emotion Frequency
              </h3>
              <p className="text-xs text-[#938196]">Most recorded feelings in this timeframe</p>
              <div className="mt-4 h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={emotionFreq} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFE8F7" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: "#6C5B6E", fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: "#938196", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FFFCF7",
                        borderColor: "#E8DDF9",
                        borderRadius: "16px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="count" name="Times recorded" radius={[12, 12, 4, 4]}>
                      {emotionFreq.map((e) => (
                        <Cell key={e.id} fill={e.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Interactive Calendar + Selected Day Details */}
        <section className="grid gap-5 lg:grid-cols-12">
          <div className="pastel-card rounded-[32px] p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-[#3A2E39]">
                {format(calendarMonth, "MMMM yyyy")}
              </h3>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCalendarMonth((m) => subMonths(m, 1))}
                  className="rounded-xl bg-[#FFF8EF] p-2 text-[#6C5B6E] hover:bg-[#F2EEFD]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setCalendarMonth((m) => addMonths(m, 1))}
                  className="rounded-xl bg-[#FFF8EF] p-2 text-[#6C5B6E] hover:bg-[#F2EEFD]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="mb-2 grid grid-cols-7 text-center text-[11px] font-bold text-[#938196]">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {calendarDays.map((day) => {
                const iso = format(day, "yyyy-MM-dd");
                const dayMoods = moodsByDate.get(iso) ?? [];
                const topEmo = dayMoods[0]?.emotions[0]
                  ? EMOTION_MAP[dayMoods[0].emotions[0]]
                  : null;
                const isSelected = selectedDate === iso;
                const inMonth = isSameMonth(day, calendarMonth);
                return (
                  <button
                    key={iso}
                    onClick={() => setSelectedDate(iso)}
                    className={cn(
                      "flex h-12 flex-col items-center justify-center rounded-2xl border text-xs font-bold transition",
                      isSelected
                        ? "border-[#B9A7F5] ring-2 ring-[#B9A7F5]/30"
                        : "border-transparent hover:bg-[#FFF8EF]",
                      !inMonth && "opacity-35"
                    )}
                    style={{
                      backgroundColor: topEmo ? topEmo.bg : undefined,
                    }}
                  >
                    <span className="text-[11px] text-[#3A2E39]">{format(day, "d")}</span>
                    {topEmo && <span className="text-sm leading-none">{topEmo.emoji}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pastel-card rounded-[32px] p-6 lg:col-span-5">
            <h3 className="font-display text-lg font-extrabold text-[#3A2E39]">
              {selectedDate
                ? format(new Date(selectedDate + "T12:00:00"), "EEEE, MMM d")
                : "Select a date"}
            </h3>
            <div className="mt-4 space-y-3">
              {selectedDayMoods.length === 0 && selectedDayJournals.length === 0 ? (
                <p className="rounded-2xl bg-[#FFF8EF] p-5 text-center text-xs text-[#938196]">
                  No mood check-ins or diary entries recorded on this date.
                </p>
              ) : (
                <>
                  {selectedDayMoods.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-2xl border border-[#F2E9F7] bg-white/90 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap gap-1.5">
                            {m.emotions.map((e) => {
                              const def = EMOTION_MAP[e];
                              return (
                                <span
                                  key={e}
                                  className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                                  style={{ backgroundColor: def.bg, color: def.text }}
                                >
                                  {def.emoji} {def.label}
                                </span>
                              );
                            })}
                          </div>
                          <p className="mt-2 text-xs font-semibold text-[#6C5B6E]">
                            {WEATHER_META[m.weather_metaphor].emoji}{" "}
                            {WEATHER_META[m.weather_metaphor].label} · Intensity {m.intensity}/10
                          </p>
                        </div>
                        <button
                          onClick={() => deleteMoodCheckin(m.id)}
                          className="rounded-lg p-1 text-[#938196] hover:bg-[#FFE8EA] hover:text-[#8F2730]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {m.reason && (
                        <p className="mt-2 text-xs text-[#3A2E39]">
                          <strong>Why:</strong> {m.reason}
                        </p>
                      )}
                      {m.notes && <p className="mt-1 text-xs text-[#6C5B6E]">{m.notes}</p>}
                    </div>
                  ))}
                  {selectedDayJournals.map((j) => (
                    <div
                      key={j.id}
                      className="rounded-2xl border border-[#F5E8EF] bg-[#FDEEF2]/60 p-4"
                    >
                      <p className="text-[10px] font-bold uppercase text-[#8B3651]">Diary entry</p>
                      <p className="font-display text-sm font-extrabold text-[#3A2E39]">
                        {j.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-[#6C5B6E]">{j.content_text}</p>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Full Check-in Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3A2E39]/30 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSave}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[32px] border border-white bg-[#FFFCF7] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-extrabold text-[#3A2E39]">
                Detailed Mood Check-in 💗
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-full bg-[#F5F0FA] p-2 text-[#6C5B6E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#6C5B6E]">Date</label>
                <input
                  type="date"
                  value={recordDate}
                  max={todayISO()}
                  onChange={(e) => setRecordDate(e.target.value)}
                  className="w-full rounded-2xl border border-[#E8DDF9] bg-white px-4 py-2.5 text-sm outline-none"
                />
              </div>

              <div>
                <p className="mb-2 text-xs font-bold text-[#6C5B6E]">Emotions (multi-select)</p>
                <div className="flex flex-wrap gap-1.5">
                  {EMOTIONS.map((emo) => {
                    const sel = emotions.includes(emo.id);
                    return (
                      <button
                        key={emo.id}
                        type="button"
                        onClick={() =>
                          setEmotions((prev) =>
                            prev.includes(emo.id)
                              ? prev.filter((x) => x !== emo.id)
                              : [...prev, emo.id]
                          )
                        }
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-bold",
                          sel && "ring-2 ring-[#3A2E39]/15"
                        )}
                        style={{
                          backgroundColor: sel ? emo.color : emo.bg,
                          borderColor: sel ? emo.color : emo.border,
                          color: sel ? "#3A2E39" : emo.text,
                        }}
                      >
                        {emo.emoji} {emo.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {[
                { label: "Mood Intensity", val: intensity, set: setIntensity },
                { label: "Energy Level", val: energy, set: setEnergy },
                { label: "Sleep Quality", val: sleep, set: setSleep },
                { label: "Stress Level", val: stress, set: setStress },
                { label: "Social Connection", val: social, set: setSocial },
              ].map((s) => (
                <div key={s.label}>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-[#6C5B6E]">{s.label}</span>
                    <span className="text-[#3A2E39]">{s.val}/10</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={s.val}
                    onChange={(e) => s.set(Number(e.target.value))}
                    className="pastel-slider w-full"
                  />
                </div>
              ))}

              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="What made you feel this way?"
                className="w-full rounded-2xl border border-[#E8DDF9] bg-white px-4 py-3 text-sm outline-none"
              />
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes..."
                className="w-full rounded-2xl border border-[#E8DDF9] bg-white px-4 py-3 text-sm outline-none"
              />
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-full px-4 py-2 text-xs font-bold text-[#6C5B6E]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={emotions.length === 0}
                className="btn-primary-gradient rounded-full px-6 py-2.5 text-xs font-extrabold disabled:opacity-45"
              >
                Save Check-in
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
