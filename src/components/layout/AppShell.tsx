"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  MessageCircleHeart,
  BookHeart,
  BarChart3,
  Sparkles,
  Leaf,
  Flower2,
  UserRound,
  CloudRain,
  Menu,
  X,
  LogOut,
  Heart,
} from "lucide-react";
import { useEchoSoul } from "@/components/providers/EchoSoulProvider";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/home", label: "Home", icon: Home, accent: "#FFB49A", soft: "#FFF0EA" },
  { href: "/lumi", label: "Talk to Lumi", icon: MessageCircleHeart, accent: "#B9A7F5", soft: "#F2EEFD" },
  { href: "/diary", label: "My Diary", icon: BookHeart, accent: "#F6B6C8", soft: "#FDEEF2" },
  { href: "/mood", label: "Mood Tracker", icon: BarChart3, accent: "#FFD66B", soft: "#FFF6D6" },
  { href: "/insights", label: "Emotional Insights", icon: Sparkles, accent: "#A9DDF5", soft: "#E9F6FC" },
  { href: "/self-care", label: "Self-Care", icon: Leaf, accent: "#A8E6CF", soft: "#E8FBF4" },
  { href: "/garden", label: "Growth Garden", icon: Flower2, accent: "#F6B6C8", soft: "#FDEEF2" },
  { href: "/profile", label: "My Profile", icon: UserRound, accent: "#B9A7F5", soft: "#F2EEFD" },
];

const MOBILE_BAR = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/lumi", label: "Lumi", icon: MessageCircleHeart },
  { href: "/diary", label: "Diary", icon: BookHeart },
  { href: "/mood", label: "Mood", icon: BarChart3 },
];

