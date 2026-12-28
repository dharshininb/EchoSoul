"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Heart, Play, RotateCcw, Sparkles, CloudRain } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useEchoSoul } from "@/components/providers/EchoSoulProvider";
import { DAILY_AFFIRMATIONS, HEART_NEEDS } from "@/lib/constants";
import { HeartNeed } from "@/types";
import { cn } from "@/lib/utils";

const GROUNDING_STEPS = [
  { count: 5, sense: "things you can see", emoji: "👀", color: "#FFF6D6" },
  { count: 4, sense: "things you can feel/touch", emoji: "🤲", color: "#E8FBF4" },
  { count: 3, sense: "things you can hear", emoji: "👂", color: "#E9F6FC" },
  { count: 2, sense: "things you can smell", emoji: "🌸", color: "#FDEEF2" },
  { count: 1, sense: "thing you appreciate about yourself", emoji: "💗", color: "#F2EEFD" },
];

const CHALLENGES = [
  { id: "water", title: "Drink a slow glass of water", emoji: "💧" },
  { id: "shoulders", title: "Drop your shoulders & unclench your jaw", emoji: "🌿" },
  { id: "sky", title: "Look at the sky for 60 seconds", emoji: "🌤️" },
  { id: "text", title: "Send a kind note to someone you miss", emoji: "💌" },
  { id: "stretch", title: "Stretch gently for two minutes", emoji: "🧘" },
  { id: "phone", title: "Step away from feeds for 15 minutes", emoji: "☁️" },
];

