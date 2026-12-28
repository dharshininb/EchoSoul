"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  PenLine,
  Search,
  Lock,
  Trash2,
  ImagePlus,
  Bold,
  Italic,
  Underline,
  List,
  Quote,
  Heading2,
  Maximize2,
  Minimize2,
  Sparkles,
  Mail,
  Calendar,
  Save,
  X,
  Unlock,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useEchoSoul } from "@/components/providers/EchoSoulProvider";
import {
  EMOTIONS,
  EMOTION_MAP,
  JOURNAL_PROMPTS,
  LETTER_TYPES,
} from "@/lib/constants";
import { EmotionId, JournalEntry, LetterType } from "@/types";
import { cn, formatFriendlyDate, sanitizeHtml, stripHtml, todayISO } from "@/lib/utils";

function DiaryPageInner() {
  const params = useSearchParams();
  const initialTab = params.get("tab") === "letters" ? "letters" : "journal";
  const initialWrite = params.get("write") === "1";
  const initialEntryId = params.get("entry");

  const {
    journalEntries,
    letters,
    saveJournalEntry,
    deleteJournalEntry,
    saveLetter,
    openLetter,
    deleteLetter,
    notify,
  } = useEchoSoul();

  const [tab, setTab] = useState<"journal" | "letters">(initialTab);

  // Journal editor state
  const [editingOpen, setEditingOpen] = useState(initialWrite);
  const [focusMode, setFocusMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [contentHtml, setContentHtml] = useState("");
  const [selectedEmotions, setSelectedEmotions] = useState<EmotionId[]>([]);
  const [promptUsed, setPromptUsed] = useState<string | null>(null);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [isPrivate, setIsPrivate] = useState(true);
  const [draftStatus, setDraftStatus] = useState<string>("");

  // Filters
  const [search, setSearch] = useState("");
  const [filterEmotion, setFilterEmotion] = useState<EmotionId | "all">("all");
  const [filterDate, setFilterDate] = useState("");

  // Letters state
  const [letterModal, setLetterModal] = useState(false);
  const [letterType, setLetterType] = useState<LetterType>("future-me");
  const [letterTitle, setLetterTitle] = useState("");
  const [letterRecipient, setLetterRecipient] = useState("");
  const [letterContent, setLetterContent] = useState("");
  const [letterUnlockDate, setLetterUnlockDate] = useState("");
  const [readingLetterId, setReadingLetterId] = useState<string | null>(null);

  const editorRef = useRef<HTMLDivElement | null>(null);
  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Open requested entry via URL query param
  useEffect(() => {
    if (initialEntryId) {
      const found = journalEntries.find((j) => j.id === initialEntryId);
      if (found) startEditing(found);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialEntryId]);

  const startNewEntry = (prompt?: string) => {
    setEditingId(null);
    setTitle("");
    setContentHtml("");
    setSelectedEmotions([]);
    setPromptUsed(prompt ?? null);
    setPhotoUrls([]);
    setIsPrivate(true);
    setDraftStatus("");
    setEditingOpen(true);
    setTimeout(() => {
      if (editorRef.current) editorRef.current.innerHTML = "";
    }, 30);
  };

  const startEditing = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setContentHtml(entry.content_html);
    setSelectedEmotions(entry.emotions);
    setPromptUsed(entry.prompt_used ?? null);
    setPhotoUrls(entry.photo_urls ?? []);
    setIsPrivate(entry.is_private);
    setDraftStatus(entry.is_draft ? "Draft loaded" : "");
    setEditingOpen(true);
    setTimeout(() => {
      if (editorRef.current) editorRef.current.innerHTML = sanitizeHtml(entry.content_html);
    }, 30);
  };

  // Gentle autosave draft after typing stops
  useEffect(() => {
    if (!editingOpen) return;
    if (!title.trim() && !stripHtml(contentHtml)) return;
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    setDraftStatus("Saving draft...");
    autosaveTimer.current = setTimeout(async () => {
      const saved = await saveJournalEntry({
        id: editingId ?? undefined,
        title: title || "Untitled draft",
        content_html: sanitizeHtml(contentHtml),
        content_text: stripHtml(contentHtml),
        emotions: selectedEmotions,
        prompt_used: promptUsed,
        photo_urls: photoUrls,
        is_private: isPrivate,
        is_draft: true,
      });
      if (saved && !editingId) setEditingId(saved.id);
      setDraftStatus("Draft autosaved");
    }, 1800);
    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, contentHtml, selectedEmotions, photoUrls, isPrivate]);

  const execFormat = (cmd: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    setContentHtml(editorRef.current?.innerHTML ?? "");
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Please choose an image file.", "error");
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      notify("Image should be smaller than 2.5 MB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoUrls((prev) => [...prev.slice(0, 3), reader.result as string]);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEntry = async (asDraft = false) => {
    const html = sanitizeHtml(editorRef.current?.innerHTML ?? contentHtml);
    const text = stripHtml(html);
    if (!title.trim() && !text) {
      notify("Write a line or add a title before saving.", "info");
      return;
    }
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    await saveJournalEntry({
      id: editingId ?? undefined,
      title: title || "Untitled reflection",
      content_html: html,
      content_text: text,
      emotions: selectedEmotions,
      prompt_used: promptUsed,
      photo_urls: photoUrls,
      is_private: isPrivate,
      is_draft: asDraft,
    });
    if (!asDraft) {
      setEditingOpen(false);
      setFocusMode(false);
    } else {
      setDraftStatus("Draft saved");
    }
  };

  const filteredEntries = useMemo(() => {
    return journalEntries.filter((entry) => {
      if (filterEmotion !== "all" && !entry.emotions.includes(filterEmotion)) return false;
      if (filterDate && !entry.recorded_at.startsWith(filterDate)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          entry.title.toLowerCase().includes(q) ||
          entry.content_text.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [journalEntries, filterEmotion, filterDate, search]);

  const handleCreateLetter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!letterContent.trim()) return;
    await saveLetter({
      letter_type: letterType,
      recipient_label: letterRecipient,
      title: letterTitle || LETTER_TYPES.find((l) => l.id === letterType)?.label || "Letter",
      content: letterContent,
      unlock_date: letterType === "future-me" ? letterUnlockDate || null : null,
    });
    setLetterModal(false);
    setLetterTitle("");
    setLetterRecipient("");
    setLetterContent("");
    setLetterUnlockDate("");
  };

  const readingLetter = letters.find((l) => l.id === readingLetterId) ?? null;

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-[#3A2E39]">
              My Emotional Diary 📖
            </h1>
            <p className="mt-1 text-sm text-[#6C5B6E]">
              A quiet, private space for your stories, feelings, and letters to yourself.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full bg-white/85 p-1 shadow-xs">
              <button
                onClick={() => setTab("journal")}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-bold transition",
                  tab === "journal" ? "bg-[#FDEEF2] text-[#8B3651]" : "text-[#6C5B6E]"
                )}
              >
                Diary ({journalEntries.length})
              </button>
              <button
                onClick={() => setTab("letters")}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-bold transition",
                  tab === "letters" ? "bg-[#F2EEFD] text-[#5A4485]" : "text-[#6C5B6E]"
                )}
              >
                Letters ({letters.length})
              </button>
            </div>
            {tab === "journal" ? (
              <button
                onClick={() => startNewEntry()}
                className="btn-primary-gradient inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold"
              >
                <PenLine className="h-4 w-4" /> New Entry
              </button>
            ) : (
              <button
                onClick={() => setLetterModal(true)}
                className="btn-primary-gradient inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold"
              >
                <Mail className="h-4 w-4" /> Write Letter
              </button>
            )}
          </div>
        </div>

        {tab === "journal" ? (
          <>
            {/* Journal Prompts Carousel */}
            <div className="pastel-card rounded-[28px] p-5">
              <div className="mb-3 flex items-center gap-2 text-xs font-extrabold text-[#8E74E6]">
                <Sparkles className="h-4 w-4" /> Gentle writing prompts (click to start)
              </div>
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {JOURNAL_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => startNewEntry(p)}
                    className="shrink-0 rounded-2xl border border-[#F5E8EF] bg-gradient-to-br from-[#FFFCF7] to-[#FDEEF2]/70 px-4 py-2.5 text-left text-xs font-bold text-[#3A2E39] transition hover:-translate-y-0.5 hover:border-[#F6B6C8]"
                  >
                    “{p}”
                  </button>
                ))}
              </div>
            </div>

            {/* Search & Filters */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#938196]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search entries by title or words..."
                  className="w-full rounded-2xl border border-white bg-white/90 py-2.5 pr-4 pl-10 text-sm text-[#3A2E39] shadow-xs outline-none focus:border-[#B9A7F5]"
                />
              </div>
              <select
                value={filterEmotion}
                onChange={(e) => setFilterEmotion(e.target.value as EmotionId | "all")}
                className="rounded-2xl border border-white bg-white/90 px-4 py-2.5 text-xs font-bold text-[#3A2E39] shadow-xs outline-none"
              >
                <option value="all">All emotions</option>
                {EMOTIONS.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.emoji} {e.label}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="rounded-2xl border border-white bg-white/90 px-4 py-2.5 text-xs font-bold text-[#3A2E39] shadow-xs outline-none"
              />
              {(search || filterEmotion !== "all" || filterDate) && (
                <button
                  onClick={() => {
                    setSearch("");
                    setFilterEmotion("all");
                    setFilterDate("");
                  }}
                  className="text-xs font-bold text-[#8E74E6] hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>

            {/* Entries Grid */}
            {filteredEntries.length === 0 ? (
              <div className="pastel-card rounded-[32px] p-12 text-center">
                <span className="text-4xl">🌸</span>
                <h3 className="mt-3 font-display text-xl font-extrabold text-[#3A2E39]">
                  {journalEntries.length === 0
                    ? "Your diary is ready for its very first story"
                    : "No entries match your filters"}
                </h3>
                <p className="mt-1 text-sm text-[#6C5B6E]">
                  Pick a prompt above or open a blank distraction-free page.
                </p>
                <button
                  onClick={() => startNewEntry()}
                  className="btn-primary-gradient mt-5 rounded-full px-6 py-3 text-sm font-extrabold"
                >
                  Start Writing
                </button>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {filteredEntries.map((entry, idx) => {
                  const tints = [
                    "from-[#FDEEF2]/90 to-[#FFFCF7]",
                    "from-[#F2EEFD]/90 to-[#FFFCF7]",
                    "from-[#FFF6D6]/85 to-[#FFFCF7]",
                    "from-[#E8FBF4]/85 to-[#FFFCF7]",
                    "from-[#E9F6FC]/85 to-[#FFFCF7]",
                  ];
                  const tint = tints[idx % tints.length];
                  return (
                    <article
                      key={entry.id}
                      onClick={() => startEditing(entry)}
                      className={`pastel-card-hover cursor-pointer rounded-[28px] border border-white/90 bg-gradient-to-br ${tint} p-5 shadow-[0_12px_28px_-12px_rgba(185,167,245,0.28)]`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="truncate font-display text-lg font-extrabold text-[#3A2E39]">
                              {entry.title}
                            </h3>
                            {entry.is_draft && (
                              <span className="rounded-full bg-[#FFF6D6] px-2 py-0.5 text-[10px] font-bold text-[#7B5400]">
                                Draft
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#938196]">
                            <Calendar className="h-3 w-3" />
                            {formatFriendlyDate(entry.recorded_at)}
                            {entry.is_private && <Lock className="ml-1 h-3 w-3" />}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteJournalEntry(entry.id);
                          }}
                          className="rounded-xl p-1.5 text-[#938196] transition hover:bg-[#FFE8EA] hover:text-[#8F2730]"
                          title="Delete entry"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {entry.prompt_used && (
                        <p className="mt-2 text-[11px] font-semibold italic text-[#7C5FD6]">
                          Prompt: “{entry.prompt_used}”
                        </p>
                      )}

                      <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#6C5B6E]">
                        {entry.content_text || "Click to keep writing..."}
                      </p>

                      {entry.photo_urls.length > 0 && (
                        <div className="mt-3 flex gap-2">
                          {entry.photo_urls.slice(0, 3).map((src, i) => (
                            <img
                              key={i}
                              src={src}
                              alt="Journal attachment"
                              className="h-14 w-14 rounded-xl object-cover ring-2 ring-white"
                            />
                          ))}
                        </div>
                      )}

                      {entry.emotions.length > 0 && (
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {entry.emotions.map((eid) => {
                            const emo = EMOTION_MAP[eid];
                            if (!emo) return null;
                            return (
                              <span
                                key={eid}
                                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                                style={{ backgroundColor: emo.bg, color: emo.text }}
                              >
                                {emo.emoji} {emo.label}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          /* LETTERS TO MYSELF */
          <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {LETTER_TYPES.map((lt) => (
                <button
                  key={lt.id}
                  onClick={() => {
                    setLetterType(lt.id);
                    setLetterModal(true);
                  }}
                  className="pastel-card-hover flex items-start gap-3 rounded-3xl border border-white/90 p-5 text-left"
                  style={{ backgroundColor: lt.color }}
                >
                  <span className="text-2xl">{lt.emoji}</span>
                  <div>
                    <p className="font-display text-sm font-extrabold text-[#3A2E39]">
                      {lt.label}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6C5B6E]">{lt.description}</p>
                  </div>
                </button>
              ))}
            </div>

            {letters.length === 0 ? (
              <div className="pastel-card rounded-[32px] p-10 text-center">
                <span className="text-4xl">💌</span>
                <h3 className="mt-3 font-display text-lg font-extrabold text-[#3A2E39]">
                  No letters yet
                </h3>
                <p className="mt-1 text-sm text-[#6C5B6E]">
                  Seal a message to your future self, forgive the past, or write an unsent letter.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {letters.map((l) => {
                  const meta = LETTER_TYPES.find((t) => t.id === l.letter_type);
                  const isLocked =
                    Boolean(l.unlock_date) && (l.unlock_date as string) > todayISO();
                  return (
                    <div
                      key={l.id}
                      onClick={() => {
                        if (isLocked) {
                          notify(`Sealed until ${l.unlock_date} ✨`, "info");
                          return;
                        }
                        if (!l.is_opened) openLetter(l.id);
                        setReadingLetterId(l.id);
                      }}
                      className="pastel-card-hover cursor-pointer rounded-[28px] p-5"
                      style={{ backgroundColor: meta?.color ?? "#FFFCF7" }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl">{meta?.emoji ?? "💌"}</span>
                          <div>
                            <p className="font-display text-base font-extrabold text-[#3A2E39]">
                              {l.title}
                            </p>
                            <p className="text-[11px] font-semibold text-[#6C5B6E]">
                              {meta?.label}
                              {l.recipient_label ? ` · For ${l.recipient_label}` : ""}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteLetter(l.id);
                          }}
                          className="rounded-xl p-1.5 text-[#938196] hover:bg-[#FFE8EA] hover:text-[#8F2730]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-4 flex items-center justify-between text-xs font-bold">
                        {isLocked ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[#5A4485]">
                            <Lock className="h-3.5 w-3.5" /> Unlocks {l.unlock_date}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[#22684B]">
                            <Unlock className="h-3.5 w-3.5" /> Open &amp; read
                          </span>
                        )}
                        <span className="text-[11px] text-[#938196]">
                          {formatFriendlyDate(l.created_at)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Rich Text Diary Editor Modal / Distraction-Free Writing Mode */}
      {editingOpen && (
        <div
          className={cn(
            "fixed inset-0 z-50 flex items-center justify-center bg-[#3A2E39]/30 backdrop-blur-xs",
            focusMode ? "p-0" : "p-3 sm:p-6"
          )}
        >
          <div
            className={cn(
              "flex flex-col overflow-hidden bg-[#FFFCF7] shadow-2xl",
              focusMode
                ? "h-full w-full"
                : "max-h-[92vh] w-full max-w-3xl rounded-[32px] border border-white"
            )}
          >
            {/* Editor Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2E9F7] px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#6C5B6E]">
                <Lock className="h-3.5 w-3.5 text-[#8E74E6]" />
                <span>{isPrivate ? "Private entry" : "Personal entry"}</span>
                {draftStatus && (
                  <span className="rounded-full bg-[#F2EEFD] px-2.5 py-0.5 text-[10px] text-[#5A4485]">
                    {draftStatus}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFocusMode((f) => !f)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#F5F0FA] px-3 py-1.5 text-xs font-bold text-[#5A4485]"
                  title="Toggle distraction-free mode"
                >
                  {focusMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                  {focusMode ? "Exit Focus" : "Writing Mode"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingOpen(false);
                    setFocusMode(false);
                  }}
                  className="rounded-full bg-[#F5F0FA] p-2 text-[#6C5B6E]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Editor Body */}
            <div
              className={cn(
                "flex-1 overflow-y-auto px-5 py-5 sm:px-8",
                focusMode && "mx-auto w-full max-w-3xl"
              )}
            >
              {promptUsed && (
                <div className="mb-4 rounded-2xl bg-[#F2EEFD]/75 px-4 py-2.5 text-xs font-semibold text-[#5A4485]">
                  Prompt: “{promptUsed}”
                </div>
              )}

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give this reflection a gentle title..."
                className="w-full bg-transparent font-display text-2xl font-extrabold text-[#3A2E39] outline-none placeholder:text-[#B9A7B8] sm:text-3xl"
              />

              {/* Rich Formatting Toolbar */}
              <div className="mt-4 flex flex-wrap items-center gap-1 rounded-2xl bg-[#FFF8EF] p-1.5">
                {[
                  { cmd: "bold", icon: Bold, label: "Bold" },
                  { cmd: "italic", icon: Italic, label: "Italic" },
                  { cmd: "underline", icon: Underline, label: "Underline" },
                  { cmd: "insertUnorderedList", icon: List, label: "Bullet list" },
                ].map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <button
                      key={tool.cmd}
                      type="button"
                      onClick={() => execFormat(tool.cmd)}
                      title={tool.label}
                      className="rounded-xl p-2 text-[#6C5B6E] transition hover:bg-white hover:text-[#3A2E39]"
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => execFormat("formatBlock", "H2")}
                  title="Heading"
                  className="rounded-xl p-2 text-[#6C5B6E] transition hover:bg-white"
                >
                  <Heading2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("formatBlock", "BLOCKQUOTE")}
                  title="Quote"
                  className="rounded-xl p-2 text-[#6C5B6E] transition hover:bg-white"
                >
                  <Quote className="h-4 w-4" />
                </button>
                <label className="ml-auto flex cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#5A4485] shadow-xs hover:bg-[#F2EEFD]">
                  <ImagePlus className="h-3.5 w-3.5" />
                  Add Photo
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>

              <div
                ref={editorRef}
                contentEditable
                data-placeholder="Write freely here. Nobody is judging your spelling, pacing, or feelings..."
                onInput={(e) => setContentHtml((e.target as HTMLDivElement).innerHTML)}
                className="diary-editor mt-4 min-h-[210px] w-full text-[15px] leading-relaxed text-[#3A2E39] outline-none"
              />

              {photoUrls.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-3">
                  {photoUrls.map((src, i) => (
                    <div key={i} className="relative">
                      <img
                        src={src}
                        alt="Attached memory"
                        className="h-24 w-24 rounded-2xl object-cover ring-2 ring-[#E8DDF9]"
                      />
                      <button
                        type="button"
                        onClick={() => setPhotoUrls((prev) => prev.filter((_, idx) => idx !== i))}
                        className="absolute -top-2 -right-2 rounded-full bg-[#3A2E39] p-1 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Emotion tags */}
              {!focusMode && (
                <div className="mt-6 border-t border-[#F2E9F7] pt-4">
                  <p className="mb-2 text-xs font-bold text-[#6C5B6E]">Tag emotions:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {EMOTIONS.map((emo) => {
                      const sel = selectedEmotions.includes(emo.id);
                      return (
                        <button
                          key={emo.id}
                          type="button"
                          onClick={() =>
                            setSelectedEmotions((prev) =>
                              prev.includes(emo.id)
                                ? prev.filter((x) => x !== emo.id)
                                : [...prev, emo.id]
                            )
                          }
                          className={cn(
                            "rounded-full border px-3 py-1 text-xs font-bold transition",
                            sel ? "ring-2 ring-[#3A2E39]/15" : "opacity-80 hover:opacity-100"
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
              )}
            </div>

            {/* Editor Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-[#F2E9F7] bg-[#FFF8EF]/70 px-5 py-3.5">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#6C5B6E]">
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                  className="h-4 w-4 accent-[#B9A7F5]"
                />
                Private entry
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveEntry(true)}
                  className="rounded-full bg-white px-4 py-2 text-xs font-bold text-[#6C5B6E] shadow-xs hover:bg-[#F5F0FA]"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveEntry(false)}
                  className="btn-primary-gradient inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold"
                >
                  <Save className="h-3.5 w-3.5" /> Save Entry
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Compose Letter Modal */}
      {letterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3A2E39]/30 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreateLetter}
            className="w-full max-w-xl rounded-[32px] border border-white bg-[#FFFCF7] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-extrabold text-[#3A2E39]">
                Write a Letter to Yourself 💌
              </h3>
              <button
                type="button"
                onClick={() => setLetterModal(false)}
                className="rounded-full bg-[#F5F0FA] p-2 text-[#6C5B6E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3.5">
              <select
                value={letterType}
                onChange={(e) => setLetterType(e.target.value as LetterType)}
                className="w-full rounded-2xl border border-[#E8DDF9] bg-white px-4 py-3 text-sm font-bold text-[#3A2E39] outline-none"
              >
                {LETTER_TYPES.map((lt) => (
                  <option key={lt.id} value={lt.id}>
                    {lt.emoji} {lt.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={letterTitle}
                onChange={(e) => setLetterTitle(e.target.value)}
                placeholder="Letter title..."
                className="w-full rounded-2xl border border-[#E8DDF9] bg-white px-4 py-3 text-sm text-[#3A2E39] outline-none"
              />
              <input
                type="text"
                value={letterRecipient}
                onChange={(e) => setLetterRecipient(e.target.value)}
                placeholder="To (e.g. Future Me, Younger Me, someone you miss)"
                className="w-full rounded-2xl border border-[#E8DDF9] bg-white px-4 py-3 text-sm text-[#3A2E39] outline-none"
              />
              {letterType === "future-me" && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#6C5B6E]">
                    Schedule unlock date (optional)
                  </label>
                  <input
                    type="date"
                    min={todayISO()}
                    value={letterUnlockDate}
                    onChange={(e) => setLetterUnlockDate(e.target.value)}
                    className="w-full rounded-2xl border border-[#E8DDF9] bg-white px-4 py-2.5 text-sm text-[#3A2E39] outline-none"
                  />
                </div>
              )}
              <textarea
                rows={6}
                required
                value={letterContent}
                onChange={(e) => setLetterContent(e.target.value)}
                placeholder="Dear heart..."
                className="w-full rounded-2xl border border-[#E8DDF9] bg-white px-4 py-3 text-sm leading-relaxed text-[#3A2E39] outline-none"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLetterModal(false)}
                className="rounded-full px-4 py-2 text-xs font-bold text-[#6C5B6E]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary-gradient rounded-full px-6 py-2.5 text-xs font-extrabold"
              >
                Seal Letter ✨
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reading Letter Modal */}
      {readingLetter && (
        <div
          onClick={() => setReadingLetterId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3A2E39]/30 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-[32px] border border-white bg-gradient-to-br from-[#FFF8EF] to-[#FDEEF2] p-7 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-[#8B3651]">
                  {LETTER_TYPES.find((t) => t.id === readingLetter.letter_type)?.label}
                </p>
                <h3 className="mt-1 font-display text-2xl font-extrabold text-[#3A2E39]">
                  {readingLetter.title}
                </h3>
              </div>
              <button
                onClick={() => setReadingLetterId(null)}
                className="rounded-full bg-white p-2 text-[#6C5B6E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-5 whitespace-pre-wrap text-sm leading-relaxed text-[#3A2E39]">
              {readingLetter.content}
            </p>
            <p className="mt-6 text-[11px] font-semibold text-[#938196]">
              Written {formatFriendlyDate(readingLetter.created_at)}
            </p>
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default function DiaryPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-[#6C5B6E]">
          Opening diary...
        </div>
      }
    >
      <DiaryPageInner />
    </Suspense>
  );
}
