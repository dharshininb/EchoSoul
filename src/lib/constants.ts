import {
  EmotionDef,
  EmotionId,
  HeartNeed,
  LetterType,
  LumiMode,
  LumiStyle,
  ThemeAccent,
  WeatherMetaphor,
} from "@/types";

export const BRAND = {
  name: "EchoSoul",
  companion: "Lumi",
  tagline: "Your Feelings. Your Story. Your Safe Space.",
  supportingTagline: "A little space where every feeling finds a voice.",
};

export const EMOTIONS: EmotionDef[] = [
  {
    id: "happy",
    label: "Happy",
    emoji: "😊",
    color: "#FFD66B",
    bg: "#FFF6D6",
    border: "#FFE399",
    text: "#7B5B00",
    category: "uplifting",
    score: 9,
  },
  {
    id: "sad",
    label: "Sad",
    emoji: "😔",
    color: "#A9DDF5",
    bg: "#E9F6FC",
    border: "#BEE5F8",
    text: "#225B78",
    category: "tender",
    score: 3,
  },
  {
    id: "loved",
    label: "Loved",
    emoji: "🥰",
    color: "#F6B6C8",
    bg: "#FDEEF2",
    border: "#F9CAD8",
    text: "#8B3651",
    category: "uplifting",
    score: 9,
  },
  {
    id: "anxious",
    label: "Anxious",
    emoji: "😰",
    color: "#B9A7F5",
    bg: "#F2EEFD",
    border: "#CFC2FA",
    text: "#4B3A8C",
    category: "heavy",
    score: 3,
  },
  {
    id: "angry",
    label: "Angry",
    emoji: "😡",
    color: "#FF7F87",
    bg: "#FFE8EA",
    border: "#FFB0B5",
    text: "#8F2730",
    category: "heavy",
    score: 2,
  },
  {
    id: "peaceful",
    label: "Peaceful",
    emoji: "😌",
    color: "#A8E6CF",
    bg: "#E8FBF4",
    border: "#BDEFD9",
    text: "#1F634B",
    category: "calm",
    score: 8,
  },
  {
    id: "lonely",
    label: "Lonely",
    emoji: "🥺",
    color: "#E8DDF9",
    bg: "#F6F1FD",
    border: "#D9C7F5",
    text: "#5A4485",
    category: "tender",
    score: 3,
  },
  {
    id: "exhausted",
    label: "Exhausted",
    emoji: "😴",
    color: "#C9C0DB",
    bg: "#F3EFF8",
    border: "#D9D1E8",
    text: "#544769",
    category: "heavy",
    score: 3,
  },
  {
    id: "overwhelmed",
    label: "Overwhelmed",
    emoji: "🤯",
    color: "#FFB49A",
    bg: "#FFF0EA",
    border: "#FFCBB8",
    text: "#8E3E26",
    category: "heavy",
    score: 2,
  },
  {
    id: "numb",
    label: "Numb",
    emoji: "😐",
    color: "#CFD8E3",
    bg: "#F2F5F8",
    border: "#DCE3EB",
    text: "#4A5868",
    category: "tender",
    score: 4,
  },
  {
    id: "hopeful",
    label: "Hopeful",
    emoji: "🌱",
    color: "#A8E6CF",
    bg: "#ECFBF4",
    border: "#C3F0DC",
    text: "#22684B",
    category: "uplifting",
    score: 8,
  },
  {
    id: "motivated",
    label: "Motivated",
    emoji: "💪",
    color: "#FFB49A",
    bg: "#FFF1EB",
    border: "#FFCEBB",
    text: "#8D4024",
    category: "uplifting",
    score: 8,
  },
  {
    id: "grateful",
    label: "Grateful",
    emoji: "💗",
    color: "#F6B6C8",
    bg: "#FEF0F4",
    border: "#F9CBD9",
    text: "#87314B",
    category: "calm",
    score: 9,
  },
  {
    id: "confused",
    label: "Confused",
    emoji: "😕",
    color: "#A9DDF5",
    bg: "#EDF7FC",
    border: "#C5E7F8",
    text: "#2B5F7A",
    category: "tender",
    score: 4,
  },
  {
    id: "excited",
    label: "Excited",
    emoji: "✨",
    color: "#FFD66B",
    bg: "#FFF8DC",
    border: "#FFE69C",
    text: "#7B5B00",
    category: "uplifting",
    score: 9,
  },
];

export const EMOTION_MAP: Record<EmotionId, EmotionDef> = EMOTIONS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<EmotionId, EmotionDef>
);