export default function SelfCarePage() {
  const {
    preferences,
    updatePreferences,
    selfCareActivities,
    logSelfCareActivity,
    favoriteAffirmationIds,
    toggleFavoriteAffirmation,
    saveMemory,
  } = useEchoSoul();

  const [selectedNeed, setSelectedNeed] = useState<HeartNeed>("relax");
  const needObj = HEART_NEEDS.find((n) => n.id === selectedNeed) ?? HEART_NEEDS[0];

  // Animated 1-minute breathing exercise
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathSeconds, setBreathSeconds] = useState(60);
  const [breathPhase, setBreathPhase] = useState<"Inhale" | "Hold" | "Exhale" | "Rest">("Inhale");

  useEffect(() => {
    if (!breathingActive) return;
    const interval = setInterval(() => {
      setBreathSeconds((prev) => {
        if (prev <= 1) {
          setBreathingActive(false);
          logSelfCareActivity({
            activity_type: "breathing",
            title: "1-Minute Breathing Lotus",
            heart_need: selectedNeed,
            duration_seconds: 60,
          });
          return 60;
        }
        const elapsed = 60 - prev + 1;
        const cycle = elapsed % 16;
        if (cycle < 4) setBreathPhase("Inhale");
        else if (cycle < 8) setBreathPhase("Hold");
        else if (cycle < 12) setBreathPhase("Exhale");
        else setBreathPhase("Rest");
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [breathingActive, logSelfCareActivity, selectedNeed]);

  // Grounding exercise
  const [groundStep, setGroundStep] = useState(0);
  const [groundNote, setGroundNote] = useState("");

  // Gratitude practice
  const [gratitude, setGratitude] = useState("");
  const [affirmIdx, setAffirmIdx] = useState(0);

  const handleSaveGratitude = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gratitude.trim()) return;
    await saveMemory({
      collection: "joy",
      category: "gratitude",
      title: "Gratitude note",
      content: gratitude.trim(),
      tags: ["gratitude"],
      is_favorite: true,
    });
    await logSelfCareActivity({
      activity_type: "gratitude",
      title: "Gratitude Practice",
      notes: gratitude.trim(),
      heart_need: selectedNeed,
    });
    setGratitude("");
  };

  const currentAffirmation = DAILY_AFFIRMATIONS[affirmIdx % DAILY_AFFIRMATIONS.length];

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-[#3A2E39]">
              Self-Care Corner 🌿
            </h1>
            <p className="mt-1 text-sm text-[#6C5B6E]">
              Gentle pauses, breathing exercises, and soft activities—at your own pace.
            </p>
          </div>
          <button
            onClick={() =>
              updatePreferences({ rainy_day_mode: !(preferences?.rainy_day_mode ?? false) })
            }
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-extrabold shadow-xs transition",
              preferences?.rainy_day_mode
                ? "bg-[#B9A7F5] text-white"
                : "bg-white text-[#5A4485] hover:bg-[#F2EEFD]"
            )}
          >
            <CloudRain className="h-4 w-4" />
            Rainy Day Mode: {preferences?.rainy_day_mode ? "On" : "Off"}
          </button>
        </div>

        {/* Special Feature: WHAT DOES YOUR HEART NEED RIGHT NOW? */}
        <section className="pastel-card rounded-[32px] p-6 sm:p-8">
          <h2 className="font-display text-2xl font-extrabold text-[#3A2E39]">
            What does your heart need right now?
          </h2>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {HEART_NEEDS.map((n) => {
              const active = n.id === selectedNeed;
              return (
                <button
                  key={n.id}
                  onClick={() => setSelectedNeed(n.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-sm font-bold transition",
                    active ? "scale-[1.03] shadow-md ring-2 ring-[#3A2E39]/10" : "hover:-translate-y-0.5"
                  )}
                  style={{
                    backgroundColor: active ? n.color : n.bg,
                    borderColor: n.color,
                    color: "#3A2E39",
                  }}
                >
                  <span>{n.emoji}</span>
                  {n.label}
                </button>
              );
            })}
          </div>

          <div
            className="mt-6 rounded-3xl border border-white/90 p-5 sm:p-6"
            style={{ backgroundColor: needObj.bg }}
          >
            <p className="font-display text-lg font-extrabold text-[#3A2E39]">
              {needObj.emoji} “{needObj.message}”
            </p>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {needObj.activities.map((a) => {
                const routeHref =
                  a.action === "Talk to Lumi"
                    ? `/lumi?mode=${selectedNeed === "motivate" ? "motivation" : selectedNeed === "understand" ? "reflection" : "comfort"}`
                    : a.action === "Open Diary"
                      ? "/diary?write=1"
                      : a.action === "Open Joys"
                        ? "/garden?tab=joy"
                        : a.action === "Open Unsent Box"
                          ? "/garden?tab=unsent"
                          : a.action === "Open Wheel"
                            ? "/garden?tab=wheel"
                            : a.action === "Open Insights"
                              ? "/insights"
                              : null;

                return (
                  <div key={a.title} className="flex flex-col justify-between rounded-2xl bg-white/90 p-4 shadow-xs">
                    <div>
                      <span className="rounded-full bg-[#FFF8EF] px-2 py-0.5 text-[10px] font-bold text-[#938196]">
                        {a.duration}
                      </span>
                      <h3 className="mt-2 font-display text-sm font-extrabold text-[#3A2E39]">
                        {a.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#6C5B6E]">{a.detail}</p>
                    </div>
                    {routeHref ? (
                      <Link
                        href={routeHref}
                        className="mt-3 inline-flex w-fit items-center rounded-full bg-[#F2EEFD] px-3.5 py-1.5 text-xs font-bold text-[#5A4485] hover:bg-[#E5DBFC]"
                      >
                        {a.action} →
                      </Link>
                    ) : (
                      <button
                        onClick={() =>
                          logSelfCareActivity({
                            activity_type: "heart-need",
                            title: a.title,
                            heart_need: selectedNeed,
                          })
                        }
                        className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-[#E8FBF4] px-3.5 py-1.5 text-xs font-bold text-[#22684B] hover:bg-[#D2F5E7]"
                      >
                        <Check className="h-3 w-3" /> {a.action === "Start Breathing" || a.action === "Start Grounding" ? "Mark complete" : a.action}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Breathing Lotus + Grounding */}
        <section className="grid gap-5 lg:grid-cols-2">
          {/* 1-Minute Breathing Lotus */}
          <div className="pastel-card flex flex-col items-center rounded-[32px] p-6 text-center sm:p-8">
            <h3 className="font-display text-xl font-extrabold text-[#3A2E39]">
              One-Minute Breathing Lotus
            </h3>
            <p className="mt-1 text-xs text-[#6C5B6E]">
              Gentle 4-4-4-4 box rhythm to calm a busy nervous system
            </p>

            <div className="relative my-8 flex h-52 w-52 items-center justify-center">
              <motion.div
                animate={{
                  scale: breathingActive
                    ? breathPhase === "Inhale"
                      ? 1.28
                      : breathPhase === "Hold"
                        ? 1.28
                        : 0.9
                    : 1,
                }}
                transition={{ duration: 3.6, ease: "easeInOut" }}
                className="absolute inset-4 rounded-full bg-gradient-to-br from-[#A8E6CF]/60 via-[#A9DDF5]/60 to-[#B9A7F5]/60 blur-md"
              />
              <motion.div
                animate={{
                  scale: breathingActive
                    ? breathPhase === "Inhale" || breathPhase === "Hold"
                      ? 1.15
                      : 0.88
                    : 1,
                }}
                transition={{ duration: 3.6, ease: "easeInOut" }}
                className="relative flex h-36 w-36 flex-col items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-[#E8FBF4] via-[#F2EEFD] to-[#FDEEF2] shadow-lg"
              >
                <span className="font-display text-lg font-extrabold text-[#3A2E39]">
                  {breathingActive ? breathPhase : "Ready"}
                </span>
                <span className="mt-0.5 text-xs font-bold text-[#6C5B6E]">
                  {breathSeconds}s
                </span>
              </motion.div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setBreathingActive((a) => !a)}
                className="btn-primary-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold"
              >
                <Play className="h-4 w-4" />
                {breathingActive ? "Pause" : "Begin 1-Min Breath"}
              </button>
              <button
                onClick={() => {
                  setBreathingActive(false);
                  setBreathSeconds(60);
                  setBreathPhase("Inhale");
                }}
                className="rounded-full bg-[#F5F0FA] p-3 text-[#6C5B6E]"
                title="Reset"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 5-4-3-2-1 Grounding */}
          <div className="pastel-card flex flex-col justify-between rounded-[32px] p-6 sm:p-8">
            <div>
              <h3 className="font-display text-xl font-extrabold text-[#3A2E39]">
                5-4-3-2-1 Grounding Exercise
              </h3>
              <p className="mt-1 text-xs text-[#6C5B6E]">
                Return gently to this moment whenever thoughts feel too loud.
              </p>

              <div
                className="mt-6 rounded-3xl border border-white p-6 text-center transition-colors"
                style={{ backgroundColor: GROUNDING_STEPS[groundStep].color }}
              >
                <span className="text-4xl">{GROUNDING_STEPS[groundStep].emoji}</span>
                <p className="mt-3 font-display text-2xl font-extrabold text-[#3A2E39]">
                  Name {GROUNDING_STEPS[groundStep].count}{" "}
                  {GROUNDING_STEPS[groundStep].sense}
                </p>
                <input
                  type="text"
                  value={groundNote}
                  onChange={(e) => setGroundNote(e.target.value)}
                  placeholder="Optional: jot them here to anchor your mind..."
                  className="mt-4 w-full rounded-2xl border border-white bg-white/90 px-4 py-2.5 text-sm text-[#3A2E39] outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <div className="flex gap-1.5">
                {GROUNDING_STEPS.map((_, i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-2 rounded-full transition-all",
                      i === groundStep ? "w-6 bg-[#B9A7F5]" : "w-2 bg-[#E8DDF9]"
                    )}
                  />
                ))}
              </div>
              <button
                onClick={() => {
                  setGroundNote("");
                  if (groundStep < GROUNDING_STEPS.length - 1) {
                    setGroundStep((s) => s + 1);
                  } else {
                    logSelfCareActivity({
                      activity_type: "grounding",
                      title: "5-4-3-2-1 Grounding Exercise",
                      heart_need: selectedNeed,
                      duration_seconds: 180,
                    });
                    setGroundStep(0);
                  }
                }}
                className="btn-primary-gradient rounded-full px-5 py-2.5 text-xs font-extrabold"
              >
                {groundStep < GROUNDING_STEPS.length - 1 ? "Next Sense →" : "Complete Grounding 🌿"}
              </button>
            </div>
          </div>
        </section>

        {/* Gratitude + Affirmation Deck + Daily Challenges */}
        <section className="grid gap-5 lg:grid-cols-12">
          <form
            onSubmit={handleSaveGratitude}
            className="pastel-card rounded-[32px] p-6 lg:col-span-5"
          >
            <h3 className="font-display text-lg font-extrabold text-[#3A2E39]">
              Gratitude Practice 🌻
            </h3>
            <p className="mt-1 text-xs text-[#6C5B6E]">
              Save one small thing that brought warmth today—it joins your Little Joy Collection.
            </p>
            <textarea
              rows={3}
              value={gratitude}
              onChange={(e) => setGratitude(e.target.value)}
              placeholder="Today I'm quietly grateful for..."
              className="mt-4 w-full rounded-2xl border border-[#E8DDF9] bg-white px-4 py-3 text-sm outline-none focus:border-[#FFD66B]"
            />
            <button
              type="submit"
              disabled={!gratitude.trim()}
              className="btn-primary-gradient mt-3 rounded-full px-5 py-2.5 text-xs font-extrabold disabled:opacity-45"
            >
              Save Gratitude (+14 bloom)
            </button>
          </form>

          <div className="flex flex-col justify-between rounded-[32px] border border-white/90 bg-gradient-to-br from-[#FDEEF2] via-[#F2EEFD] to-[#E9F6FC] p-6 shadow-sm lg:col-span-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6E53CC]">
                <Sparkles className="h-3.5 w-3.5" /> Affirmation Card
              </span>
              <button
                onClick={() => toggleFavoriteAffirmation(currentAffirmation.id)}
                className="rounded-full bg-white/85 p-2"
              >
                <Heart
                  className={cn(
                    "h-4 w-4",
                    favoriteAffirmationIds.includes(currentAffirmation.id)
                      ? "fill-[#FF7F87] text-[#FF7F87]"
                      : "text-[#938196]"
                  )}
                />
              </button>
            </div>
            <p className="my-5 font-display text-xl font-extrabold leading-snug text-[#3A2E39]">
              “{currentAffirmation.text}”
            </p>
            <button
              onClick={() => setAffirmIdx((i) => i + 1)}
              className="w-fit rounded-full bg-white/90 px-4 py-2 text-xs font-bold text-[#5A4485] shadow-xs hover:bg-white"
            >
              Another gentle reminder →
            </button>
          </div>

          <div className="pastel-card rounded-[32px] p-6 lg:col-span-3">
            <h3 className="font-display text-lg font-extrabold text-[#3A2E39]">
              Mindful Breaks
            </h3>
            <p className="mt-0.5 text-[11px] text-[#938196]">
              {selfCareActivities.length} completed total
            </p>
            <div className="mt-3 space-y-2">
              {CHALLENGES.map((c) => (
                <button
                  key={c.id}
                  onClick={() =>
                    logSelfCareActivity({
                      activity_type: "challenge",
                      title: c.title,
                      duration_seconds: 60,
                    })
                  }
                  className="flex w-full items-center gap-2.5 rounded-2xl bg-[#FFF8EF] px-3 py-2 text-left text-xs font-bold text-[#3A2E39] transition hover:bg-[#E8FBF4]"
                >
                  <span>{c.emoji}</span>
                  <span className="flex-1">{c.title}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