export function AppShell({
  children,
  fullBleed = false,
}: {
  children: React.ReactNode;
  fullBleed?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    ready,
    isAuthenticated,
    backendMode,
    profile,
    preferences,
    updatePreferences,
    signOut,
    enterDemoSanctuary,
  } = useEchoSoul();
  const [moreOpen, setMoreOpen] = useState(false);

  const rainyMode = preferences?.rainy_day_mode ?? false;

  const toggleRainy = () => {
    updatePreferences({ rainy_day_mode: !rainyMode });
  };

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <img
            src="/images/lumi-avatar.jpg"
            alt="Lumi"
            className="h-20 w-20 rounded-full object-cover shadow-lg animate-float-gentle ring-4 ring-white/80"
          />
          <p className="font-display text-lg font-bold text-[#6C5B6E]">
            Preparing your little safe space...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-12">
        <div className="pastel-card max-w-md rounded-[32px] p-8 text-center">
          <img
            src="/images/lumi-avatar.jpg"
            alt="Lumi"
            className="mx-auto h-24 w-24 rounded-full object-cover shadow-md ring-4 ring-white"
          />
          <h1 className="mt-5 font-display text-2xl font-extrabold text-[#3A2E39]">
            Welcome to EchoSoul ♡
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6C5B6E]">
            Your private diary, mood tracker, and Lumi are waiting inside. Sign in or explore in Local Demo Mode right away.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              href="/auth?tab=signup"
              className="btn-primary-gradient rounded-2xl px-6 py-3.5 text-sm font-bold"
            >
              Start Your Journey
            </Link>
            <button
              onClick={async () => {
                await enterDemoSanctuary();
                router.push("/home");
              }}
              className="rounded-2xl border border-[#E8DDF9] bg-[#FFFCF7] px-6 py-3 text-sm font-semibold text-[#5A4485] transition hover:bg-[#F2EEFD]"
            >
              Try Demo Sanctuary (Local)
            </button>
            <Link
              href="/auth?tab=login"
              className="text-xs font-semibold text-[#8E74E6] hover:underline"
            >
              Already have an account? Sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full">
      {/* Gentle ambient rain lines when Rainy Day Mode is active */}
      {rainyMode && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => (
            <span
              key={i}
              className="absolute top-0 block h-10 w-[2px] rounded-full bg-gradient-to-b from-transparent via-[#A9DDF5]/60 to-transparent"
              style={{
                left: `${(i * 6 + 3) % 100}%`,
                animation: `rain-drop ${2.6 + (i % 4) * 0.6}s linear ${(i % 7) * 0.4}s infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="sticky top-0 z-20 hidden h-screen w-[264px] shrink-0 flex-col border-r border-white/70 bg-[#FFFCF7]/78 px-4 py-6 backdrop-blur-xl lg:flex">
        <Link href="/home" className="mb-6 flex items-center gap-3 px-2">
          <img
            src="/images/lumi-avatar.jpg"
            alt="EchoSoul logo"
            className="h-11 w-11 rounded-2xl object-cover shadow-sm ring-2 ring-white"
          />
          <div>
            <div className="flex items-center gap-1 font-display text-xl font-extrabold tracking-tight text-[#3A2E39]">
              EchoSoul <Heart className="h-4 w-4 fill-[#FF7F87] text-[#FF7F87]" />
            </div>
            <p className="text-[11px] font-medium text-[#938196]">Your little safe space</p>
          </div>
        </Link>

        <nav className="flex flex-1 flex-col gap-1.5 overflow-y-auto pr-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-all",
                  active
                    ? "bg-white text-[#3A2E39] shadow-[0_8px_20px_-8px_rgba(185,167,245,0.45)]"
                    : "text-[#6C5B6E] hover:bg-white/60 hover:text-[#3A2E39]"
                )}
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105"
                  style={{
                    backgroundColor: active ? item.soft : "rgba(255,255,255,0.65)",
                    color: active ? "#3A2E39" : "#6C5B6E",
                  }}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="truncate">{item.label}</span>
                {active && (
                  <span
                    className="ml-auto h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.accent }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 space-y-2.5 border-t border-[#E8DDF9]/70 pt-4">
          <button
            onClick={toggleRainy}
            className={cn(
              "flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-bold transition",
              rainyMode
                ? "bg-gradient-to-r from-[#E5F2FA] to-[#F2EEFD] text-[#4B3A8C] ring-1 ring-[#CFC2FA]"
                : "bg-[#FFF8EF] text-[#6C5B6E] hover:bg-[#F2EEFD]/70"
            )}
          >
            <span className="flex items-center gap-2">
              <CloudRain className="h-4 w-4 text-[#7EAAD0]" />
              Rainy Day Mode
            </span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px]",
                rainyMode ? "bg-[#B9A7F5] text-white" : "bg-[#E8DDF9] text-[#6C5B6E]"
              )}
            >
              {rainyMode ? "On" : "Off"}
            </span>
          </button>

          {backendMode === "local" && (
            <div className="rounded-2xl bg-[#FFF6D6]/85 px-3 py-2 text-[11px] font-medium text-[#7B5B00]">
              <span className="font-bold">Local Sanctuary Mode</span> — saved safely in this browser.
            </div>
          )}

          <div className="flex items-center gap-2.5 rounded-2xl bg-white/75 p-2.5">
            <Link
              href="/profile"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FDEEF2] to-[#F2EEFD] text-lg shadow-sm"
            >
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.display_name}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                profile?.avatar_emoji || "🌸"
              )}
            </Link>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-[#3A2E39]">
                {profile?.display_name}
              </p>
              <p className="truncate text-[10px] text-[#938196]">
                {profile?.email}
              </p>
            </div>
            <button
              onClick={async () => {
                await signOut();
                router.push("/");
              }}
              title="Sign out"
              className="rounded-xl p-1.5 text-[#938196] transition hover:bg-[#FFE8EA] hover:text-[#8F2730]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Compact Mobile Top Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/60 bg-[#FFFCF7]/82 px-4 py-3 backdrop-blur-xl lg:hidden">
          <Link href="/home" className="flex items-center gap-2.5">
            <img
              src="/images/lumi-avatar.jpg"
              alt="Lumi"
              className="h-9 w-9 rounded-xl object-cover ring-2 ring-white"
            />
            <span className="flex items-center gap-1 font-display text-lg font-extrabold text-[#3A2E39]">
              EchoSoul <Heart className="h-3.5 w-3.5 fill-[#FF7F87] text-[#FF7F87]" />
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleRainy}
              aria-label="Toggle Rainy Day Mode"
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl transition",
                rainyMode
                  ? "bg-[#E5F2FA] text-[#4B3A8C] ring-1 ring-[#A9DDF5]"
                  : "bg-white/80 text-[#6C5B6E]"
              )}
            >
              <CloudRain className="h-4 w-4" />
            </button>
            <button
              onClick={() => setMoreOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/80 text-[#3A2E39]"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </header>

        <main
          className={cn(
            "flex-1",
            fullBleed
              ? "pb-20 lg:pb-0"
              : "mx-auto w-full max-w-6xl px-4 py-6 pb-28 sm:px-6 lg:px-10 lg:py-8 lg:pb-12"
          )}
        >
          {rainyMode && !fullBleed && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#C5E7F8] bg-gradient-to-r from-[#E9F6FC]/90 via-[#F2EEFD]/90 to-[#FDEEF2]/90 px-5 py-3.5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="text-2xl">☁️</span>
                <div>
                  <p className="text-sm font-bold text-[#3A2E39]">
                    Rainy Day Mode is wrapping around you.
                  </p>
                  <p className="text-xs text-[#6C5B6E]">
                    Move slowly today. Even soft rain helps the garden grow.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/self-care"
                  className="rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-bold text-[#4B3A8C] shadow-sm hover:bg-white"
                >
                  Gentle grounding
                </Link>
                <Link
                  href="/lumi"
                  className="rounded-full bg-[#B9A7F5] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:brightness-105"
                >
                  Talk to Lumi
                </Link>
              </div>
            </div>
          )}

          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile navigation"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-white/80 bg-[#FFFCF7]/92 backdrop-blur-xl lg:hidden"
      >
        <div className="grid grid-cols-5 items-center px-2 py-2">
          {MOBILE_BAR.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-bold transition",
                  active ? "text-[#3A2E39]" : "text-[#938196]"
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-10 items-center justify-center rounded-full transition",
                    active && "bg-gradient-to-r from-[#FFE3DA] to-[#EDE5FD]"
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button
            onClick={() => setMoreOpen(true)}
            className="flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-bold text-[#938196]"
          >
            <span className="flex h-8 w-10 items-center justify-center rounded-full">
              <Menu className="h-[18px] w-[18px]" />
            </span>
            <span>More</span>
          </button>
        </div>
      </nav>

      {/* Mobile Drawer for Extra Sections */}
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#3A2E39]/25 backdrop-blur-xs lg:hidden"
            onClick={() => setMoreOpen(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-y-0 right-0 flex w-72 flex-col bg-[#FFFCF7] p-5 shadow-2xl"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="font-display text-lg font-extrabold text-[#3A2E39]">
                  Explore EchoSoul
                </span>
                <button
                  onClick={() => setMoreOpen(false)}
                  className="rounded-xl bg-[#FFF8EF] p-2 text-[#6C5B6E]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-1 flex-col gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMoreOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold",
                        active ? "bg-[#F2EEFD] text-[#3A2E39]" : "text-[#6C5B6E]"
                      )}
                    >
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-xl"
                        style={{ backgroundColor: item.soft }}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      {item.label}
                    </Link>
                  );
                })}
              </div>
              <button
                onClick={async () => {
                  setMoreOpen(false);
                  await signOut();
                  router.push("/");
                }}
                className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-[#FFE8EA] px-4 py-3 text-sm font-bold text-[#8F2730]"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
