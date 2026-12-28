import { CRISIS_RESOURCES } from "@/lib/constants";
import { LumiMode, LumiStyle } from "@/types";

export interface IncomingChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface LumiRequestPayload {
  messages: IncomingChatTurn[];
  mode: LumiMode;
  style: LumiStyle;
  userName?: string;
  memoryEnabled?: boolean;
  recentMoodSummary?: string;
}

export interface LumiResponsePayload {
  reply: string;
  provider: "gemini" | "openai" | "anthropic" | "demo";
  model: string;
  isDemo: boolean;
  isSafetyMessage: boolean;
  safetyResources?: typeof CRISIS_RESOURCES;
}

const CRISIS_PATTERNS = [
  /\b(kill\s+myself|end\s+my\s+life|want\s+to\s+die|wanna\s+die|suicid(e|al)|self[\s-]?harm|cut\s+myself|hurt\s+myself|no\s+reason\s+to\s+live|better\s+off\s+dead|ending\s+it\s+all|overdose)\b/i,
];

export function detectCrisisIntent(text: string): boolean {
  return CRISIS_PATTERNS.some((re) => re.test(text));
}

export function buildSafetyResponse(userName?: string): LumiResponsePayload {
  const namePart = userName && userName !== "Beautiful Soul" ? `, ${userName}` : "";
  return {
    reply:
      `I hear how much pain you're carrying right now${namePart}, and I'm really glad you spoke up instead of holding it all alone.\n\n` +
      `Because I'm an AI companion, I can't keep you safe the way a real human can—and you truly deserve warm, real-world support right this moment. ` +
      `Please consider reaching out to someone you trust (a friend, family member, or counselor) or connecting with one of the free, confidential crisis lines below right now:\n\n` +
      `• **US & Canada:** Call or text **988** (24/7)\n` +
      `• **India:** Call **14416** or **1-800-891-4416** (Tele-MANAS, 24/7)\n` +
      `• **UK:** Call **116 123** (Samaritans, 24/7)\n` +
      `• **Anywhere else:** Visit https://findahelpline.com\n\n` +
      `If you're in immediate danger, please call your local emergency number right away. You matter more than this moment.`,
    provider: "demo",
    model: "safety-guard",
    isDemo: false,
    isSafetyMessage: true,
    safetyResources: CRISIS_RESOURCES,
  };
}

const MODE_INSTRUCTIONS: Record<LumiMode, string> = {
  listening:
    "Mode: Listening Mode. Focus primarily on witnessing, validating, and holding space. Do NOT jump into advice or fix-it steps unless the user asks. Ask at most one gentle, open question.",
  comfort:
    "Mode: Comfort Mode. Be extra soothing, soft, and reassuring. Validate how tiring or heavy things feel without forcing silver linings.",
  reflection:
    "Mode: Reflection Mode. Help the user gently untangle their feelings and spot what matters beneath the surface. Ask one thoughtful, clarifying question.",
  motivation:
    "Mode: Motivation Mode. Offer grounded, warm encouragement—never toxic positivity. Suggest one tiny, compassionate step only if it feels natural.",
  "self-discovery":
    "Mode: Self-Discovery Mode. Help the user find nuanced words for mixed or complicated feelings, values, and needs with warm curiosity.",
  "let-it-out":
    "Mode: Let It Out Mode. Let the user vent completely without interrupting or lecturing. Acknowledge their honesty and give permission to feel all of it.",
};

const STYLE_INSTRUCTIONS: Record<LumiStyle, string> = {
  soft: "Tone: Soft and gentle—tender, calm, unhurried, reassuring.",
  friendly: "Tone: Friendly and casual—warm, approachable, conversational like a caring friend.",
  thoughtful: "Tone: Thoughtful and reflective—curious, insightful, grounded.",
  encouraging: "Tone: Encouraging and motivational—steady warmth, empowering, gentle momentum.",
};