export function deriveWeatherMetaphor(
  emotions: EmotionId[],
  intensity = 5
): WeatherMetaphor {
  if (emotions.length === 0) return "peaceful";
  const cats = emotions.map((e) => EMOTION_MAP[e]?.category ?? "calm");
  const hasUplifting = cats.includes("uplifting");
  const hasHeavy = cats.includes("heavy");
  const hasTender = cats.includes("tender");
  const hasCalm = cats.includes("calm");

  if (hasUplifting && (hasHeavy || hasTender)) return "rainbow";
  if (emotions.includes("angry") || (emotions.includes("overwhelmed") && intensity >= 7))
    return "stormy";
  if (emotions.includes("sad") || emotions.includes("lonely")) return "rainy";
  if (hasHeavy || hasTender) return "cloudy";
  if (emotions.includes("happy") || emotions.includes("excited")) return "sunny";
  if (hasCalm) return "peaceful";
  return "peaceful";
}

export const WEATHER_META: Record<
  WeatherMetaphor,
  {
    label: string;
    emoji: string;
    description: string;
    gradient: string;
    badgeBg: string;
    text: string;
  }
> = {
  sunny: {
    label: "Sunny Skies",
    emoji: "☀️",
    description: "Warm light is shining through your heart today.",
    gradient: "from-[#FFF6D6] via-[#FFE9C6] to-[#FFD6B8]",
    badgeBg: "#FFF3C4",
    text: "#7B5400",
  },
  peaceful: {
    label: "Peaceful Skies",
    emoji: "🌤️",
    description: "A gentle, steady breeze moves through your space.",
    gradient: "from-[#E8FBF4] via-[#E9F6FC] to-[#FFF8EF]",
    badgeBg: "#E3F8EF",
    text: "#1E5F48",
  },
  rainbow: {
    label: "Rainbow Weather",
    emoji: "🌈",
    description: "Both sunlight and soft rain are present—and that's okay.",
    gradient: "from-[#FDEEF2] via-[#F2EEFD] to-[#E9F6FC]",
    badgeBg: "#F3EFFE",
    text: "#5A3E8F",
  },
  cloudy: {
    label: "Soft Clouds",
    emoji: "☁️",
    description: "Things feel a little muted or busy; move gently today.",
    gradient: "from-[#F1EDF8] via-[#ECF2F9] to-[#FFF8EF]",
    badgeBg: "#EFEAF8",
    text: "#52466B",
  },
  rainy: {
    label: "Gentle Rain",
    emoji: "🌧️",
    description: "Tender feelings are visiting. You deserve extra warmth.",
    gradient: "from-[#E5F2FA] via-[#EDEAF8] to-[#F6F1FD]",
    badgeBg: "#E4F1FA",
    text: "#2A5472",
  },
  stormy: {
    label: "Passing Storm",
    emoji: "⛈️",
    description: "Big emotions are loud right now. Breathe—storms pass.",
    gradient: "from-[#FFE8EA] via-[#F2EEFD] to-[#FFF0EA]",
    badgeBg: "#FFE6E8",
    text: "#842B35",
  },
};

export const LUMI_MODES: {
  id: LumiMode;
  label: string;
  shortDesc: string;
  emoji: string;
  color: string;
  bg: string;
}[] = [
  {
    id: "listening",
    label: "Listening Mode",
    shortDesc: "Just listen to me.",
    emoji: "🎧",
    color: "#B9A7F5",
    bg: "#F2EEFD",
  },
  {
    id: "comfort",
    label: "Comfort Mode",
    shortDesc: "I need some comfort.",
    emoji: "🫂",
    color: "#F6B6C8",
    bg: "#FDEEF2",
  },
  {
    id: "reflection",
    label: "Reflection Mode",
    shortDesc: "Help me understand myself.",
    emoji: "🪞",
    color: "#A9DDF5",
    bg: "#E9F6FC",
  },
  {
    id: "motivation",
    label: "Motivation Mode",
    shortDesc: "Help me find encouragement.",
    emoji: "☀️",
    color: "#FFD66B",
    bg: "#FFF6D6",
  },
  {
    id: "self-discovery",
    label: "Self-Discovery Mode",
    shortDesc: "Help me explore my emotions.",
    emoji: "🌱",
    color: "#A8E6CF",
    bg: "#E8FBF4",
  },
  {
    id: "let-it-out",
    label: "Let It Out Mode",
    shortDesc: "I want to express everything.",
    emoji: "🌬️",
    color: "#FFB49A",
    bg: "#FFF0EA",
  },
];

