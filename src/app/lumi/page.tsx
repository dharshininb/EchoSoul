"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Plus,
  Search,
  Trash2,
  Mic,
  MicOff,
  History,
  X,
  ShieldAlert,
  Sparkles,
  Brain,
  ExternalLink,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useEchoSoul } from "@/components/providers/EchoSoulProvider";
import {
  CONVERSATION_STARTERS,
  CRISIS_RESOURCES,
  LUMI_MODES,
  LUMI_STYLES,
} from "@/lib/constants";
import { LumiMode } from "@/types";
import { cn, formatFriendlyDate } from "@/lib/utils";

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function LumiChatInner() {
  const params = useSearchParams();
  const initialStarter = params.get("starter") ?? "";
  const initialMode = params.get("mode") as LumiMode | null;

  const {
    profile,
    preferences,
    conversations,
    messages,
    moodCheckins,
    updatePreferences,
    createConversation,
    updateConversation,
    deleteConversation,
    addMessage,
    notify,
  } = useEchoSoul();

  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [mode, setMode] = useState<LumiMode>(
    initialMode && LUMI_MODES.some((m) => m.id === initialMode)
      ? initialMode
      : preferences?.default_lumi_mode ?? "listening"
  );
  const [input, setInput] = useState(initialStarter);
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [safetyModalOpen, setSafetyModalOpen] = useState(false);
  const [aiStatus, setAiStatus] = useState<{ configured: boolean; provider: string } | null>(null);
  const [listeningVoice, setListeningVoice] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  // Fetch server-side AI configuration status (never exposes secrets)
  useEffect(() => {
    fetch("/api/lumi")
      .then((r) => r.json())
      .then((d) => setAiStatus({ configured: Boolean(d.configured), provider: d.provider ?? "demo" }))
      .catch(() => setAiStatus({ configured: false, provider: "demo" }));
  }, []);

  // Select most recent conversation if present
  useEffect(() => {
    if (!activeConvId && conversations.length > 0 && !initialStarter) {
      setActiveConvId(conversations[0].id);
      setMode(conversations[0].mode);
    }
  }, [activeConvId, conversations, initialStarter]);

  const activeMessages = useMemo(
    () => messages.filter((m) => m.conversation_id === activeConvId),
    [activeConvId, messages]
  );

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => {
      if (c.title.toLowerCase().includes(q)) return true;
      return messages.some(
        (m) => m.conversation_id === c.id && m.content.toLowerCase().includes(q)
      );
    });
  }, [conversations, messages, searchQuery]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length, sending]);

  const recentMoodSummary = useMemo(() => {
    const latest = moodCheckins[0];
    if (!latest) return undefined;
    return `${latest.emotions.join(", ")} (intensity ${latest.intensity}/10)${
      latest.reason ? ` because ${latest.reason}` : ""
    }`;
  }, [moodCheckins]);

  const handleNewChat = async () => {
    setActiveConvId(null);
    setInput("");
    setHistoryOpen(false);
  };

  const handleModeSwitch = async (nextMode: LumiMode) => {
    setMode(nextMode);
    if (activeConvId) {
      await updateConversation(activeConvId, { mode: nextMode });
    }
    notify(`Switched to ${LUMI_MODES.find((m) => m.id === nextMode)?.label}`, "info");
  };

  const toggleVoiceInput = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!SpeechRec) {
      notify("Voice input isn't supported in this browser.", "info");
      return;
    }
    if (listeningVoice) {
      recognitionRef.current?.stop();
      setListeningVoice(false);
      return;
    }
    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript ?? "";
      if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    rec.onerror = () => setListeningVoice(false);
    rec.onend = () => setListeningVoice(false);
    recognitionRef.current = rec;
    setListeningVoice(true);
    rec.start();
  };

  const sendMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || sending) return;
    setSending(true);
    setInput("");

    try {
      let convId = activeConvId;
      if (!convId) {
        const title = trimmed.length > 42 ? `${trimmed.slice(0, 42)}…` : trimmed;
        const created = await createConversation(mode, title);
        if (!created) return;
        convId = created.id;
        setActiveConvId(convId);
      }

      const userMsg = await addMessage({
        conversation_id: convId,
        role: "user",
        content: trimmed,
        mode,
      });

      const historyPayload = [
        ...messages
          .filter((m) => m.conversation_id === convId)
          .slice(-12)
          .map((m) => ({
            role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
            content: m.content,
          })),
        { role: "user" as const, content: userMsg?.content ?? trimmed },
      ];

      const res = await fetch("/api/lumi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: historyPayload,
          mode,
          style: preferences?.lumi_style ?? "soft",
          userName: profile?.display_name,
          memoryEnabled: preferences?.ai_memory_enabled ?? true,
          recentMoodSummary,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        notify(data.error ?? "Lumi couldn't respond right now.", "error");
        return;
      }

      await addMessage({
        conversation_id: convId,
        role: "assistant",
        content: data.reply,
        mode,
        source_provider: data.provider,
        is_safety_message: Boolean(data.isSafetyMessage),
      });

      if (data.isSafetyMessage) {
        setSafetyModalOpen(true);
      }
    } catch {
      notify("Connection hiccup—please try sending that again.", "error");
    } finally {
      setSending(false);
    }
  };

  const activeModeObj = LUMI_MODES.find((m) => m.id === mode) ?? LUMI_MODES[0];
  const styleLabel =
    LUMI_STYLES.find((s) => s.id === (preferences?.lumi_style ?? "soft"))?.label ??
    "Soft and gentle";

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-center justify-between">
        <span className="font-display text-sm font-extrabold text-[#3A2E39]">
          Past Conversations
        </span>
        <button
          onClick={handleNewChat}
          className="inline-flex items-center gap-1 rounded-full bg-[#F2EEFD] px-3 py-1.5 text-xs font-bold text-[#5A4485] transition hover:bg-[#E5DCFC]"
        >
          <Plus className="h-3.5 w-3.5" /> New
        </button>
      </div>

      <div className="relative mb-3">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#938196]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search chats..."
          className="w-full rounded-2xl border border-[#E8DDF9] bg-white/90 py-2 pr-3 pl-9 text-xs text-[#3A2E39] outline-none focus:border-[#B9A7F5]"
        />
      </div>

      <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
        {filteredConversations.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#938196]">
            No conversations yet. Start gently whenever you&apos;re ready.
          </p>
        ) : (
          filteredConversations.map((c) => {
            const active = c.id === activeConvId;
            const modeIcon = LUMI_MODES.find((m) => m.id === c.mode)?.emoji ?? "💬";
            return (
              <div
                key={c.id}
                onClick={() => {
                  setActiveConvId(c.id);
                  setMode(c.mode);
                  setHistoryOpen(false);
                }}
                className={cn(
                  "group flex cursor-pointer items-center gap-2.5 rounded-2xl px-3 py-2.5 transition",
                  active
                    ? "bg-white shadow-sm ring-1 ring-[#E8DDF9]"
                    : "hover:bg-white/60"
                )}
              >
                <span className="text-base">{modeIcon}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-[#3A2E39]">{c.title}</p>
                  <p className="truncate text-[10px] text-[#938196]">
                    {formatFriendlyDate(c.updated_at)}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteConversation(c.id);
                    if (activeConvId === c.id) setActiveConvId(null);
                  }}
                  title="Delete conversation"
                  className="rounded-lg p-1 text-[#938196] opacity-70 transition hover:bg-[#FFE8EA] hover:text-[#8F2730] hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <AppShell fullBleed>
      <div className="flex h-[calc(100dvh-64px)] lg:h-screen">
        {/* Desktop Conversation Sidebar */}
        <div className="hidden w-[270px] shrink-0 flex-col border-r border-white/70 bg-[#FFFCF7]/72 p-4 backdrop-blur-lg md:flex">
          {sidebarContent}
        </div>

        {/* Main Chat Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Chat Top Bar */}
          <div className="border-b border-white/75 bg-[#FFFCF7]/84 px-4 py-3 backdrop-blur-xl sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/images/lumi-avatar.jpg"
                  alt="Lumi"
                  className="h-11 w-11 rounded-2xl object-cover shadow-sm ring-2 ring-white"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="font-display text-lg font-extrabold text-[#3A2E39]">
                      Lumi
                    </h1>
                    {aiStatus && (
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                          aiStatus.configured
                            ? "bg-[#E8FBF4] text-[#22684B]"
                            : "bg-[#FFF6D6] text-[#7B5400]"
                        )}
                      >
                        {aiStatus.configured
                          ? `Live AI · ${aiStatus.provider}`
                          : "Demo Mode (connect API key for live AI)"}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-medium text-[#938196]">
                    AI emotional companion · {styleLabel} · Not a therapist
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    updatePreferences({
                      ai_memory_enabled: !(preferences?.ai_memory_enabled ?? true),
                    })
                  }
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition",
                    preferences?.ai_memory_enabled ?? true
                      ? "bg-[#F2EEFD] text-[#5A4485]"
                      : "bg-[#F5F2F8] text-[#938196]"
                  )}
                  title="Control whether Lumi references conversation & mood context"
                >
                  <Brain className="h-3.5 w-3.5" />
                  Memory {(preferences?.ai_memory_enabled ?? true) ? "On" : "Off"}
                </button>
                <button
                  onClick={() => setSafetyModalOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#FFE8EA] px-3 py-1.5 text-[11px] font-bold text-[#8F2730] transition hover:bg-[#FFD8DC]"
                  title="Crisis & support resources"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Support
                </button>
                <button
                  onClick={() => setHistoryOpen(true)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#5A4485] shadow-xs md:hidden"
                  aria-label="Conversation history"
                >
                  <History className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 6 Mode Switcher */}
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {LUMI_MODES.map((m) => {
                const active = m.id === mode;
                return (
                  <button
                    key={m.id}
                    onClick={() => handleModeSwitch(m.id)}
                    title={m.shortDesc}
                    className={cn(
                      "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition",
                      active
                        ? "shadow-sm ring-2 ring-[#3A2E39]/10"
                        : "border-transparent bg-white/75 text-[#6C5B6E] hover:bg-white"
                    )}
                    style={
                      active
                        ? { backgroundColor: m.bg, borderColor: m.color, color: "#3A2E39" }
                        : undefined
                    }
                  >
                    {m.emoji} {m.label.replace(" Mode", "")}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
            <div className="mx-auto max-w-3xl space-y-4">
              {activeMessages.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="py-6 text-center"
                >
                  <img
                    src="/images/lumi-avatar.jpg"
                    alt="Lumi"
                    className="mx-auto h-28 w-28 rounded-full object-cover shadow-xl ring-4 ring-white animate-float-gentle"
                  />
                  <h2 className="mt-5 font-display text-2xl font-extrabold text-[#3A2E39] sm:text-3xl">
                    Hi {profile?.display_name || "friend"} 💗
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#6C5B6E]">
                    Right now I&apos;m in{" "}
                    <strong className="text-[#3A2E39]">
                      {activeModeObj.emoji} {activeModeObj.label}
                    </strong>{" "}
                    — {activeModeObj.shortDesc.toLowerCase()} Share whatever is sitting in your heart.
                  </p>

                  {/* 10 Conversation Starters */}
                  <div className="mt-7 flex flex-wrap justify-center gap-2">
                    {CONVERSATION_STARTERS.map((starter) => (
                      <button
                        key={starter}
                        onClick={() => sendMessage(starter)}
                        className="rounded-full border border-white bg-white/88 px-4 py-2 text-xs font-semibold text-[#5A4485] shadow-xs transition hover:-translate-y-0.5 hover:bg-[#F2EEFD]"
                      >
                        {starter}
                      </button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                activeMessages.map((msg) => {
                  const isUser = msg.role === "user";
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "flex items-end gap-2.5",
                        isUser ? "justify-end" : "justify-start"
                      )}
                    >
                      {!isUser && (
                        <img
                          src="/images/lumi-avatar.jpg"
                          alt="Lumi"
                          className="h-8 w-8 shrink-0 rounded-full object-cover ring-2 ring-white"
                        />
                      )}
                      <div
                        className={cn(
                          "max-w-[84%] rounded-3xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap shadow-xs sm:max-w-[75%]",
                          isUser
                            ? "rounded-br-lg bg-gradient-to-br from-[#FFE0D4] via-[#FDE6EE] to-[#EDE5FD] text-[#3A2E39]"
                            : msg.is_safety_message
                              ? "rounded-bl-lg border border-[#FFB0B5] bg-[#FFF2F3] text-[#3A2E39]"
                              : "rounded-bl-lg border border-white bg-white/95 text-[#3A2E39]"
                        )}
                      >
                        {msg.content}
                        <div className="mt-1.5 flex items-center gap-2 text-[10px] font-medium text-[#938196]">
                          <span>{formatFriendlyDate(msg.created_at)}</span>
                          {!isUser && msg.source_provider === "demo" && !msg.is_safety_message && (
                            <span className="rounded-full bg-[#FFF6D6] px-1.5 py-0.5 text-[9px] font-bold text-[#7B5400]">
                              demo
                            </span>
                          )}
                          {!isUser && msg.is_safety_message && (
                            <button
                              onClick={() => setSafetyModalOpen(true)}
                              className="font-bold text-[#8F2730] underline"
                            >
                              View helplines
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}

              {sending && (
                <div className="flex items-end gap-2.5">
                  <img
                    src="/images/lumi-avatar.jpg"
                    alt="Lumi thinking"
                    className="h-8 w-8 rounded-full object-cover ring-2 ring-white"
                  />
                  <div className="flex items-center gap-1.5 rounded-3xl rounded-bl-lg border border-white bg-white px-4 py-3 shadow-xs">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#B9A7F5] [animation-delay:0ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#F6B6C8] [animation-delay:150ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#FFB49A] [animation-delay:300ms]" />
                    <span className="ml-1.5 text-xs font-medium text-[#938196]">
                      Lumi is listening...
                    </span>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          </div>

          {/* Composer */}
          <div className="border-t border-white/80 bg-[#FFFCF7]/88 px-4 py-3 backdrop-blur-xl sm:px-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="mx-auto flex max-w-3xl items-end gap-2.5"
            >
              <button
                type="button"
                onClick={toggleVoiceInput}
                title={listeningVoice ? "Stop voice input" : "Voice input"}
                className={cn(
                  "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition",
                  listeningVoice
                    ? "bg-[#FF7F87] text-white animate-pulse"
                    : "bg-[#F2EEFD] text-[#5A4485] hover:bg-[#E6DCFC]"
                )}
              >
                {listeningVoice ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>

              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Tell Lumi whatever is on your heart..."
                className="max-h-36 flex-1 resize-none rounded-2xl border border-[#E8DDF9] bg-white px-4 py-3 text-sm text-[#3A2E39] outline-none transition focus:border-[#B9A7F5] focus:ring-4 focus:ring-[#B9A7F5]/20"
              />

              <button
                type="submit"
                disabled={!input.trim() || sending}
                className="btn-primary-gradient flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl disabled:opacity-45"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            <p className="mx-auto mt-1.5 flex max-w-3xl items-center justify-center gap-1 text-[10px] font-medium text-[#938196]">
              <Sparkles className="h-3 w-3 text-[#B9A7F5]" />
              Lumi is an AI companion designed for warm reflection—not human therapy or crisis care.
            </p>
          </div>
        </div>
      </div>

      {/* Mobile Conversation History Sheet */}
      <AnimatePresence>
        {historyOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setHistoryOpen(false)}
            className="fixed inset-0 z-50 bg-[#3A2E39]/25 backdrop-blur-xs md:hidden"
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-y-0 left-0 w-72 bg-[#FFFCF7] p-4 shadow-2xl"
            >
              <div className="mb-2 flex justify-end">
                <button
                  onClick={() => setHistoryOpen(false)}
                  className="rounded-xl bg-[#F2EEFD] p-1.5 text-[#5A4485]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {sidebarContent}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Crisis / Real-World Support Modal */}
      <AnimatePresence>
        {safetyModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSafetyModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#3A2E39]/30 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-[32px] border border-white bg-[#FFFCF7] p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-extrabold text-[#3A2E39]">
                    You deserve real human care 💗
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#6C5B6E]">
                    If you&apos;re feeling overwhelmed, unsafe, or thinking about hurting yourself, please reach out to someone you trust or a free, confidential helpline right away.
                  </p>
                </div>
                <button
                  onClick={() => setSafetyModalOpen(false)}
                  className="rounded-full bg-[#F5F2F8] p-2 text-[#6C5B6E]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 space-y-2.5">
                {CRISIS_RESOURCES.map((r) => (
                  <a
                    key={r.label}
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-2xl border border-[#F5E8EF] bg-[#FFF8EF] p-3.5 transition hover:border-[#F6B6C8]"
                  >
                    <div>
                      <p className="text-[11px] font-bold text-[#8B3651]">{r.region}</p>
                      <p className="text-sm font-extrabold text-[#3A2E39]">{r.label}</p>
                      <p className="text-xs text-[#6C5B6E]">{r.contact}</p>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-[#938196]" />
                  </a>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}

export default function LumiPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-[#6C5B6E]">
          Opening Lumi...
        </div>
      }
    >
      <LumiChatInner />
    </Suspense>
  );
}
