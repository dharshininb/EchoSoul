export type EmotionId =
  | "happy"
  | "sad"
  | "loved"
  | "anxious"
  | "angry"
  | "peaceful"
  | "lonely"
  | "exhausted"
  | "overwhelmed"
  | "numb"
  | "hopeful"
  | "motivated"
  | "grateful"
  | "confused"
  | "excited";

export type WeatherMetaphor =
  | "sunny"
  | "cloudy"
  | "rainy"
  | "stormy"
  | "rainbow"
  | "peaceful";

export type LumiMode =
  | "listening"
  | "comfort"
  | "reflection"
  | "motivation"
  | "self-discovery"
  | "let-it-out";

export type LumiStyle =
  | "soft"
  | "friendly"
  | "thoughtful"
  | "encouraging";

export type ThemeAccent = "peach" | "lavender" | "mint" | "rose";

export type HeartNeed =
  | "comfort"
  | "smile"
  | "relax"
  | "motivate"
  | "listen"
  | "understand";

export type LetterType =
  | "future-me"
  | "past-me"
  | "unsent"
  | "forgiveness"
  | "gratitude"
  | "growth";

export type MemoryCollection = "joy" | "safe-space" | "unsent-box";

export interface EmotionDef {
  id: EmotionId;
  label: string;
  emoji: string;
  color: string;
  bg: string;
  border: string;
  text: string;
  category: "uplifting" | "calm" | "tender" | "heavy";
  score: number; // used purely for gentle visual trend plotting (1-10)
}

export interface UserProfile {
  id: string;
  email: string;
  display_name: string;
  avatar_url?: string | null;
  avatar_emoji: string;
  bio: string;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserPreferences {
  user_id: string;
  brought_here_reasons: string[];
  lumi_style: LumiStyle;
  default_lumi_mode: LumiMode;
  theme_accent: ThemeAccent;
  rainy_day_mode: boolean;
  ai_memory_enabled: boolean;
  ai_journal_analysis_consent: boolean;
  journal_private_by_default: boolean;
  updated_at: string;
}

export interface NotificationPreferences {
  user_id: string;
  notifications_enabled: boolean;
  daily_checkin_enabled: boolean;
  daily_checkin_time: string;
  journaling_reminder_enabled: boolean;
  journaling_reminder_time: string;
  selfcare_reminder_enabled: boolean;
  selfcare_reminder_time: string;
  future_letters_enabled: boolean;
  updated_at: string;
}

export interface MoodCheckin {
  id: string;
  user_id: string;
  emotions: EmotionId[];
  intensity: number;
  energy_level: number;
  sleep_quality: number;
  stress_level: number;
  social_connection: number;
  reason: string;
  notes: string;
  weather_metaphor: WeatherMetaphor;
  recorded_date: string; // YYYY-MM-DD
  created_at: string;
  updated_at: string;
}

export interface JournalEntry {
  id: string;
  user_id: string;
  title: string;
  content_html: string;
  content_text: string;
  emotions: EmotionId[];
  primary_mood: EmotionId | null;
  prompt_used?: string | null;
  photo_urls: string[];
  is_private: boolean;
  is_draft: boolean;
  recorded_at: string;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  mode: LumiMode;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  user_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  mode?: LumiMode;
  source_provider?: string;
  is_safety_message?: boolean;
  created_at: string;
}

export interface SelfCareActivity {
  id: string;
  user_id: string;
  activity_type: string;
  title: string;
  notes: string;
  heart_need?: HeartNeed;
  duration_seconds: number;
  completed_at: string;
}

export interface PersonalMemory {
  id: string;
  user_id: string;
  collection: MemoryCollection;
  category: string;
  title: string;
  content: string;
  photo_url?: string | null;
  tags: string[];
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

export interface FutureLetter {
  id: string;
  user_id: string;
  letter_type: LetterType;
  recipient_label: string;
  title: string;
  content: string;
  unlock_date?: string | null; // YYYY-MM-DD
  is_opened: boolean;
  opened_at?: string | null;
  created_at: string;
}

export interface GardenProgress {
  user_id: string;
  growth_points: number;
  level: number;
  unlocked_items: string[];
  total_journals: number;
  total_checkins: number;
  total_selfcare: number;
  total_reflections: number;
  updated_at: string;
}

export interface AffirmationItem {
  id: string;
  text: string;
  theme: string;
  is_system: boolean;
  is_favorite?: boolean;
}

export type StorageBackendMode = "supabase" | "local";
