"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Download,
  Trash2,
  ShieldCheck,
  Bell,
  Palette,
  MessageCircleHeart,
  ImagePlus,
  AlertTriangle,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useEchoSoul } from "@/components/providers/EchoSoulProvider";
import { AVATAR_EMOJIS, LUMI_STYLES, THEME_ACCENTS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function ProfilePage() {
  const router = useRouter();
  const {
    backendMode,
    profile,
    preferences,
    notifications,
    updateProfile,
    updatePreferences,
    updateNotifications,
    exportUserData,
    clearAllConversations,
    deleteAccount,
    notify,
  } = useEchoSoul();

  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name);
      setBio(profile.bio);
    }
  }, [profile]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      notify("Profile photo should be under 2 MB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateProfile({ avatar_url: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#3A2E39]">
            My Profile &amp; Settings 🌸
          </h1>
          <p className="mt-1 text-sm text-[#6C5B6E]">
            Personalize your sanctuary, Lumi&apos;s voice, gentle reminders, and privacy controls.
          </p>
        </div>

        {/* Profile Card */}
        <section className="pastel-card rounded-[32px] p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-5">
            <div className="relative">
              <div className="flex h-24 w-24 items-center justify-center rounded-[28px] bg-gradient-to-br from-[#FDEEF2] to-[#F2EEFD] text-5xl shadow-md ring-4 ring-white">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.display_name}
                    className="h-full w-full rounded-[28px] object-cover"
                  />
                ) : (
                  profile?.avatar_emoji || "🌸"
                )}
              </div>
              <label className="absolute -right-2 -bottom-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-[#5A4485] shadow-md hover:bg-[#F2EEFD]">
                <ImagePlus className="h-4 w-4" />
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>
            </div>
            <div className="flex-1">
              <p className="font-display text-2xl font-extrabold text-[#3A2E39]">
                {profile?.display_name}
              </p>
              <p className="text-sm text-[#938196]">{profile?.email}</p>
              <span className="mt-2 inline-block rounded-full bg-[#FFF6D6] px-3 py-0.5 text-[11px] font-bold text-[#7B5400]">
                {backendMode === "supabase" ? "Connected to Supabase" : "Local Sanctuary Mode"}
              </span>
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-xs font-bold text-[#6C5B6E]">Or choose an emoji avatar:</p>
            <div className="flex flex-wrap gap-2">
              {AVATAR_EMOJIS.map((em) => (
                <button
                  key={em}
                  onClick={() => updateProfile({ avatar_emoji: em, avatar_url: null })}
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFF8EF] text-xl transition hover:scale-110",
                    !profile?.avatar_url && profile?.avatar_emoji === em && "ring-2 ring-[#B9A7F5] bg-[#F2EEFD]"
                  )}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#6C5B6E]">Display name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-2xl border border-[#E8DDF9] bg-white px-4 py-3 text-sm outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#6C5B6E]">Gentle bio</label>
              <input
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-2xl border border-[#E8DDF9] bg-white px-4 py-3 text-sm outline-none"
              />
            </div>
          </div>
          <button
            onClick={() => updateProfile({ display_name: displayName.trim() || "Beautiful Soul", bio })}
            className="btn-primary-gradient mt-4 rounded-full px-6 py-2.5 text-xs font-extrabold"
          >
            Save Personal Details
          </button>
        </section>

        {/* Lumi Communication Style + Theme */}
        <section className="grid gap-5 lg:grid-cols-2">
          <div className="pastel-card rounded-[32px] p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-[#3A2E39]">
              <MessageCircleHeart className="h-5 w-5 text-[#B9A7F5]" />
              Lumi Communication Style
            </h2>
            <div className="mt-4 space-y-2.5">
              {LUMI_STYLES.map((st) => {
                const active = preferences?.lumi_style === st.id;
                return (
                  <button
                    key={st.id}
                    onClick={() => {
                      updatePreferences({ lumi_style: st.id });
                      notify(`Lumi style set to ${st.label}`);
                    }}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition",
                      active
                        ? "border-[#B9A7F5] bg-[#F2EEFD]"
                        : "border-[#F2E9F7] bg-white hover:bg-[#FFF8EF]"
                    )}
                  >
                    <span className="text-xl">{st.emoji}</span>
                    <div>
                      <p className="text-sm font-bold text-[#3A2E39]">{st.label}</p>
                      <p className="text-xs text-[#6C5B6E]">{st.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pastel-card rounded-[32px] p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-[#3A2E39]">
              <Palette className="h-5 w-5 text-[#FFB49A]" />
              Sanctuary Theme Preferences
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {THEME_ACCENTS.map((t) => {
                const active = preferences?.theme_accent === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      updatePreferences({ theme_accent: t.id });
                      notify(`Theme updated to ${t.label}`);
                    }}
                    className={cn(
                      `rounded-2xl border bg-gradient-to-br ${t.gradient} p-4 text-left transition`,
                      active ? "border-[#3A2E39]/30 ring-2 ring-[#B9A7F5]" : "border-white"
                    )}
                  >
                    <div className="flex gap-1.5">
                      <span className="h-4 w-4 rounded-full" style={{ backgroundColor: t.primary }} />
                      <span className="h-4 w-4 rounded-full" style={{ backgroundColor: t.secondary }} />
                    </div>
                    <p className="mt-2 text-xs font-extrabold text-[#3A2E39]">{t.label}</p>
                  </button>
                );
              })}
            </div>

            <label className="mt-5 flex cursor-pointer items-center justify-between rounded-2xl bg-[#E9F6FC]/80 p-4 text-xs font-bold text-[#225B78]">
              <span>Default to Rainy Day Mode ☁️</span>
              <input
                type="checkbox"
                checked={preferences?.rainy_day_mode ?? false}
                onChange={(e) => updatePreferences({ rainy_day_mode: e.target.checked })}
                className="h-4 w-4 accent-[#7EAAD0]"
              />
            </label>
          </div>
        </section>

        {/* Notifications + Privacy & AI */}
        <section className="grid gap-5 lg:grid-cols-2">
          <div className="pastel-card rounded-[32px] p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-[#3A2E39]">
              <Bell className="h-5 w-5 text-[#FFD66B]" />
              Notification &amp; Reminder Settings
            </h2>
            <div className="mt-4 space-y-3 text-xs">
              <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-[#FFF8EF] p-3.5 font-bold text-[#3A2E39]">
                <span>Enable gentle reminders</span>
                <input
                  type="checkbox"
                  checked={notifications?.notifications_enabled ?? false}
                  onChange={(e) =>
                    updateNotifications({ notifications_enabled: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#B9A7F5]"
                />
              </label>

              {[
                {
                  key: "daily_checkin_enabled" as const,
                  timeKey: "daily_checkin_time" as const,
                  label: "Daily mood check-in",
                },
                {
                  key: "journaling_reminder_enabled" as const,
                  timeKey: "journaling_reminder_time" as const,
                  label: "Evening journaling",
                },
                {
                  key: "selfcare_reminder_enabled" as const,
                  timeKey: "selfcare_reminder_time" as const,
                  label: "Self-care pause",
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#F2E9F7] bg-white p-3.5"
                >
                  <label className="flex cursor-pointer items-center gap-2 font-bold text-[#3A2E39]">
                    <input
                      type="checkbox"
                      checked={notifications?.[item.key] ?? true}
                      onChange={(e) =>
                        updateNotifications({ [item.key]: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#B9A7F5]"
                    />
                    {item.label}
                  </label>
                  <input
                    type="time"
                    value={notifications?.[item.timeKey] ?? "09:00"}
                    onChange={(e) =>
                      updateNotifications({ [item.timeKey]: e.target.value })
                    }
                    className="rounded-xl border border-[#E8DDF9] px-2.5 py-1 font-semibold text-[#3A2E39]"
                  />
                </div>
              ))}

              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#F2E9F7] bg-white p-3.5 font-bold text-[#3A2E39]">
                <span>Future letter unlock reminders</span>
                <input
                  type="checkbox"
                  checked={notifications?.future_letters_enabled ?? true}
                  onChange={(e) =>
                    updateNotifications({ future_letters_enabled: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#B9A7F5]"
                />
              </label>
            </div>
          </div>

          <div className="pastel-card rounded-[32px] p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-[#3A2E39]">
              <ShieldCheck className="h-5 w-5 text-[#2E8568]" />
              Privacy &amp; AI Controls
            </h2>
            <div className="mt-4 space-y-3 text-xs">
              <label className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl bg-[#E8FBF4]/70 p-4">
                <div>
                  <p className="font-extrabold text-[#3A2E39]">Lumi Conversation Memory</p>
                  <p className="mt-0.5 text-[#6C5B6E]">
                    Allow Lumi to remember context inside conversations and your most recent mood.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences?.ai_memory_enabled ?? true}
                  onChange={(e) => updatePreferences({ ai_memory_enabled: e.target.checked })}
                  className="mt-1 h-4 w-4 accent-[#2E8568]"
                />
              </label>

              <label className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl bg-[#F2EEFD]/75 p-4">
                <div>
                  <p className="font-extrabold text-[#3A2E39]">AI Journal Analysis Consent</p>
                  <p className="mt-0.5 text-[#6C5B6E]">
                    Opt-in only. Private journal entries are never used to train external AI models.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences?.ai_journal_analysis_consent ?? false}
                  onChange={(e) =>
                    updatePreferences({ ai_journal_analysis_consent: e.target.checked })
                  }
                  className="mt-1 h-4 w-4 accent-[#B9A7F5]"
                />
              </label>

              <label className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl bg-[#FDEEF2]/70 p-4">
                <div>
                  <p className="font-extrabold text-[#3A2E39]">Private Journals by Default</p>
                  <p className="mt-0.5 text-[#6C5B6E]">
                    Keep all new diary entries locked to your private user account.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences?.journal_private_by_default ?? true}
                  onChange={(e) =>
                    updatePreferences({ journal_private_by_default: e.target.checked })
                  }
                  className="mt-1 h-4 w-4 accent-[#FF7F87]"
                />
              </label>
            </div>
          </div>
        </section>

        {/* Export & Danger Zone */}
        <section className="pastel-card rounded-[32px] p-6">
          <h2 className="font-display text-lg font-extrabold text-[#3A2E39]">
            Your Data &amp; Account
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={() => exportUserData("markdown")}
              className="inline-flex items-center gap-2 rounded-full bg-[#E8FBF4] px-5 py-2.5 text-xs font-extrabold text-[#22684B] hover:bg-[#D4F5E8]"
            >
              <Download className="h-4 w-4" /> Export Journal (Markdown)
            </button>
            <button
              onClick={() => exportUserData("json")}
              className="inline-flex items-center gap-2 rounded-full bg-[#E9F6FC] px-5 py-2.5 text-xs font-extrabold text-[#225B78] hover:bg-[#D5EEF9]"
            >
              <Download className="h-4 w-4" /> Export All Data (JSON)
            </button>
            <button
              onClick={clearAllConversations}
              className="inline-flex items-center gap-2 rounded-full bg-[#FFF6D6] px-5 py-2.5 text-xs font-extrabold text-[#7B5400] hover:bg-[#FFEFA8]"
            >
              <Trash2 className="h-4 w-4" /> Delete Conversation History
            </button>
            <button
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#FFE8EA] px-5 py-2.5 text-xs font-extrabold text-[#8F2730] hover:bg-[#FFD6DA]"
            >
              <AlertTriangle className="h-4 w-4" /> Delete Account
            </button>
          </div>
        </section>
      </div>

      {/* Confirm Account Delete Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3A2E39]/35 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-[32px] border border-white bg-[#FFFCF7] p-6 shadow-2xl">
            <h3 className="font-display text-xl font-extrabold text-[#8F2730]">
              Delete your EchoSoul account?
            </h3>
            <p className="mt-2 text-sm text-[#6C5B6E]">
              This permanently removes your profile, diary entries, mood history, letters, and conversations. Consider exporting a backup first.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setConfirmDelete(false)}
                className="rounded-full bg-[#F5F0FA] px-5 py-2.5 text-xs font-bold text-[#3A2E39]"
              >
                Keep My Sanctuary
              </button>
              <button
                onClick={async () => {
                  await deleteAccount();
                  setConfirmDelete(false);
                  router.push("/");
                }}
                className="rounded-full bg-[#FF7F87] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#F26B74]"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
