"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Plus, Trash2, Heart, ImagePlus, X } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useEchoSoul } from "@/components/providers/EchoSoulProvider";
import { EMOTION_WHEEL, GARDEN_UNLOCKS } from "@/lib/constants";
import { MemoryCollection } from "@/types";
import { cn, formatFriendlyDate } from "@/lib/utils";

function GardenPageInner() {
  const params = useSearchParams();
  const initialTab =
    params.get("tab") === "joy"
      ? "joy"
      : params.get("tab") === "unsent"
        ? "unsent-box"
        : params.get("tab") === "safe"
          ? "safe-space"
          : params.get("tab") === "wheel"
            ? "wheel"
            : "garden";

  const {
    garden,
    memories,
    saveMemory,
    deleteMemory,
    favoriteAffirmationIds,
    dailyAffirmation,
    notify,
  } = useEchoSoul();

  const [tab, setTab] = useState<"garden" | "joy" | "unsent-box" | "safe-space" | "wheel">(
    initialTab as "garden" | "joy" | "unsent-box" | "safe-space" | "wheel"
  );

  // Memory composer
  const [composerOpen, setComposerOpen] = useState(false);
  const [memTitle, setMemTitle] = useState("");
  const [memContent, setMemContent] = useState("");
  const [memCategory, setMemCategory] = useState("memory");
  const [memPhoto, setMemPhoto] = useState<string | null>(null);

  // Emotion Discovery Wheel state
  const [selectedCoreIdx, setSelectedCoreIdx] = useState(0);
  const [selectedNuance, setSelectedNuance] = useState<string | null>(null);

  const unlockedSet = new Set(garden?.unlocked_items ?? ["sprout-daisy"]);
  const points = garden?.growth_points ?? 0;

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      notify("Image should be smaller than 2.5 MB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setMemPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memContent.trim() && !memTitle.trim()) return;
    const col: MemoryCollection =
      tab === "unsent-box" ? "unsent-box" : tab === "safe-space" ? "safe-space" : "joy";
    await saveMemory({
      collection: col,
      category: memCategory,
      title: memTitle || (col === "unsent-box" ? "Unsent note" : "Little joy"),
      content: memContent,
      photo_url: memPhoto,
    });
    setComposerOpen(false);
    setMemTitle("");
    setMemContent("");
    setMemPhoto(null);
  };

  const filteredMemories = memories.filter((m) => m.collection === tab);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-[#3A2E39]">
              My Growth Garden &amp; Safe Space 🌷
            </h1>
            <p className="mt-1 text-sm text-[#6C5B6E]">
              Every reflection blooms something soft. Missing days never wilts your garden.
            </p>
          </div>
          {(tab === "joy" || tab === "unsent-box" || tab === "safe-space") && (
            <button
              onClick={() => setComposerOpen(true)}
              className="btn-primary-gradient inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-extrabold"
            >
              <Plus className="h-4 w-4" /> Add to{" "}
              {tab === "joy" ? "Little Joys" : tab === "unsent-box" ? "Unsent Box" : "Safe Space"}
            </button>
          )}
        </div>

        {/* Section Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            { id: "garden", label: "🌷 Growth Garden" },
            { id: "joy", label: "🌻 Little Joy Collection" },
            { id: "unsent-box", label: "💌 The Unsent Box" },
            { id: "safe-space", label: "🫧 My Safe Space" },
            { id: "wheel", label: "🎨 Emotion Wheel" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-xs font-extrabold transition",
                tab === t.id
                  ? "bg-white text-[#3A2E39] shadow-sm ring-1 ring-[#E8DDF9]"
                  : "bg-white/60 text-[#6C5B6E] hover:bg-white"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* 1. VIRTUAL GROWTH GARDEN */}
        {tab === "garden" && (
          <div className="space-y-6">
            <div className="relative overflow-hidden rounded-[36px] border border-white/90 bg-gradient-to-b from-[#E9F6FC] via-[#FFF8EF] to-[#E8FBF4] p-6 shadow-[0_18px_42px_-14px_rgba(168,230,207,0.5)] sm:p-8">
              {/* Animated SVG Sanctuary Garden */}
              <svg
                viewBox="0 0 800 320"
                className="mx-auto w-full max-w-4xl"
                aria-label="Your growing virtual garden"
              >
                {/* Rainbow arc (unlocks at 380) */}
                {unlockedSet.has("rainbow-bridge") && (
                  <g opacity="0.65">
                    <path d="M120 270 A280 220 0 0 1 680 270" fill="none" stroke="#FFB49A" strokeWidth="14" />
                    <path d="M138 270 A262 204 0 0 1 662 270" fill="none" stroke="#FFD66B" strokeWidth="14" />
                    <path d="M156 270 A244 188 0 0 1 644 270" fill="none" stroke="#A8E6CF" strokeWidth="14" />
                    <path d="M174 270 A226 172 0 0 1 626 270" fill="none" stroke="#A9DDF5" strokeWidth="14" />
                    <path d="M192 270 A208 156 0 0 1 608 270" fill="none" stroke="#B9A7F5" strokeWidth="14" />
                  </g>
                )}

                {/* Warm sun */}
                <circle cx="670" cy="70" r="34" fill="#FFD66B" opacity="0.9" />
                <circle cx="670" cy="70" r="48" fill="#FFD66B" opacity="0.25" />

                {/* Soft clouds */}
                <ellipse cx="180" cy="72" rx="48" ry="20" fill="#FFFCF7" opacity="0.9" />
                <ellipse cx="210" cy="60" rx="30" ry="18" fill="#FFFCF7" opacity="0.95" />
                <ellipse cx="470" cy="64" rx="42" ry="16" fill="#FFFCF7" opacity="0.85" />

                {/* Pastel rolling hills */}
                <path d="M0 245 Q220 185 450 240 T800 230 L800 320 L0 320 Z" fill="#C9F0DF" />
                <path d="M0 265 Q280 215 560 270 T800 255 L800 320 L0 320 Z" fill="#A8E6CF" />

                {/* Blossom Tree */}
                {unlockedSet.has("sakura-tree") && (
                  <g>
                    <rect x="556" y="160" width="18" height="90" rx="8" fill="#C99A86" />
                    <circle cx="565" cy="140" r="50" fill="#F6B6C8" />
                    <circle cx="525" cy="155" r="36" fill="#F9CAD8" />
                    <circle cx="605" cy="155" r="34" fill="#FFB49A" opacity="0.85" />
                  </g>
                )}

                {/* Mint fern */}
                {unlockedSet.has("mint-fern") && (
                  <g transform="translate(115, 225)">
                    <path d="M0 45 Q-22 10 -4 0 Q10 15 0 45 Z" fill="#6ECBA5" />
                    <path d="M0 45 Q24 8 8 0 Q-6 18 0 45 Z" fill="#82D8B5" />
                  </g>
                )}

                {/* Sunlit Daisy (always unlocked!) */}
                <g transform="translate(275, 220)">
                  <rect x="-3" y="0" width="6" height="45" rx="3" fill="#5CB68E" />
                  <circle cx="0" cy="-8" r="14" fill="#FFFCF7" />
                  <circle cx="-12" cy="0" r="12" fill="#FFFCF7" />
                  <circle cx="12" cy="0" r="12" fill="#FFFCF7" />
                  <circle cx="0" cy="8" r="12" fill="#FFFCF7" />
                  <circle cx="0" cy="0" r="9" fill="#FFD66B" />
                </g>

                {/* Peach Tulip */}
                {unlockedSet.has("peach-tulip") && (
                  <g transform="translate(365, 212)">
                    <rect x="-3" y="5" width="6" height="52" rx="3" fill="#5CB68E" />
                    <path d="M-18 10 Q-18 -20 0 -10 Q18 -20 18 10 Q0 24 -18 10 Z" fill="#FFB49A" />
                    <path d="M-8 10 Q0 -26 8 10 Z" fill="#FF7F87" opacity="0.7" />
                  </g>
                )}

                {/* Lavender Sprig */}
                {unlockedSet.has("lavender-sprig") && (
                  <g transform="translate(450, 200)">
                    <rect x="-2" y="10" width="4" height="60" rx="2" fill="#5CB68E" />
                    {[0, 12, 24, 36].map((y) => (
                      <React.Fragment key={y}>
                        <ellipse cx="-7" cy={y} rx="7" ry="4" fill="#B9A7F5" />
                        <ellipse cx="7" cy={y + 4} rx="7" ry="4" fill="#D0C3FA" />
                      </React.Fragment>
                    ))}
                  </g>
                )}

                {/* Sunflowers */}
                {unlockedSet.has("sunflower-patch") && (
                  <g transform="translate(650, 215)">
                    <rect x="-3" y="0" width="6" height="55" rx="3" fill="#5CB68E" />
                    <circle cx="0" cy="0" r="22" fill="#FFD66B" />
                    <circle cx="0" cy="0" r="10" fill="#9E6E4F" />
                  </g>
                )}

                {/* Butterflies */}
                {unlockedSet.has("butterflies") && (
                  <g>
                    <text x="315" y="135" fontSize="28">🦋</text>
                    <text x="480" y="110" fontSize="22">🦋</text>
                  </g>
                )}
              </svg>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white/80 px-5 py-4 backdrop-blur-md">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-[#22684B]">
                    Sanctuary Level {garden?.level ?? 1}
                  </p>
                  <p className="font-display text-2xl font-extrabold text-[#3A2E39]">
                    {points} Bloom Points
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 text-xs font-bold text-[#6C5B6E]">
                  <span className="rounded-full bg-[#FDEEF2] px-3 py-1">
                    {garden?.total_journals ?? 0} diary entries
                  </span>
                  <span className="rounded-full bg-[#FFF6D6] px-3 py-1">
                    {garden?.total_checkins ?? 0} check-ins
                  </span>
                  <span className="rounded-full bg-[#E8FBF4] px-3 py-1">
                    {garden?.total_selfcare ?? 0} self-care pauses
                  </span>
                </div>
              </div>
            </div>

            {/* Unlock Catalog */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {GARDEN_UNLOCKS.map((u) => {
                const isUnlocked = unlockedSet.has(u.id);
                return (
                  <div
                    key={u.id}
                    className={cn(
                      "rounded-3xl border p-4 transition",
                      isUnlocked
                        ? "border-white bg-white/90 shadow-xs"
                        : "border-dashed border-[#E8DDF9] bg-white/45 opacity-75"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className={cn("text-3xl", !isUnlocked && "grayscale opacity-60")}>
                        {u.emoji}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                          isUnlocked
                            ? "bg-[#E8FBF4] text-[#22684B]"
                            : "bg-[#F2EEFD] text-[#5A4485]"
                        )}
                      >
                        {isUnlocked ? "Bloomed" : `${u.minPoints} pts`}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-sm font-extrabold text-[#3A2E39]">
                      {u.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#6C5B6E]">{u.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. LITTLE JOY / UNSENT BOX / SAFE SPACE */}
        {(tab === "joy" || tab === "unsent-box" || tab === "safe-space") && (
          <div className="space-y-5">
            {tab === "safe-space" && favoriteAffirmationIds.length > 0 && (
              <div className="rounded-[28px] border border-white bg-gradient-to-r from-[#FDEEF2] to-[#F2EEFD] p-5">
                <p className="text-xs font-bold text-[#8B3651]">💗 Your Daily Anchor</p>
                <p className="mt-1 font-display text-lg font-extrabold text-[#3A2E39]">
                  “{dailyAffirmation.text}”
                </p>
              </div>
            )}

            {filteredMemories.length === 0 ? (
              <div className="pastel-card rounded-[32px] p-12 text-center">
                <span className="text-4xl">
                  {tab === "joy" ? "🌻" : tab === "unsent-box" ? "💌" : "🫧"}
                </span>
                <h3 className="mt-3 font-display text-xl font-extrabold text-[#3A2E39]">
                  {tab === "joy"
                    ? "Start collecting tiny sparks of joy"
                    : tab === "unsent-box"
                      ? "A private place for words you never need to send"
                      : "Gather your comforting reminders & photos"}
                </h3>
                <button
                  onClick={() => setComposerOpen(true)}
                  className="btn-primary-gradient mt-5 rounded-full px-6 py-3 text-sm font-extrabold"
                >
                  Add First Note
                </button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredMemories.map((m) => (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="pastel-card rounded-[28px] p-5"
                  >
                    {m.photo_url && (
                      <img
                        src={m.photo_url}
                        alt={m.title}
                        className="mb-3 h-40 w-full rounded-2xl object-cover"
                      />
                    )}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded-full bg-[#FFF6D6] px-2.5 py-0.5 text-[10px] font-bold capitalize text-[#7B5400]">
                          {m.category}
                        </span>
                        <h3 className="mt-2 font-display text-base font-extrabold text-[#3A2E39]">
                          {m.title}
                        </h3>
                      </div>
                      <button
                        onClick={() => deleteMemory(m.id)}
                        className="rounded-xl p-1.5 text-[#938196] hover:bg-[#FFE8EA] hover:text-[#8F2730]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#6C5B6E]">
                      {m.content}
                    </p>
                    <div className="mt-3 flex items-center justify-between text-[10px] font-semibold text-[#938196]">
                      <span>{formatFriendlyDate(m.created_at)}</span>
                      {m.is_favorite && <Heart className="h-3.5 w-3.5 fill-[#FF7F87] text-[#FF7F87]" />}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. EMOTION DISCOVERY WHEEL */}
        {tab === "wheel" && (
          <div className="pastel-card rounded-[32px] p-6 sm:p-8">
            <h2 className="font-display text-2xl font-extrabold text-[#3A2E39]">
              Emotion Discovery Wheel 🎨
            </h2>
            <p className="mt-1 text-sm text-[#6C5B6E]">
              Tap a core emotional family to find gentler, more exact words for complicated feelings.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {EMOTION_WHEEL.map((group, idx) => {
                const active = idx === selectedCoreIdx;
                return (
                  <button
                    key={group.core}
                    onClick={() => {
                      setSelectedCoreIdx(idx);
                      setSelectedNuance(null);
                    }}
                    className={cn(
                      "rounded-3xl border p-5 text-left transition",
                      active ? "scale-[1.02] shadow-md ring-2 ring-[#3A2E39]/15" : "hover:-translate-y-0.5"
                    )}
                    style={{ backgroundColor: group.bg, borderColor: group.color }}
                  >
                    <p className="font-display text-base font-extrabold text-[#3A2E39]">
                      {group.core}
                    </p>
                    <p className="mt-1 text-xs text-[#6C5B6E]">
                      {group.nuances.slice(0, 3).join(" · ")}...
                    </p>
                  </button>
                );
              })}
            </div>

            <div
              className="mt-6 rounded-3xl border border-white p-6"
              style={{ backgroundColor: EMOTION_WHEEL[selectedCoreIdx].bg }}
            >
              <p className="text-xs font-extrabold uppercase tracking-wide text-[#6C5B6E]">
                Inside “{EMOTION_WHEEL[selectedCoreIdx].core}”
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {EMOTION_WHEEL[selectedCoreIdx].nuances.map((n) => (
                  <button
                    key={n}
                    onClick={() => setSelectedNuance(n)}
                    className={cn(
                      "rounded-full bg-white px-4 py-2 text-sm font-bold text-[#3A2E39] shadow-xs transition hover:scale-105",
                      selectedNuance === n && "ring-2 ring-[#3A2E39]/30"
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
              {selectedNuance && (
                <div className="mt-5 rounded-2xl bg-white/90 p-4 text-sm text-[#3A2E39]">
                  Feeling <strong>{selectedNuance}</strong> is completely valid. Putting an exact name to it often takes a little weight off your shoulders.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add Memory / Unsent Note Modal */}
      {composerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3A2E39]/30 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveMemory}
            className="w-full max-w-lg rounded-[32px] border border-white bg-[#FFFCF7] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-extrabold text-[#3A2E39]">
                {tab === "unsent-box"
                  ? "Write an Unsent Note 💌"
                  : tab === "safe-space"
                    ? "Add to My Safe Space 🫧"
                    : "Save a Little Joy 🌻"}
              </h3>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="rounded-full bg-[#F5F0FA] p-2 text-[#6C5B6E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <input
                type="text"
                value={memTitle}
                onChange={(e) => setMemTitle(e.target.value)}
                placeholder="Title..."
                className="w-full rounded-2xl border border-[#E8DDF9] bg-white px-4 py-3 text-sm outline-none"
              />
              <select
                value={memCategory}
                onChange={(e) => setMemCategory(e.target.value)}
                className="w-full rounded-2xl border border-[#E8DDF9] bg-white px-4 py-2.5 text-sm outline-none"
              >
                <option value="memory">Memory</option>
                <option value="compliment">Compliment</option>
                <option value="achievement">Achievement</option>
                <option value="reminder">Comforting Reminder</option>
                <option value="unsent">Unsent Message</option>
              </select>
              <textarea
                rows={4}
                required
                value={memContent}
                onChange={(e) => setMemContent(e.target.value)}
                placeholder="Write softly here..."
                className="w-full rounded-2xl border border-[#E8DDF9] bg-white px-4 py-3 text-sm outline-none"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#F2EEFD] px-4 py-2 text-xs font-bold text-[#5A4485]">
                <ImagePlus className="h-4 w-4" />
                {memPhoto ? "Change photo" : "Attach photo (optional)"}
                <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
              </label>
              {memPhoto && (
                <img src={memPhoto} alt="Preview" className="h-24 w-24 rounded-2xl object-cover" />
              )}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="rounded-full px-4 py-2 text-xs font-bold text-[#6C5B6E]"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary-gradient rounded-full px-6 py-2.5 text-xs font-extrabold">
                Save Safely
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}

export default function GardenPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-[#6C5B6E]">
          Opening your garden...
        </div>
      }
    >
      <GardenPageInner />
    </Suspense>
  );
}