export function buildSystemPrompt(payload: LumiRequestPayload): string {
  const userCtx = payload.userName ? `The user prefers to be called "${payload.userName}".` : "";
  const moodCtx =
    payload.memoryEnabled && payload.recentMoodSummary
      ? `Recent optional context shared by the user (only weave in subtly if relevant): ${payload.recentMoodSummary}`
      : "";

  return [
    "You are Lumi, the warm AI emotional companion inside EchoSoul.",
    "Core identity & boundaries:",
    "- You are empathetic, gentle, non-judgmental, emotionally intelligent, and genuinely conversational.",
    "- Listen before giving advice. Acknowledge emotions clearly before exploring anything else.",
    "- NEVER force positivity, dismiss feelings, or give cliché motivational slogans.",
    "- NEVER diagnose conditions, prescribe treatment, or claim to be a human or licensed therapist.",
    "- Be transparent that you are an AI companion if asked or when boundaries matter.",
    "- Do NOT encourage emotional dependency; warmly support healthy real-world connections.",
    "- Keep responses concise, natural, and easy to read (usually 2–5 gentle sentences).",
    "- Vary your phrasing so responses feel alive and personal—never repeat identical openings.",
    MODE_INSTRUCTIONS[payload.mode],
    STYLE_INSTRUCTIONS[payload.style],
    userCtx,
    moodCtx,
  ]
    .filter(Boolean)
    .join("\n");
}

function resolveProvider(): { provider: "gemini" | "openai" | "anthropic" | "demo"; apiKey?: string; model: string } {
  const preferred = (process.env.AI_PROVIDER ?? "auto").toLowerCase();
  const customModel = process.env.AI_MODEL?.trim();

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim();

  if (preferred === "gemini" && geminiKey) {
    return { provider: "gemini", apiKey: geminiKey, model: customModel || "gemini-2.5-flash" };
  }
  if (preferred === "openai" && openaiKey) {
    return { provider: "openai", apiKey: openaiKey, model: customModel || "gpt-4o-mini" };
  }
  if (preferred === "anthropic" && anthropicKey) {
    return { provider: "anthropic", apiKey: anthropicKey, model: customModel || "claude-3-5-haiku-latest" };
  }
  if (preferred === "auto") {
    if (geminiKey) return { provider: "gemini", apiKey: geminiKey, model: customModel || "gemini-2.5-flash" };
    if (openaiKey) return { provider: "openai", apiKey: openaiKey, model: customModel || "gpt-4o-mini" };
    if (anthropicKey) return { provider: "anthropic", apiKey: anthropicKey, model: customModel || "claude-3-5-haiku-latest" };
  }

  return { provider: "demo", model: "echosoul-local-demo-v1" };
}

async function callGemini(
  apiKey: string,
  model: string,
  systemPrompt: string,
  turns: IncomingChatTurn[]
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: turns.map((t) => ({
        role: t.role === "assistant" ? "model" : "user",
        parts: [{ text: t.content }],
      })),
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 450,
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini API returned ${res.status}`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty Gemini response");
  return String(text).trim();
}

async function callOpenAI(
  apiKey: string,
  model: string,
  systemPrompt: string,
  turns: IncomingChatTurn[]
): Promise<string> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.8,
      max_tokens: 450,
      messages: [
        { role: "system", content: systemPrompt },
        ...turns.map((t) => ({ role: t.role, content: t.content })),
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenAI API returned ${res.status}`);
  }
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("Empty OpenAI response");
  return String(text).trim();
}

async function callAnthropic(
  apiKey: string,
  model: string,
  systemPrompt: string,
  turns: IncomingChatTurn[]
): Promise<string> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 450,
      system: systemPrompt,
      messages: turns.map((t) => ({ role: t.role, content: t.content })),
    }),
  });

  if (!res.ok) {
    throw new Error(`Anthropic API returned ${res.status}`);
  }
  const data = await res.json();
  const text = data?.content?.[0]?.text;
  if (!text) throw new Error("Empty Anthropic response");
  return String(text).trim();
}

