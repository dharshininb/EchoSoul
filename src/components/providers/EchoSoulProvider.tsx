"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { subDays, format } from "date-fns";
import {
  DAILY_AFFIRMATIONS,
  GARDEN_UNLOCKS,
  deriveWeatherMetaphor,
} from "@/lib/constants";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  downloadFile,
  generateId,
  hashPasswordLocal,
  isSupabaseConfigured,
  todayISO,
} from "@/lib/utils";
import {
  AffirmationItem,
  ChatMessage,
  Conversation,
  EmotionId,
  FutureLetter,
  GardenProgress,
  HeartNeed,
  JournalEntry,
  LetterType,
  MemoryCollection,
  MoodCheckin,
  NotificationPreferences,
  PersonalMemory,
  SelfCareActivity,
  LumiMode,
  StorageBackendMode,
  UserPreferences,
  UserProfile,
} from "@/types";

interface LocalUserRecord {
  id: string;
  email: string;
  salt: string;
  passwordHash: string;
  isDemoAccount?: boolean;
}

interface ToastItem {
  id: string;
  message: string;
  tone: "success" | "info" | "error";
}

interface EchoSoulContextValue {
  ready: boolean;
  backendMode: StorageBackendMode;
  isAuthenticated: boolean;
  userId: string | null;
  profile: UserProfile | null;
  preferences: UserPreferences | null;
  notifications: NotificationPreferences | null;
  moodCheckins: MoodCheckin[];
  journalEntries: JournalEntry[];
  conversations: Conversation[];
  messages: ChatMessage[];
  selfCareActivities: SelfCareActivity[];
  memories: PersonalMemory[];
  letters: FutureLetter[];
  garden: GardenProgress | null;
  favoriteAffirmationIds: string[];
  dailyAffirmation: AffirmationItem;
  toasts: ToastItem[];
  notify: (message: string, tone?: ToastItem["tone"]) => void;
  dismissToast: (id: string) => void;

  // Auth
  signUp: (email: string, password: string, displayName: string) => Promise<{ ok: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; message: string }>;
  enterDemoSanctuary: () => Promise<void>;

  // Profile & preferences
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  updatePreferences: (patch: Partial<UserPreferences>) => Promise<void>;
  updateNotifications: (patch: Partial<NotificationPreferences>) => Promise<void>;
  completeOnboarding: (data: {
    displayName: string;
    reasons: string[];
    lumiStyle: UserPreferences["lumi_style"];
    remindersEnabled: boolean;
    aiJournalConsent: boolean;
  }) => Promise<void>;

  // Mood
  saveMoodCheckin: (input: {
    emotions: EmotionId[];
    intensity: number;
    energy_level?: number;
    sleep_quality?: number;
    stress_level?: number;
    social_connection?: number;
    reason?: string;
    notes?: string;
    recorded_date?: string;
  }) => Promise<MoodCheckin | null>;
  deleteMoodCheckin: (id: string) => Promise<void>;

  // Journal
  saveJournalEntry: (input: {
    id?: string;
    title: string;
    content_html: string;
    content_text: string;
    emotions: EmotionId[];
    prompt_used?: string | null;
    photo_urls?: string[];
    is_private?: boolean;
    is_draft?: boolean;
    recorded_at?: string;
  }) => Promise<JournalEntry | null>;
  deleteJournalEntry: (id: string) => Promise<void>;

  // Lumi conversations
  createConversation: (mode: LumiMode, title?: string) => Promise<Conversation | null>;
  updateConversation: (id: string, patch: Partial<Conversation>) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
  clearAllConversations: () => Promise<void>;
  addMessage: (input: {
    conversation_id: string;
    role: "user" | "assistant" | "system";
    content: string;
    mode?: LumiMode;
    source_provider?: string;
    is_safety_message?: boolean;
  }) => Promise<ChatMessage | null>;

  // Self-care
  logSelfCareActivity: (input: {
    activity_type: string;
    title: string;
    notes?: string;
    heart_need?: HeartNeed;
    duration_seconds?: number;
  }) => Promise<void>;

  // Personal Memories (Joy, Safe Space, Unsent Box)
  saveMemory: (input: {
    id?: string;
    collection: MemoryCollection;
    category: string;
    title: string;
    content: string;
    photo_url?: string | null;
    tags?: string[];
    is_favorite?: boolean;
  }) => Promise<PersonalMemory | null>;
  deleteMemory: (id: string) => Promise<void>;

  // Future Letters
  saveLetter: (input: {
    letter_type: LetterType;
    recipient_label?: string;
    title: string;
    content: string;
    unlock_date?: string | null;
  }) => Promise<FutureLetter | null>;
  openLetter: (id: string) => Promise<void>;
  deleteLetter: (id: string) => Promise<void>;

  // Affirmations
  toggleFavoriteAffirmation: (id: string) => void;

  // Export & Account Deletion
  exportUserData: (formatType: "json" | "markdown") => void;
  deleteAccount: () => Promise<void>;
}

const EchoSoulContext = createContext<EchoSoulContextValue | null>(null);

const LS_USERS_KEY = "echosoul_local_users_v1";
const LS_SESSION_KEY = "echosoul_local_session_v1";
const dataKey = (uid: string) => `echosoul_data_v1_${uid}`;

interface LocalUserData {
  profile: UserProfile;
  preferences: UserPreferences;
  notifications: NotificationPreferences;
  moodCheckins: MoodCheckin[];
  journalEntries: JournalEntry[];
  conversations: Conversation[];
  messages: ChatMessage[];
  selfCareActivities: SelfCareActivity[];
  memories: PersonalMemory[];
  letters: FutureLetter[];
  garden: GardenProgress;
  favoriteAffirmationIds: string[];
}