export const LUMI_STYLES: {
  id: LumiStyle;
  label: string;
  description: string;
  emoji: string;
}[] = [
  {
    id: "soft",
    label: "Soft and gentle",
    description: "Tender, slow-paced, soothing, and reassuring.",
    emoji: "🌸",
  },
  {
    id: "friendly",
    label: "Friendly and casual",
    description: "Warm, relaxed, like a caring friend over tea.",
    emoji: "☕",
  },
  {
    id: "thoughtful",
    label: "Thoughtful and reflective",
    description: "Curious questions that help you unpack your feelings.",
    emoji: "✨",
  },
  {
    id: "encouraging",
    label: "Encouraging and motivational",
    description: "Grounding optimism and tiny, doable next steps.",
    emoji: "🌻",
  },
];

export const CONVERSATION_STARTERS = [
  "I don't know what I'm feeling.",
  "I had a difficult day.",
  "I need someone to listen.",
  "I'm overthinking everything.",
  "I feel lonely.",
  "I want to talk about my future.",
  "I'm scared.",
  "I need motivation.",
  "Can you help me understand myself?",
  "I just want to let everything out.",
];

export const JOURNAL_PROMPTS = [
  "What am I really feeling today?",
  "What is hurting me right now?",
  "What made me smile?",
  "What am I afraid to say?",
  "What do I wish people understood?",
  "What do I need to let go of?",
  "What am I grateful for?",
  "What would I tell my younger self?",
  "What do I want my future to look like?",
  "What do I need more of in life?",
];

export const LETTER_TYPES: {
  id: LetterType;
  label: string;
  emoji: string;
  description: string;
  color: string;
}[] = [
  {
    id: "future-me",
    label: "Letter to Future Me",
    emoji: "✨",
    description: "Seal a note to unlock on a future date.",
    color: "#F2EEFD",
  },
  {
    id: "past-me",
    label: "Letter to Past Me",
    emoji: "🕰️",
    description: "Offer kindness to who you used to be.",
    color: "#FFF6D6",
  },
  {
    id: "unsent",
    label: "Unsent Letter",
    emoji: "💌",
    description: "Say everything you never plan to send.",
    color: "#FDEEF2",
  },
  {
    id: "forgiveness",
    label: "Letter of Forgiveness",
    emoji: "🕊️",
    description: "Release weight you no longer want to carry.",
    color: "#E9F6FC",
  },
  {
    id: "gratitude",
    label: "Letter of Gratitude",
    emoji: "🌻",
    description: "Honor someone, a moment, or yourself.",
    color: "#E8FBF4",
  },
  {
    id: "growth",
    label: "Celebrating Growth",
    emoji: "🌷",
    description: "Notice how far you've quietly come.",
    color: "#FFF0EA",
  },
];

export const DAILY_AFFIRMATIONS = [
  { id: "sys-1", text: "You are allowed to grow at your own pace.", theme: "growth", is_system: true },
  { id: "sys-2", text: "Your feelings deserve to be heard.", theme: "validation", is_system: true },
  { id: "sys-3", text: "Small progress is still progress.", theme: "encouragement", is_system: true },
  { id: "sys-4", text: "You don't need to have everything figured out today.", theme: "peace", is_system: true },
  { id: "sys-5", text: "Rest is not something you have to earn.", theme: "calm", is_system: true },
  { id: "sys-6", text: "Even on cloudy days, you are still blooming inside.", theme: "hope", is_system: true },
  { id: "sys-7", text: "You are worthy of the same kindness you give to others.", theme: "self-love", is_system: true },
  { id: "sys-8", text: "Feeling deeply is a quiet kind of strength.", theme: "validation", is_system: true },
  { id: "sys-9", text: "It is okay to take life one gentle breath at a time.", theme: "calm", is_system: true },
  { id: "sys-10", text: "Your story is still unfolding in soft, surprising ways.", theme: "hope", is_system: true },
  { id: "sys-11", text: "You survived every difficult day that led you here.", theme: "encouragement", is_system: true },
  { id: "sys-12", text: "There is room here for every version of how you feel today.", theme: "validation", is_system: true },
];