// Rich, context-aware, non-repetitive Demo Mode engine (explicitly labeled in UI)
function generateDemoReply(payload: LumiRequestPayload): string {
  const lastUser = [...payload.messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const lower = lastUser.toLowerCase();
  const turnCount = payload.messages.filter((m) => m.role === "user").length;
  const previousAssistantTexts = payload.messages
    .filter((m) => m.role === "assistant")
    .map((m) => m.content);
  const name =
    payload.userName && payload.userName !== "Beautiful Soul"
      ? payload.userName
      : "";

  const pickFresh = (candidates: string[]): string => {
    const unused = candidates.filter(
      (c) => !previousAssistantTexts.some((p) => p.slice(0, 40) === c.slice(0, 40))
    );
    const pool = unused.length > 0 ? unused : candidates;
    return pool[(turnCount + lastUser.length) % pool.length];
  };

  let core = "";

  if (/(nobody understands|no one understands|feel alone|lonely|isolated)/.test(lower)) {
    core = pickFresh([
      `That sounds really lonely${name ? `, ${name}` : ""}. Sometimes it hurts even more when it feels like nobody sees what you're carrying. I'm right here to listen—would you like to tell me what happened?`,
      `Feeling unseen wears so heavily on the heart. Even though I'm an AI companion and not a substitute for the real people in your life, I want you to feel heard right here. What part of today made that loneliness feel sharpest?`,
    ]);
  } else if (/(don't know why i'm sad|dont know why|sad for no reason|just sad|empty|numb)/.test(lower)) {
    core = pickFresh([
      `That's okay. You don't need to have a neat reason for every feeling. Sometimes our hearts just get quiet and heavy and need space to breathe. How has today been sitting with you?`,
      `Not knowing why you feel this way can be strangely tiring on its own. You don't have to solve it this second—if your mood were weather right now, what kind of sky would it be?`,
    ]);
  } else if (/(overthink|anxious|anxiety|worried|panic|scared|afraid|racing)/.test(lower)) {
    core = pickFresh([
      `It sounds like your mind is working overtime trying to protect you, and that can feel exhausting. Let's take it one quiet thread at a time—what thought keeps circling back the loudest right now?`,
      `Being stuck in worry makes everything feel ten times heavier than it really is. You're safe to slow down for a moment here. What's the part that feels scariest right now?`,
    ]);
  } else if (/(difficult day|hard day|rough day|bad day|exhausted|tired|burnout|overwhelmed|too much)/.test(lower)) {
    core = pickFresh([
      `I'm sorry today has been so much to carry${name ? `, ${name}` : ""}. You don't have to wrap it in a silver lining right now—it's completely fair to just feel drained. Which moment felt like the last straw?`,
      `That sounds genuinely exhausting. Carrying a heavy day takes real energy, even when nobody else notices. Do you just want to vent it all out, or would you like to unpack one piece at a time?`,
    ]);
  } else if (/(angry|furious|frustrated|unfair|annoyed|mad|resent)/.test(lower)) {
    core = pickFresh([
      `It sounds like something really crossed a boundary for you, and your frustration makes sense. Anger often protects something tender underneath. What felt most unfair about what happened?`,
      `You're allowed to feel angry here without having to soften it or make it polite. Tell me everything that's rubbing you the wrong way right now.`,
    ]);
  } else if (/(future|career|lost|confused|don't know what to do|direction)/.test(lower)) {
    core = pickFresh([
      `Standing in front of the future when it feels blurry can stir up a mix of hope and fear. You don't have to map out the whole next decade tonight—what feels most exciting or most heavy when you picture what's ahead?`,
      `Uncertainty asks a lot of patience from us. It makes total sense to feel tangled up about what comes next. What's one thing you quietly know you want *more* of in your life?`,
    ]);
  } else if (/(motivat|stuck|procrastinat|give up|encourage)/.test(lower)) {
    core = pickFresh([
      `Being stuck doesn't mean you're lazy—often it means something feels too big or you're already running low on energy. What's one tiny, five-minute version of what you care about that wouldn't overwhelm you?`,
      `You don't need a burst of sudden confidence to take a gentle step. Let's shrink it way down—what is one small kindness or action that would help tonight feel a little lighter?`,
    ]);
  } else if (/(happy|excited|grateful|proud|smile|good news|better|peaceful)/.test(lower)) {
    core = pickFresh([
      `I love hearing that warmth come through your words${name ? `, ${name}` : ""}. Savoring the softer, brighter moments matters just as much as moving through the hard ones. What felt sweetest about it?`,
      `That makes me smile! It's so easy to rush past good feelings—what do you want to remember most about this moment?`,
    ]);
  } else {
    // Mode-aware gentle fallback
    const byMode: Record<LumiMode, string[]> = {
      listening: [
        `I'm listening carefully${name ? `, ${name}` : ""}. Thank you for trusting this space with what's on your mind—what else feels like it wants to be said right now?`,
        `That really matters, and I'm glad you shared it instead of brushing it aside. Take your time—I'm right here if you want to keep going.`,
      ],
      comfort: [
        `It sounds like you're holding a lot right now. Please remember you don't have to carry it perfectly—taking one slow breath and staying gentle with yourself is enough for this moment. What would feel most comforting tonight?`,
        `I wish I could hand you a warm cup of tea and give you space to rest. You deserve gentleness today, no matter how messy things feel. What's one small thing that usually helps you soften a little?`,
      ],
      reflection: [
        `Thank you for putting that into words. Sometimes naming a moment out loud shifts how heavy it sits. Looking gently underneath what you just shared, what feeling stands out the most?`,
        `That sounds layered—like more than one emotion might be visiting at the same time. Which part feels the heaviest, and which part feels the most honest?`,
      ],
      motivation: [
        `Showing up to talk honestly about where you are already counts as momentum. You don't have to fix everything tonight—what's one tiny, kind step you could feel proud of taking next?`,
        `Even quiet progress counts. Let's make today feel manageable instead of huge—what's one small thing that would give you a sense of relief?`,
      ],
      "self-discovery": [
        `I'm curious about what that brought up in you. When you pause for a second, does that feeling remind you of a value you care deeply about, or a need that hasn't been met lately?`,
        `Sometimes our reactions are quiet clues about what matters most to us. If that feeling could speak one honest sentence, what do you think it would say?`,
      ],
      "let-it-out": [
        `Let it all out—no editing, no needing to sound polite or put-together. I'm right here reading every word. What else has been building up under the surface?`,
        `That sounds like it needed room to come out. Keep going if there's more sitting in your chest—you don't have to hold it in here.`,
      ],
    };
    core = pickFresh(byMode[payload.mode]);
  }

  // Subtle style touch
  if (payload.style === "friendly" && turnCount % 2 === 1) {
    core = core.replace("I'm listening carefully", "I'm all ears, truly");
  }
  if (
    payload.memoryEnabled &&
    payload.recentMoodSummary &&
    turnCount === 1
  ) {
    core += ` (I also noticed your recent check-in mentioned ${payload.recentMoodSummary.toLowerCase()}—no pressure to talk about it unless you'd like to.)`;
  }

  return core;
}

export async function generateLumiReply(
  payload: LumiRequestPayload
): Promise<LumiResponsePayload> {
  const latestUser = [...payload.messages].reverse().find((m) => m.role === "user")?.content ?? "";

  if (detectCrisisIntent(latestUser)) {
    return buildSafetyResponse(payload.userName);
  }

  const resolved = resolveProvider();

  if (resolved.provider === "demo" || !resolved.apiKey) {
    return {
      reply: generateDemoReply(payload),
      provider: "demo",
      model: resolved.model,
      isDemo: true,
      isSafetyMessage: false,
    };
  }

  const systemPrompt = buildSystemPrompt(payload);
  const contextTurns = payload.memoryEnabled
    ? payload.messages.slice(-14)
    : payload.messages.slice(-1);

  try {
    let reply = "";
    if (resolved.provider === "gemini") {
      reply = await callGemini(resolved.apiKey, resolved.model, systemPrompt, contextTurns);
    } else if (resolved.provider === "openai") {
      reply = await callOpenAI(resolved.apiKey, resolved.model, systemPrompt, contextTurns);
    } else if (resolved.provider === "anthropic") {
      reply = await callAnthropic(resolved.apiKey, resolved.model, systemPrompt, contextTurns);
    }

    return {
      reply,
      provider: resolved.provider,
      model: resolved.model,
      isDemo: false,
      isSafetyMessage: false,
    };
  } catch (err) {
    console.error("[Lumi AI Error — falling back to demo]", err);
    return {
      reply: generateDemoReply(payload),
      provider: "demo",
      model: "fallback-demo",
      isDemo: true,
      isSafetyMessage: false,
    };
  }
}

export function getAIConfigStatus(): {
  configured: boolean;
  provider: "gemini" | "openai" | "anthropic" | "demo";
  model: string;
} {
  const r = resolveProvider();
  return {
    configured: r.provider !== "demo",
    provider: r.provider,
    model: r.model,
  };
}