function makeDefaultData(uid: string, email: string, displayName: string): LocalUserData {
  const now = new Date().toISOString();
  return {
    profile: {
      id: uid,
      email,
      display_name: displayName || "Beautiful Soul",
      avatar_url: null,
      avatar_emoji: "🌸",
      bio: "Making room for every feeling, one gentle day at a time.",
      onboarding_completed: false,
      created_at: now,
      updated_at: now,
    },
    preferences: {
      user_id: uid,
      brought_here_reasons: [],
      lumi_style: "soft",
      default_lumi_mode: "listening",
      theme_accent: "peach",
      rainy_day_mode: false,
      ai_memory_enabled: true,
      ai_journal_analysis_consent: false,
      journal_private_by_default: true,
      updated_at: now,
    },
    notifications: {
      user_id: uid,
      notifications_enabled: false,
      daily_checkin_enabled: true,
      daily_checkin_time: "09:00",
      journaling_reminder_enabled: true,
      journaling_reminder_time: "20:30",
      selfcare_reminder_enabled: true,
      selfcare_reminder_time: "15:00",
      future_letters_enabled: true,
      updated_at: now,
    },
    moodCheckins: [],
    journalEntries: [],
    conversations: [],
    messages: [],
    selfCareActivities: [],
    memories: [],
    letters: [],
    garden: {
      user_id: uid,
      growth_points: 0,
      level: 1,
      unlocked_items: ["sprout-daisy"],
      total_journals: 0,
      total_checkins: 0,
      total_selfcare: 0,
      total_reflections: 0,
      updated_at: now,
    },
    favoriteAffirmationIds: ["sys-1"],
  };
}

function makeDemoSanctuaryData(uid: string): LocalUserData {
  const base = makeDefaultData(uid, "demo@echosoul.local", "Maya");
  base.profile.onboarding_completed = true;
  base.profile.avatar_emoji = "🌷";
  base.preferences.ai_journal_analysis_consent = true;
  base.preferences.brought_here_reasons = ["understand-feelings", "safe-diary", "talk-lumi"];

  const d = (daysAgo: number) => format(subDays(new Date(), daysAgo), "yyyy-MM-dd");
  const iso = (daysAgo: number) => subDays(new Date(), daysAgo).toISOString();

  base.moodCheckins = [
    {
      id: "demo-m1",
      user_id: uid,
      emotions: ["peaceful", "grateful"],
      intensity: 8,
      energy_level: 7,
      sleep_quality: 8,
      stress_level: 3,
      social_connection: 8,
      reason: "Slow morning coffee and sunlight by the window",
      notes: "Felt grounded after finishing my walk.",
      weather_metaphor: "peaceful",
      recorded_date: d(0),
      created_at: iso(0),
      updated_at: iso(0),
    },
    {
      id: "demo-m2",
      user_id: uid,
      emotions: ["overwhelmed", "anxious"],
      intensity: 6,
      energy_level: 4,
      sleep_quality: 5,
      stress_level: 8,
      social_connection: 5,
      reason: "Too many deadlines stacking up at once",
      notes: "Breathing exercise helped me slow down.",
      weather_metaphor: "cloudy",
      recorded_date: d(1),
      created_at: iso(1),
      updated_at: iso(1),
    },
    {
      id: "demo-m3",
      user_id: uid,
      emotions: ["happy", "hopeful"],
      intensity: 9,
      energy_level: 8,
      sleep_quality: 8,
      stress_level: 2,
      social_connection: 9,
      reason: "Long call with my best friend",
      notes: "We laughed until my cheeks hurt.",
      weather_metaphor: "sunny",
      recorded_date: d(2),
      created_at: iso(2),
      updated_at: iso(2),
    },
    {
      id: "demo-m4",
      user_id: uid,
      emotions: ["lonely", "sad"],
      intensity: 4,
      energy_level: 4,
      sleep_quality: 6,
      stress_level: 5,
      social_connection: 3,
      reason: "Rainy evening and missing home",
      notes: "Made warm tea and wrote a gentle note.",
      weather_metaphor: "rainy",
      recorded_date: d(3),
      created_at: iso(3),
      updated_at: iso(3),
    },
    {
      id: "demo-m5",
      user_id: uid,
      emotions: ["motivated", "hopeful"],
      intensity: 7,
      energy_level: 8,
      sleep_quality: 7,
      stress_level: 4,
      social_connection: 6,
      reason: "Started my creative project again",
      notes: "Small steps felt so refreshing.",
      weather_metaphor: "rainbow",
      recorded_date: d(4),
      created_at: iso(4),
      updated_at: iso(4),
    },
    {
      id: "demo-m6",
      user_id: uid,
      emotions: ["exhausted", "overwhelmed"],
      intensity: 5,
      energy_level: 3,
      sleep_quality: 5,
      stress_level: 7,
      social_connection: 4,
      reason: "Back-to-back meetings all day",
      notes: "Let myself rest early without guilt.",
      weather_metaphor: "cloudy",
      recorded_date: d(5),
      created_at: iso(5),
      updated_at: iso(5),
    },
    {
      id: "demo-m7",
      user_id: uid,
      emotions: ["loved", "excited"],
      intensity: 9,
      energy_level: 9,
      sleep_quality: 8,
      stress_level: 2,
      social_connection: 9,
      reason: "Weekend picnic in the park",
      notes: "Golden hour felt magical.",
      weather_metaphor: "sunny",
      recorded_date: d(6),
      created_at: iso(6),
      updated_at: iso(6),
    },
  ];

  base.journalEntries = [
    {
      id: "demo-j1",
      user_id: uid,
      title: "Learning to pause without guilt",
      content_html:
        "<p>Today I noticed how quickly I jump to fix things when I feel overwhelmed. Taking ten quiet minutes by the window with warm tea reminded me that <em>rest counts as care</em>.</p><blockquote>I am allowed to grow at my own pace.</blockquote>",
      content_text:
        "Today I noticed how quickly I jump to fix things when I feel overwhelmed. Taking ten quiet minutes by the window with warm tea reminded me that rest counts as care. I am allowed to grow at my own pace.",
      emotions: ["peaceful", "grateful"],
      primary_mood: "peaceful",
      prompt_used: "What am I really feeling today?",
      photo_urls: [],
      is_private: true,
      is_draft: false,
      recorded_at: iso(0),
      created_at: iso(0),
      updated_at: iso(0),
    },
    {
      id: "demo-j2",
      user_id: uid,
      title: "A rainy evening reflection",
      content_html:
        "<p>Miss home a bit tonight, and that's okay. The sound of rain against the glass felt softer once I stopped fighting the sadness. Grateful for the friends who check in.</p>",
      content_text:
        "Miss home a bit tonight, and that's okay. The sound of rain against the glass felt softer once I stopped fighting the sadness. Grateful for the friends who check in.",
      emotions: ["sad", "grateful"],
      primary_mood: "sad",
      prompt_used: "What do I wish people understood?",
      photo_urls: [],
      is_private: true,
      is_draft: false,
      recorded_at: iso(3),
      created_at: iso(3),
      updated_at: iso(3),
    },
  ];

  const convId = "demo-conv-1";
  base.conversations = [
    {
      id: convId,
      user_id: uid,
      title: "Finding calm on a busy week",
      mode: "listening",
      created_at: iso(1),
      updated_at: iso(1),
    },
  ];
  base.messages = [
    {
      id: "demo-msg-1",
      conversation_id: convId,
      user_id: uid,
      role: "user",
      content: "I'm overthinking everything today and my mind won't slow down.",
      mode: "listening",
      created_at: iso(1),
    },
    {
      id: "demo-msg-2",
      conversation_id: convId,
      user_id: uid,
      role: "assistant",
      content:
        "It sounds like your mind is working overtime trying to protect you, and that can feel exhausting. Let's take it one quiet thread at a time—what thought keeps circling back the loudest right now?",
      mode: "listening",
      source_provider: "demo",
      created_at: iso(1),
    },
  ];

  base.selfCareActivities = [
    {
      id: "demo-sc-1",
      user_id: uid,
      activity_type: "breathing",
      title: "1-Minute Breathing Lotus",
      notes: "Felt shoulders relax on the exhale.",
      heart_need: "relax",
      duration_seconds: 60,
      completed_at: iso(0),
    },
  ];

  base.memories = [
    {
      id: "demo-mem-1",
      user_id: uid,
      collection: "joy",
      category: "compliment",
      title: "Note from Sam",
      content: "“You make every room feel calmer just by being in it.”",
      tags: ["friendship", "warmth"],
      is_favorite: true,
      created_at: iso(2),
      updated_at: iso(2),
    },
    {
      id: "demo-mem-2",
      user_id: uid,
      collection: "safe-space",
      category: "reminder",
      title: "My gentle anchor",
      content: "Soft mornings, lavender tea, and knowing I never have to carry everything alone.",
      tags: ["anchor"],
      is_favorite: true,
      created_at: iso(4),
      updated_at: iso(4),
    },
    {
      id: "demo-mem-3",
      user_id: uid,
      collection: "unsent-box",
      category: "unsent",
      title: "To an old version of me",
      content: "Thank you for trying so hard with the tools you had back then. I forgive you.",
      tags: ["closure"],
      is_favorite: false,
      created_at: iso(5),
      updated_at: iso(5),
    },
  ];

  base.letters = [
    {
      id: "demo-let-1",
      user_id: uid,
      letter_type: "future-me",
      recipient_label: "Future Maya",
      title: "Remember how gently you bloomed",
      content:
        "I hope you're drinking enough water, laughing loudly with people who love you, and still making space for soft mornings.",
      unlock_date: format(subDays(new Date(), -30), "yyyy-MM-dd"),
      is_opened: false,
      created_at: iso(2),
    },
    {
      id: "demo-let-2",
      user_id: uid,
      letter_type: "gratitude",
      recipient_label: "Myself",
      title: "Thank you for staying gentle",
      content:
        "Even when last month felt heavy, you kept checking in, kept resting, and kept choosing kindness.",
      unlock_date: d(0),
      is_opened: true,
      opened_at: iso(0),
      created_at: iso(14),
    },
  ];

  base.garden = {
    user_id: uid,
    growth_points: 115,
    level: 4,
    unlocked_items: ["sprout-daisy", "peach-tulip", "lavender-sprig", "mint-fern"],
    total_journals: 2,
    total_checkins: 7,
    total_selfcare: 1,
    total_reflections: 1,
    updated_at: iso(0),
  };

  return base;
}