export const HEART_NEEDS: {
  id: HeartNeed;
  label: string;
  emoji: string;
  color: string;
  bg: string;
  message: string;
  activities: { title: string; detail: string; action: string; duration: string }[];
}[] = [
  {
    id: "comfort",
    label: "Comfort me",
    emoji: "💗",
    color: "#F6B6C8",
    bg: "#FDEEF2",
    message: "You don't have to be strong every single minute. Let yourself soften here.",
    activities: [
      { title: "Warm hand on heart", detail: "Place a hand on your chest and take three slow exhales.", action: "I did this", duration: "1 min" },
      { title: "Write an unjudged line", detail: "Let one honest sentence land in your diary without fixing it.", action: "Open Diary", duration: "3 min" },
      { title: "Talk to Lumi in Comfort Mode", detail: "Receive a gentle, unhurried response when things feel tender.", action: "Talk to Lumi", duration: "Open" },
    ],
  },
  {
    id: "smile",
    label: "Make me smile",
    emoji: "🌈",
    color: "#FFD66B",
    bg: "#FFF6D6",
    message: "Joy doesn't have to be huge—tiny sparks count just as much.",
    activities: [
      { title: "Revisit your Little Joy Collection", detail: "Read a past compliment or happy moment you saved.", action: "Open Joys", duration: "2 min" },
      { title: "Spot one cozy detail nearby", detail: "Notice a color, sunlight patch, or texture that feels nice.", action: "Save joy", duration: "1 min" },
      { title: "Send a tiny kind note", detail: "Text a meme or thank-you to someone who makes life softer.", action: "Completed", duration: "2 min" },
    ],
  },
  {
    id: "relax",
    label: "Help me relax",
    emoji: "🌿",
    color: "#A8E6CF",
    bg: "#E8FBF4",
    message: "Let your shoulders drop away from your ears. Nothing needs rushing right now.",
    activities: [
      { title: "1-Minute Breathing Lotus", detail: "Follow our soft animated circle to slow your nervous system.", action: "Start Breathing", duration: "1 min" },
      { title: "5-4-3-2-1 Grounding", detail: "Gently return to the present room using your five senses.", action: "Start Grounding", duration: "3 min" },
      { title: "Unclench & sip water", detail: "Drop your jaw, soften your forehead, and take a slow sip.", action: "Completed", duration: "1 min" },
    ],
  },
  {
    id: "motivate",
    label: "Motivate me",
    emoji: "🔥",
    color: "#FFB49A",
    bg: "#FFF0EA",
    message: "You don't need to climb the whole staircase—just one small, kind step.",
    activities: [
      { title: "Pick one tiny 5-minute win", detail: "What is the smallest thing that would make tonight feel lighter?", action: "Completed", duration: "5 min" },
      { title: "Read your growth reflection", detail: "Notice the days you kept showing up even when tired.", action: "Open Insights", duration: "2 min" },
      { title: "Switch Lumi to Motivation Mode", detail: "Find steady encouragement without toxic positivity.", action: "Talk to Lumi", duration: "Open" },
    ],
  },
  {
    id: "listen",
    label: "Just listen",
    emoji: "🫂",
    color: "#B9A7F5",
    bg: "#F2EEFD",
    message: "No advice. No fixing. Just open space for whatever wants to be said.",
    activities: [
      { title: "Lumi Listening Mode", detail: "Share freely with gentle, validating presence.", action: "Talk to Lumi", duration: "Open" },
      { title: "Leave a note in The Unsent Box", detail: "Release words you aren't ready to share with anyone else.", action: "Open Unsent Box", duration: "3 min" },
      { title: "Distraction-free writing", detail: "Pour out your thoughts in a calm, blank diary page.", action: "Open Diary", duration: "5 min" },
    ],
  },
  {
    id: "understand",
    label: "Help me understand myself",
    emoji: "✨",
    color: "#A9DDF5",
    bg: "#E9F6FC",
    message: "Curiosity is kinder than criticism. Let's put gentle words to what's inside.",
    activities: [
      { title: "Explore the Emotion Wheel", detail: "Move from broad feelings to more exact, relieving names.", action: "Open Wheel", duration: "3 min" },
      { title: "Reflection Mode with Lumi", detail: "Unpack a moment through thoughtful, caring questions.", action: "Talk to Lumi", duration: "Open" },
      { title: "Check Emotional Insights", detail: "Spot gentle patterns across your moods and journal entries.", action: "Open Insights", duration: "2 min" },
    ],
  },
];

export const EMOTION_WHEEL = [
  {
    core: "Joyful",
    color: "#FFD66B",
    bg: "#FFF6D6",
    nuances: ["Content", "Playful", "Proud", "Radiant", "Relieved", "Delighted"],
  },
  {
    core: "Tender / Sad",
    color: "#A9DDF5",
    bg: "#E9F6FC",
    nuances: ["Wistful", "Heavy-hearted", "Disappointed", "Grieving", "Lonely", "Vulnerable"],
  },
  {
    core: "Anxious / Scared",
    color: "#B9A7F5",
    bg: "#F2EEFD",
    nuances: ["Restless", "Uneasy", "Overwhelmed", "Uncertain", "Self-conscious", "Wired"],
  },
  {
    core: "Frustrated / Angry",
    color: "#FF7F87",
    bg: "#FFE8EA",
    nuances: ["Irritated", "Unheard", "Resentful", "Protective", "Drained", "Edgy"],
  },
  {
    core: "Peaceful / Safe",
    color: "#A8E6CF",
    bg: "#E8FBF4",
    nuances: ["Grounded", "Held", "Rested", "Open", "Clear", "Steady"],
  },
  {
    core: "Connected / Loved",
    color: "#F6B6C8",
    bg: "#FDEEF2",
    nuances: ["Seen", "Warm", "Appreciated", "Hopeful", "Trusting", "Grateful"],
  },
];