function computeGarden(
  prev: GardenProgress,
  addPoints: number,
  counter?: "journal" | "checkin" | "selfcare" | "reflection"
): GardenProgress {
  const growth_points = prev.growth_points + addPoints;
  const level = Math.max(1, Math.floor(growth_points / 35) + 1);
  const unlocked = new Set(prev.unlocked_items);
  for (const item of GARDEN_UNLOCKS) {
    if (growth_points >= item.minPoints) unlocked.add(item.id);
  }
  return {
    ...prev,
    growth_points,
    level,
    unlocked_items: Array.from(unlocked),
    total_journals: prev.total_journals + (counter === "journal" ? 1 : 0),
    total_checkins: prev.total_checkins + (counter === "checkin" ? 1 : 0),
    total_selfcare: prev.total_selfcare + (counter === "selfcare" ? 1 : 0),
    total_reflections: prev.total_reflections + (counter === "reflection" ? 1 : 0),
    updated_at: new Date().toISOString(),
  };
}

export function EchoSoulProvider({ children }: { children: React.ReactNode }) {
  const backendMode: StorageBackendMode = isSupabaseConfigured() ? "supabase" : "local";
  const [ready, setReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [data, setData] = useState<LocalUserData | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback((message: string, tone: ToastItem["tone"] = "success") => {
    const id = generateId();
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const persistLocal = useCallback((uid: string, next: LocalUserData) => {
    try {
      localStorage.setItem(dataKey(uid), JSON.stringify(next));
    } catch (e) {
      console.error("Failed to save local EchoSoul state:", e);
    }
  }, []);

  const updateLocalData = useCallback(
    (updater: (prev: LocalUserData) => LocalUserData) => {
      setData((prev) => {
        if (!prev || !userId) return prev;
        const next = updater(prev);
        persistLocal(userId, next);
        return next;
      });
    },
    [persistLocal, userId]
  );

  // Sync theme accent & rainy day mode onto document element/body
  useEffect(() => {
    if (typeof document === "undefined") return;
    const accent = data?.preferences.theme_accent ?? "peach";
    document.documentElement.setAttribute("data-theme-accent", accent);
    if (data?.preferences.rainy_day_mode) {
      document.body.classList.add("rainy-day-mode");
    } else {
      document.body.classList.remove("rainy-day-mode");
    }
  }, [data?.preferences.theme_accent, data?.preferences.rainy_day_mode]);

  const loadSupabaseUserData = useCallback(async (uid: string, email: string) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const [
      profRes,
      prefRes,
      notifRes,
      moodRes,
      jourRes,
      convRes,
      msgRes,
      scRes,
      memRes,
      letRes,
      garRes,
    ] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
      supabase.from("user_preferences").select("*").eq("user_id", uid).maybeSingle(),
      supabase.from("notification_preferences").select("*").eq("user_id", uid).maybeSingle(),
      supabase.from("mood_checkins").select("*").eq("user_id", uid).order("recorded_date", { ascending: false }),
      supabase.from("journal_entries").select("*").eq("user_id", uid).order("recorded_at", { ascending: false }),
      supabase.from("conversations").select("*").eq("user_id", uid).order("updated_at", { ascending: false }),
      supabase.from("messages").select("*").eq("user_id", uid).order("created_at", { ascending: true }),
      supabase.from("selfcare_activities").select("*").eq("user_id", uid).order("completed_at", { ascending: false }),
      supabase.from("personal_memories").select("*").eq("user_id", uid).order("created_at", { ascending: false }),
      supabase.from("future_letters").select("*").eq("user_id", uid).order("created_at", { ascending: false }),
      supabase.from("garden_progress").select("*").eq("user_id", uid).maybeSingle(),
    ]);

    const fallback = makeDefaultData(uid, email, email.split("@")[0] || "Beautiful Soul");
    const loaded: LocalUserData = {
      profile: (profRes.data as UserProfile) ?? fallback.profile,
      preferences: (prefRes.data as UserPreferences) ?? fallback.preferences,
      notifications: (notifRes.data as NotificationPreferences) ?? fallback.notifications,
      moodCheckins: (moodRes.data as MoodCheckin[]) ?? [],
      journalEntries: (jourRes.data as JournalEntry[]) ?? [],
      conversations: (convRes.data as Conversation[]) ?? [],
      messages: (msgRes.data as ChatMessage[]) ?? [],
      selfCareActivities: (scRes.data as SelfCareActivity[]) ?? [],
      memories: (memRes.data as PersonalMemory[]) ?? [],
      letters: (letRes.data as FutureLetter[]) ?? [],
      garden: (garRes.data as GardenProgress) ?? fallback.garden,
      favoriteAffirmationIds: ["sys-1"],
    };
    setUserId(uid);
    setData(loaded);
  }, []);

  // Initial hydration
  useEffect(() => {
    let active = true;
    async function init() {
      if (backendMode === "supabase") {
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          const { data: sessionData } = await supabase.auth.getSession();
          const user = sessionData.session?.user;
          if (user && active) {
            await loadSupabaseUserData(user.id, user.email ?? "");
          }
          supabase.auth.onAuthStateChange((_event: string, session: { user?: { id: string; email?: string } } | null) => {
            if (!active) return;
            if (session?.user) {
              loadSupabaseUserData(session.user.id, session.user.email ?? "");
            } else {
              setUserId(null);
              setData(null);
            }
          });
        }
      } else {
        try {
          const savedUid = localStorage.getItem(LS_SESSION_KEY);
          if (savedUid) {
            const raw = localStorage.getItem(dataKey(savedUid));
            if (raw && active) {
              setUserId(savedUid);
              setData(JSON.parse(raw) as LocalUserData);
            }
          }
        } catch (e) {
          console.error("Failed to restore local session:", e);
        }
      }
      if (active) setReady(true);
    }
    init();
    return () => {
      active = false;
    };
  }, [backendMode, loadSupabaseUserData]);

  // Auth methods
  const signUp = useCallback(
    async (email: string, password: string, displayName: string) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !cleanEmail.includes("@")) {
        return { ok: false, error: "Please enter a valid email address." };
      }
      if (password.length < 6) {
        return { ok: false, error: "Password should be at least 6 characters long." };
      }

      if (backendMode === "supabase") {
        const supabase = getSupabaseBrowserClient();
        if (!supabase) return { ok: false, error: "Supabase unavailable." };
        const { data: res, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { display_name: displayName.trim() || "Beautiful Soul" } },
        });
        if (error) return { ok: false, error: error.message };
        if (res.user) {
          await loadSupabaseUserData(res.user.id, cleanEmail);
        }
        notify("Welcome to EchoSoul! 💗");
        return { ok: true };
      }

      const rawUsers = localStorage.getItem(LS_USERS_KEY);
      const users: LocalUserRecord[] = rawUsers ? JSON.parse(rawUsers) : [];
      if (users.some((u) => u.email === cleanEmail)) {
        return { ok: false, error: "An account with this email already exists here." };
      }
      const uid = generateId();
      const salt = generateId();
      const passwordHash = await hashPasswordLocal(password, salt);
      users.push({ id: uid, email: cleanEmail, salt, passwordHash });
      localStorage.setItem(LS_USERS_KEY, JSON.stringify(users));

      const fresh = makeDefaultData(uid, cleanEmail, displayName.trim() || "Beautiful Soul");
      localStorage.setItem(dataKey(uid), JSON.stringify(fresh));
      localStorage.setItem(LS_SESSION_KEY, uid);
      setUserId(uid);
      setData(fresh);
      notify("Your safe space is ready! 💗");
      return { ok: true };
    },
    [backendMode, loadSupabaseUserData, notify]
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      const cleanEmail = email.trim().toLowerCase();
      if (backendMode === "supabase") {
        const supabase = getSupabaseBrowserClient();
        if (!supabase) return { ok: false, error: "Supabase unavailable." };
        const { data: res, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) return { ok: false, error: error.message };
        if (res.user) {
          await loadSupabaseUserData(res.user.id, cleanEmail);
        }
        notify("Welcome back! 💗");
        return { ok: true };
      }

      const rawUsers = localStorage.getItem(LS_USERS_KEY);
      const users: LocalUserRecord[] = rawUsers ? JSON.parse(rawUsers) : [];
      const user = users.find((u) => u.email === cleanEmail);
      if (!user) {
        return { ok: false, error: "We couldn't find an account with that email." };
      }
      const checkHash = await hashPasswordLocal(password, user.salt);
      if (checkHash !== user.passwordHash) {
        return { ok: false, error: "Incorrect password. Please try again." };
      }
      const rawData = localStorage.getItem(dataKey(user.id));
      const loaded = rawData
        ? (JSON.parse(rawData) as LocalUserData)
        : makeDefaultData(user.id, user.email, user.email.split("@")[0]);
      localStorage.setItem(LS_SESSION_KEY, user.id);
      setUserId(user.id);
      setData(loaded);
      notify("Welcome back to your little world! 💗");
      return { ok: true };
    },
    [backendMode, loadSupabaseUserData, notify]
  );

  const signOut = useCallback(async () => {
    if (backendMode === "supabase") {
      const supabase = getSupabaseBrowserClient();
      await supabase?.auth.signOut();
    } else {
      localStorage.removeItem(LS_SESSION_KEY);
    }
    setUserId(null);
    setData(null);
    notify("You've gently signed out. Take good care.", "info");
  }, [backendMode, notify]);

  const requestPasswordReset = useCallback(
    async (email: string) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !cleanEmail.includes("@")) {
        return { ok: false, message: "Please enter a valid email address." };
      }
      if (backendMode === "supabase") {
        const supabase = getSupabaseBrowserClient();
        if (!supabase) return { ok: false, message: "Supabase unavailable." };
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/auth`,
        });
        if (error) return { ok: false, message: error.message };
        return {
          ok: true,
          message: "If that email is registered, a password reset link is on its way.",
        };
      }
      return {
        ok: true,
        message:
          "Local Sanctuary Mode stores accounts on this device only, so email recovery isn't sent. You can create a new local sanctuary or connect Supabase in .env.local for full email recovery.",
      };
    },
    [backendMode]
  );

  const enterDemoSanctuary = useCallback(async () => {
    const uid = "demo-sanctuary-local";
    const existingRaw = localStorage.getItem(dataKey(uid));
    const demoData = existingRaw
      ? (JSON.parse(existingRaw) as LocalUserData)
      : makeDemoSanctuaryData(uid);
    localStorage.setItem(dataKey(uid), JSON.stringify(demoData));
    localStorage.setItem(LS_SESSION_KEY, uid);
    setUserId(uid);
    setData(demoData);
    notify("Entered Local Demo Sanctuary with sample reflections 🌸", "info");
  }, [notify]);

  // Profile / preferences / notifications
  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!userId) return;
      const now = new Date().toISOString();
      if (backendMode === "supabase") {
        const supabase = getSupabaseBrowserClient();
        await supabase?.from("profiles").update({ ...patch, updated_at: now }).eq("id", userId);
      }
      updateLocalData((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch, updated_at: now },
      }));
      notify("Profile saved softly.");
    },
    [backendMode, notify, updateLocalData, userId]
  );

  const updatePreferences = useCallback(
    async (patch: Partial<UserPreferences>) => {
      if (!userId) return;
      const now = new Date().toISOString();
      if (backendMode === "supabase") {
        const supabase = getSupabaseBrowserClient();
        await supabase?.from("user_preferences").update({ ...patch, updated_at: now }).eq("user_id", userId);
      }
      updateLocalData((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, ...patch, updated_at: now },
      }));
    },
    [backendMode, updateLocalData, userId]
  );

  const updateNotifications = useCallback(
    async (patch: Partial<NotificationPreferences>) => {
      if (!userId) return;
      const now = new Date().toISOString();
      if (backendMode === "supabase") {
        const supabase = getSupabaseBrowserClient();
        await supabase
          ?.from("notification_preferences")
          .update({ ...patch, updated_at: now })
          .eq("user_id", userId);
      }
      updateLocalData((prev) => ({
        ...prev,
        notifications: { ...prev.notifications, ...patch, updated_at: now },
      }));
      notify("Reminder preferences updated.");
    },
    [backendMode, notify, updateLocalData, userId]
  );

  const completeOnboarding = useCallback(
    async (input: {
      displayName: string;
      reasons: string[];
      lumiStyle: UserPreferences["lumi_style"];
      remindersEnabled: boolean;
      aiJournalConsent: boolean;
    }) => {
      if (!userId) return;
      await Promise.all([
        updateProfile({
          display_name: input.displayName.trim() || "Beautiful Soul",
          onboarding_completed: true,
        }),
        updatePreferences({
          brought_here_reasons: input.reasons,
          lumi_style: input.lumiStyle,
          ai_journal_analysis_consent: input.aiJournalConsent,
        }),
        updateNotifications({
          notifications_enabled: input.remindersEnabled,
        }),
      ]);
      notify("Welcome home to EchoSoul! 💗");
    },
    [notify, updateNotifications, updatePreferences, updateProfile, userId]
  );

  // Mood check-ins
  const saveMoodCheckin = useCallback(
    async (input: {
      emotions: EmotionId[];
      intensity: number;
      energy_level?: number;
      sleep_quality?: number;
      stress_level?: number;
      social_connection?: number;
      reason?: string;
      notes?: string;
      recorded_date?: string;
    }) => {
      if (!userId) return null;
      const now = new Date().toISOString();
      const record: MoodCheckin = {
        id: generateId(),
        user_id: userId,
        emotions: input.emotions,
        intensity: input.intensity,
        energy_level: input.energy_level ?? 6,
        sleep_quality: input.sleep_quality ?? 6,
        stress_level: input.stress_level ?? 4,
        social_connection: input.social_connection ?? 6,
        reason: input.reason ?? "",
        notes: input.notes ?? "",
        weather_metaphor: deriveWeatherMetaphor(input.emotions, input.intensity),
        recorded_date: input.recorded_date ?? todayISO(),
        created_at: now,
        updated_at: now,
      };
      if (backendMode === "supabase") {
        const supabase = getSupabaseBrowserClient();
        const { data: inserted, error } = await supabase
          ?.from("mood_checkins")
          .insert(record)
          .select()
          .single() ?? { data: null, error: null };
        if (error) {
          notify("Could not save mood check-in.", "error");
          return null;
        }
        if (inserted) Object.assign(record, inserted);
      }
      updateLocalData((prev) => {
        const nextGarden = computeGarden(prev.garden, 12, "checkin");
        if (backendMode === "supabase") {
          getSupabaseBrowserClient()?.from("garden_progress").upsert(nextGarden);
        }
        return {
          ...prev,
          moodCheckins: [record, ...prev.moodCheckins],
          garden: nextGarden,
        };
      });
      notify("Mood check-in saved · +12 Garden bloom 🌸");
      return record;
    },
    [backendMode, notify, updateLocalData, userId]
  );

  const deleteMoodCheckin = useCallback(
    async (id: string) => {
      if (!userId) return;
      if (backendMode === "supabase") {
        await getSupabaseBrowserClient()?.from("mood_checkins").delete().eq("id", id).eq("user_id", userId);
      }
      updateLocalData((prev) => ({
        ...prev,
        moodCheckins: prev.moodCheckins.filter((m) => m.id !== id),
      }));
      notify("Mood entry removed.", "info");
    },
    [backendMode, notify, updateLocalData, userId]
  );

  // Journal entries
  const saveJournalEntry = useCallback(
    async (input: {
      id?: string;
      title: string;
      content_html: string;
      content_text: string;
      emotions: EmotionId[];
      prompt_used?: string | null;
      photo_urls?: string[];
      is_private?: boolean;
      is_draft?: boolean;
      recorded_at?: string;
    }) => {
      if (!userId) return null;
      const now = new Date().toISOString();
      const existing = input.id
        ? data?.journalEntries.find((j) => j.id === input.id)
        : undefined;
      const entry: JournalEntry = {
        id: existing?.id ?? input.id ?? generateId(),
        user_id: userId,
        title: input.title.trim() || "Untitled reflection",
        content_html: input.content_html,
        content_text: input.content_text,
        emotions: input.emotions,
        primary_mood: input.emotions[0] ?? null,
        prompt_used: input.prompt_used ?? existing?.prompt_used ?? null,
        photo_urls: input.photo_urls ?? existing?.photo_urls ?? [],
        is_private: input.is_private ?? true,
        is_draft: input.is_draft ?? false,
        recorded_at: input.recorded_at ?? existing?.recorded_at ?? now,
        created_at: existing?.created_at ?? now,
        updated_at: now,
      };
      if (backendMode === "supabase") {
        const supabase = getSupabaseBrowserClient();
        const { error } = await (supabase?.from("journal_entries").upsert(entry) ??
          Promise.resolve({ error: null }));
        if (error) {
          notify("Could not save diary entry.", "error");
          return null;
        }
      }
      updateLocalData((prev) => {
        const exists = prev.journalEntries.some((j) => j.id === entry.id);
        const list = exists
          ? prev.journalEntries.map((j) => (j.id === entry.id ? entry : j))
          : [entry, ...prev.journalEntries];
        const nextGarden =
          !exists && !entry.is_draft
            ? computeGarden(prev.garden, 18, "journal")
            : prev.garden;
        if (!exists && !entry.is_draft && backendMode === "supabase") {
          getSupabaseBrowserClient()?.from("garden_progress").upsert(nextGarden);
        }
        return { ...prev, journalEntries: list, garden: nextGarden };
      });
      if (!entry.is_draft) {
        notify(existing ? "Diary entry updated." : "Entry saved to your diary · +18 bloom 🌷");
      }
      return entry;
    },
    [backendMode, data?.journalEntries, notify, updateLocalData, userId]
  );

  const deleteJournalEntry = useCallback(
    async (id: string) => {
      if (!userId) return;
      if (backendMode === "supabase") {
        await getSupabaseBrowserClient()?.from("journal_entries").delete().eq("id", id).eq("user_id", userId);
      }
      updateLocalData((prev) => ({
        ...prev,
        journalEntries: prev.journalEntries.filter((j) => j.id !== id),
      }));
      notify("Journal entry deleted.", "info");
    },
    [backendMode, notify, updateLocalData, userId]
  );

  // Conversations & messages
  const createConversation = useCallback(
    async (mode: LumiMode, title = "A gentle chat with Lumi") => {
      if (!userId) return null;
      const now = new Date().toISOString();
      const conv: Conversation = {
        id: generateId(),
        user_id: userId,
        title,
        mode,
        created_at: now,
        updated_at: now,
      };
      if (backendMode === "supabase") {
        await getSupabaseBrowserClient()?.from("conversations").insert(conv);
      }
      updateLocalData((prev) => ({
        ...prev,
        conversations: [conv, ...prev.conversations],
      }));
      return conv;
    },
    [backendMode, updateLocalData, userId]
  );

  const updateConversation = useCallback(
    async (id: string, patch: Partial<Conversation>) => {
      if (!userId) return;
      const now = new Date().toISOString();
      if (backendMode === "supabase") {
        await getSupabaseBrowserClient()
          ?.from("conversations")
          .update({ ...patch, updated_at: now })
          .eq("id", id)
          .eq("user_id", userId);
      }
      updateLocalData((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === id ? { ...c, ...patch, updated_at: now } : c
        ),
      }));
    },
    [backendMode, updateLocalData, userId]
  );

  const deleteConversation = useCallback(
    async (id: string) => {
      if (!userId) return;
      if (backendMode === "supabase") {
        await getSupabaseBrowserClient()
          ?.from("conversations")
          .delete()
          .eq("id", id)
          .eq("user_id", userId);
      }
      updateLocalData((prev) => ({
        ...prev,
        conversations: prev.conversations.filter((c) => c.id !== id),
        messages: prev.messages.filter((m) => m.conversation_id !== id),
      }));
      notify("Conversation deleted.", "info");
    },
    [backendMode, notify, updateLocalData, userId]
  );

  const clearAllConversations = useCallback(async () => {
    if (!userId) return;
    if (backendMode === "supabase") {
      const supabase = getSupabaseBrowserClient();
      await supabase?.from("messages").delete().eq("user_id", userId);
      await supabase?.from("conversations").delete().eq("user_id", userId);
    }
    updateLocalData((prev) => ({
      ...prev,
      conversations: [],
      messages: [],
    }));
    notify("All Lumi conversations cleared.", "info");
  }, [backendMode, notify, updateLocalData, userId]);

  const addMessage = useCallback(
    async (input: {
      conversation_id: string;
      role: "user" | "assistant" | "system";
      content: string;
      mode?: LumiMode;
      source_provider?: string;
      is_safety_message?: boolean;
    }) => {
      if (!userId) return null;
      const now = new Date().toISOString();
      const msg: ChatMessage = {
        id: generateId(),
        conversation_id: input.conversation_id,
        user_id: userId,
        role: input.role,
        content: input.content,
        mode: input.mode,
        source_provider: input.source_provider,
        is_safety_message: input.is_safety_message ?? false,
        created_at: now,
      };
      if (backendMode === "supabase") {
        await getSupabaseBrowserClient()?.from("messages").insert(msg);
        await getSupabaseBrowserClient()
          ?.from("conversations")
          .update({ updated_at: now })
          .eq("id", input.conversation_id);
      }
      updateLocalData((prev) => ({
        ...prev,
        messages: [...prev.messages, msg],
        conversations: prev.conversations
          .map((c) => (c.id === input.conversation_id ? { ...c, updated_at: now } : c))
          .sort((a, b) => b.updated_at.localeCompare(a.updated_at)),
        garden:
          input.role === "user"
            ? computeGarden(prev.garden, 4, "reflection")
            : prev.garden,
      }));
      return msg;
    },
    [backendMode, updateLocalData, userId]
  );

  // Self-care
  const logSelfCareActivity = useCallback(
    async (input: {
      activity_type: string;
      title: string;
      notes?: string;
      heart_need?: HeartNeed;
      duration_seconds?: number;
    }) => {
      if (!userId) return;
      const now = new Date().toISOString();
      const act: SelfCareActivity = {
        id: generateId(),
        user_id: userId,
        activity_type: input.activity_type,
        title: input.title,
        notes: input.notes ?? "",
        heart_need: input.heart_need,
        duration_seconds: input.duration_seconds ?? 60,
        completed_at: now,
      };
      if (backendMode === "supabase") {
        await getSupabaseBrowserClient()?.from("selfcare_activities").insert(act);
      }
      updateLocalData((prev) => {
        const nextGarden = computeGarden(prev.garden, 14, "selfcare");
        if (backendMode === "supabase") {
          getSupabaseBrowserClient()?.from("garden_progress").upsert(nextGarden);
        }
        return {
          ...prev,
          selfCareActivities: [act, ...prev.selfCareActivities],
          garden: nextGarden,
        };
      });
      notify(`Completed "${input.title}" · +14 Garden bloom 🌿`);
    },
    [backendMode, notify, updateLocalData, userId]
  );

  // Personal memories
  const saveMemory = useCallback(
    async (input: {
      id?: string;
      collection: MemoryCollection;
      category: string;
      title: string;
      content: string;
      photo_url?: string | null;
      tags?: string[];
      is_favorite?: boolean;
    }) => {
      if (!userId) return null;
      const now = new Date().toISOString();
      const existing = input.id ? data?.memories.find((m) => m.id === input.id) : undefined;
      const mem: PersonalMemory = {
        id: existing?.id ?? input.id ?? generateId(),
        user_id: userId,
        collection: input.collection,
        category: input.category,
        title: input.title.trim() || "Little moment",
        content: input.content,
        photo_url: input.photo_url ?? existing?.photo_url ?? null,
        tags: input.tags ?? existing?.tags ?? [],
        is_favorite: input.is_favorite ?? existing?.is_favorite ?? false,
        created_at: existing?.created_at ?? now,
        updated_at: now,
      };
      if (backendMode === "supabase") {
        await getSupabaseBrowserClient()?.from("personal_memories").upsert(mem);
      }
      updateLocalData((prev) => {
        const exists = prev.memories.some((m) => m.id === mem.id);
        return {
          ...prev,
          memories: exists
            ? prev.memories.map((m) => (m.id === mem.id ? mem : m))
            : [mem, ...prev.memories],
          garden: !exists ? computeGarden(prev.garden, 10) : prev.garden,
        };
      });
      notify("Saved safely in your space. 🌻");
      return mem;
    },
    [backendMode, data?.memories, notify, updateLocalData, userId]
  );

  const deleteMemory = useCallback(
    async (id: string) => {
      if (!userId) return;
      if (backendMode === "supabase") {
        await getSupabaseBrowserClient()?.from("personal_memories").delete().eq("id", id).eq("user_id", userId);
      }
      updateLocalData((prev) => ({
        ...prev,
        memories: prev.memories.filter((m) => m.id !== id),
      }));
      notify("Item removed.", "info");
    },
    [backendMode, notify, updateLocalData, userId]
  );

  // Future letters
  const saveLetter = useCallback(
    async (input: {
      letter_type: LetterType;
      recipient_label?: string;
      title: string;
      content: string;
      unlock_date?: string | null;
    }) => {
      if (!userId) return null;
      const now = new Date().toISOString();
      const letter: FutureLetter = {
        id: generateId(),
        user_id: userId,
        letter_type: input.letter_type,
        recipient_label: input.recipient_label ?? "",
        title: input.title.trim() || "A letter to my heart",
        content: input.content,
        unlock_date: input.unlock_date ?? null,
        is_opened: !input.unlock_date || input.unlock_date <= todayISO(),
        opened_at: !input.unlock_date || input.unlock_date <= todayISO() ? now : null,
        created_at: now,
      };
      if (backendMode === "supabase") {
        await getSupabaseBrowserClient()?.from("future_letters").insert(letter);
      }
      updateLocalData((prev) => ({
        ...prev,
        letters: [letter, ...prev.letters],
        garden: computeGarden(prev.garden, 16, "reflection"),
      }));
      notify("Letter sealed with care · +16 bloom 💌");
      return letter;
    },
    [backendMode, notify, updateLocalData, userId]
  );

  const openLetter = useCallback(
    async (id: string) => {
      if (!userId) return;
      const now = new Date().toISOString();
      if (backendMode === "supabase") {
        await getSupabaseBrowserClient()
          ?.from("future_letters")
          .update({ is_opened: true, opened_at: now })
          .eq("id", id)
          .eq("user_id", userId);
      }
      updateLocalData((prev) => ({
        ...prev,
        letters: prev.letters.map((l) =>
          l.id === id ? { ...l, is_opened: true, opened_at: now } : l
        ),
      }));
    },
    [backendMode, updateLocalData, userId]
  );

  const deleteLetter = useCallback(
    async (id: string) => {
      if (!userId) return;
      if (backendMode === "supabase") {
        await getSupabaseBrowserClient()?.from("future_letters").delete().eq("id", id).eq("user_id", userId);
      }
      updateLocalData((prev) => ({
        ...prev,
        letters: prev.letters.filter((l) => l.id !== id),
      }));
      notify("Letter removed.", "info");
    },
    [backendMode, notify, updateLocalData, userId]
  );

  const toggleFavoriteAffirmation = useCallback(
    (id: string) => {
      updateLocalData((prev) => {
        const set = new Set(prev.favoriteAffirmationIds);
        if (set.has(id)) set.delete(id);
        else set.add(id);
        return { ...prev, favoriteAffirmationIds: Array.from(set) };
      });
    },
    [updateLocalData]
  );

  const exportUserData = useCallback(
    (formatType: "json" | "markdown") => {
      if (!data) return;
      if (formatType === "json") {
        downloadFile(
          `echosoul-export-${todayISO()}.json`,
          JSON.stringify(data, null, 2),
          "application/json"
        );
        notify("Downloaded your EchoSoul archive (JSON).");
        return;
      }
      const mdLines = [
        `# EchoSoul Journal Export`,
        `Exported on ${todayISO()} for ${data.profile.display_name}`,
        ``,
        `## Journal Entries (${data.journalEntries.length})`,
        ...data.journalEntries.flatMap((j) => [
          `### ${j.title}`,
          `- Date: ${j.recorded_at}`,
          `- Emotions: ${j.emotions.join(", ") || "none"}`,
          ``,
          j.content_text,
          ``,
          `---`,
          ``,
        ]),
        `## Mood Check-ins (${data.moodCheckins.length})`,
        ...data.moodCheckins.map(
          (m) =>
            `- **${m.recorded_date}** — ${m.emotions.join(", ")} (Intensity ${m.intensity}/10)${m.reason ? ` — ${m.reason}` : ""}`
        ),
        ``,
        `## Letters (${data.letters.length})`,
        ...data.letters.flatMap((l) => [
          `### ${l.title} (${l.letter_type})`,
          l.content,
          ``,
        ]),
      ];
      downloadFile(
        `echosoul-journal-${todayISO()}.md`,
        mdLines.join("\n"),
        "text/markdown"
      );
      notify("Downloaded your EchoSoul journal (Markdown).");
    },
    [data, notify]
  );

  const deleteAccount = useCallback(async () => {
    if (!userId) return;
    try {
      if (backendMode === "supabase") {
        await fetch("/api/account/delete", { method: "POST" });
        await getSupabaseBrowserClient()?.auth.signOut();
      } else {
        localStorage.removeItem(dataKey(userId));
        localStorage.removeItem(LS_SESSION_KEY);
        const rawUsers = localStorage.getItem(LS_USERS_KEY);
        if (rawUsers) {
          const filtered = (JSON.parse(rawUsers) as LocalUserRecord[]).filter(
            (u) => u.id !== userId
          );
          localStorage.setItem(LS_USERS_KEY, JSON.stringify(filtered));
        }
      }
      setUserId(null);
      setData(null);
      notify("Your account and personal records have been deleted.", "info");
    } catch {
      notify("Unable to delete account right now.", "error");
    }
  }, [backendMode, notify, userId]);

  const dailyAffirmation = useMemo(() => {
    const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % DAILY_AFFIRMATIONS.length;
    const item = DAILY_AFFIRMATIONS[dayIndex];
    return {
      ...item,
      is_favorite: data?.favoriteAffirmationIds.includes(item.id) ?? false,
    };
  }, [data?.favoriteAffirmationIds]);

  const value: EchoSoulContextValue = {
    ready,
    backendMode,
    isAuthenticated: Boolean(userId && data),
    userId,
    profile: data?.profile ?? null,
    preferences: data?.preferences ?? null,
    notifications: data?.notifications ?? null,
    moodCheckins: data?.moodCheckins ?? [],
    journalEntries: data?.journalEntries ?? [],
    conversations: data?.conversations ?? [],
    messages: data?.messages ?? [],
    selfCareActivities: data?.selfCareActivities ?? [],
    memories: data?.memories ?? [],
    letters: data?.letters ?? [],
    garden: data?.garden ?? null,
    favoriteAffirmationIds: data?.favoriteAffirmationIds ?? [],
    dailyAffirmation,
    toasts,
    notify,
    dismissToast,
    signUp,
    signIn,
    signOut,
    requestPasswordReset,
    enterDemoSanctuary,
    updateProfile,
    updatePreferences,
    updateNotifications,
    completeOnboarding,
    saveMoodCheckin,
    deleteMoodCheckin,
    saveJournalEntry,
    deleteJournalEntry,
    createConversation,
    updateConversation,
    deleteConversation,
    clearAllConversations,
    addMessage,
    logSelfCareActivity,
    saveMemory,
    deleteMemory,
    saveLetter,
    openLetter,
    deleteLetter,
    toggleFavoriteAffirmation,
    exportUserData,
    deleteAccount,
  };

  return (
    <EchoSoulContext.Provider value={value}>
      {children}
      {/* Floating Pastel Toasts */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-24 z-50 flex flex-col gap-2 md:bottom-6"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            onClick={() => dismissToast(t.id)}
            className={`pointer-events-auto cursor-pointer rounded-2xl px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-md transition-all border ${
              t.tone === "error"
                ? "bg-[#FFE8EA]/95 border-[#FFB0B5] text-[#8F2730]"
                : t.tone === "info"
                  ? "bg-[#F2EEFD]/95 border-[#CFC2FA] text-[#4B3A8C]"
                  : "bg-[#FFFCF7]/95 border-[#BDEFD9] text-[#285947]"
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </EchoSoulContext.Provider>
  );
}

export function useEchoSoul() {
  const ctx = useContext(EchoSoulContext);
  if (!ctx) throw new Error("useEchoSoul must be used inside EchoSoulProvider");
  return ctx;
}