export const GARDEN_UNLOCKS = [
  { id: "sprout-daisy", name: "Sunlit Daisy", emoji: "🌼", minPoints: 0, description: "Your very first bloom, planted the moment you arrived." },
  { id: "peach-tulip", name: "Peach Tulip", emoji: "🌷", minPoints: 20, description: "Grows after your first gentle check-ins and reflections." },
  { id: "lavender-sprig", name: "Lavender Sprig", emoji: "🪻", minPoints: 50, description: "Brings quiet calm to your sanctuary path." },
  { id: "mint-fern", name: "Mint Fern", emoji: "🌿", minPoints: 90, description: "Lush leaves symbolizing steady self-care." },
  { id: "butterflies", name: "Pastel Butterflies", emoji: "🦋", minPoints: 140, description: "Flutter softly when you pause to notice your feelings." },
  { id: "sakura-tree", name: "Blossom Tree", emoji: "🌸", minPoints: 200, description: "A comforting canopy over your growing story." },
  { id: "sunflower-patch", name: "Little Joy Sunflowers", emoji: "🌻", minPoints: 280, description: "Turn gently toward the warmth of small memories." },
  { id: "rainbow-bridge", name: "Soft Rainbow Arc", emoji: "🌈", minPoints: 380, description: "Honors both sunny days and rainy days alike." },
];

export const AVATAR_EMOJIS = ["🌸", "🌷", "🦋", "☁️", "🌙", "🌻", "🍓", "🧸", "✨", "🌿", "💗", "🎀"];

export const THEME_ACCENTS: {
  id: ThemeAccent;
  label: string;
  primary: string;
  secondary: string;
  gradient: string;
}[] = [
  { id: "peach", label: "Warm Peach", primary: "#FFB49A", secondary: "#FF7F87", gradient: "from-[#FFF8EF] via-[#FFF0EA] to-[#FDEEF2]" },
  { id: "lavender", label: "Soft Lavender", primary: "#B9A7F5", secondary: "#F6B6C8", gradient: "from-[#FFF8EF] via-[#F2EEFD] to-[#FDEEF2]" },
  { id: "mint", label: "Mint Breeze", primary: "#A8E6CF", secondary: "#A9DDF5", gradient: "from-[#FFF8EF] via-[#E8FBF4] to-[#E9F6FC]" },
  { id: "rose", label: "Sunset Rose", primary: "#F6B6C8", secondary: "#FFD66B", gradient: "from-[#FFF8EF] via-[#FDEEF2] to-[#FFF6D6]" },
];

export const CRISIS_RESOURCES = [
  {
    region: "United States & Canada",
    label: "988 Suicide & Crisis Lifeline",
    contact: "Call or text 988 (24/7, free)",
    url: "https://988lifeline.org",
  },
  {
    region: "India",
    label: "Tele-MANAS / Kiran Mental Health Helpline",
    contact: "Call 14416 or 1-800-891-4416 (24/7, free)",
    url: "https://telemanas.mohfw.gov.in",
  },
  {
    region: "United Kingdom",
    label: "Samaritans",
    contact: "Call 116 123 (24/7, free)",
    url: "https://www.samaritans.org",
  },
  {
    region: "Global",
    label: "Find A Helpline",
    contact: "Free, confidential support worldwide",
    url: "https://findahelpline.com",
  },
];

export const ONBOARDING_REASONS = [
  { id: "understand-feelings", label: "Understand my feelings better", emoji: "💗" },
  { id: "safe-diary", label: "Keep a private, comforting diary", emoji: "📖" },
  { id: "talk-lumi", label: "Have someone gentle to talk to", emoji: "🫂" },
  { id: "manage-stress", label: "Slow down stress & overthinking", emoji: "🌿" },
  { id: "track-moods", label: "Notice mood patterns over time", emoji: "📊" },
  { id: "self-growth", label: "Build kind self-care habits", emoji: "🌱" },
];
