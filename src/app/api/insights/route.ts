import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateLumiReply, getAIConfigStatus } from "@/lib/lumi-ai";

const insightsSchema = z.object({
  consentGranted: z.boolean(),
  userName: z.string().max(80).optional(),
  topEmotions: z.array(z.string()).max(10).default([]),
  avgIntensity: z.number().min(0).max(10).default(5),
  journalCount: z.number().min(0).default(0),
  checkinCount: z.number().min(0).default(0),
  recentTopics: z.array(z.string()).max(12).default([]),
  recentSnippets: z.array(z.string().max(300)).max(6).default([]),
});

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local-user";
    const rate = checkRateLimit(`insights:${ip}`, 15, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Please wait a moment before requesting another reflection." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = insightsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid insights payload." }, { status: 400 });
    }

    if (!parsed.data.consentGranted) {
      return NextResponse.json(
        { error: "AI analysis consent is required before generating an AI reflection." },
        { status: 403 }
      );
    }

    const { topEmotions, avgIntensity, journalCount, checkinCount, recentTopics, recentSnippets, userName } =
      parsed.data;

    const status = getAIConfigStatus();
    if (!status.configured) {
      // Honest, warm local reflection generated solely from user stats
      const top = topEmotions.length > 0 ? topEmotions.slice(0, 3).join(", ") : "a gentle mix of feelings";
      const topicLine =
        recentTopics.length > 0
          ? `Words that showed up often in your space include ${recentTopics.slice(0, 4).join(", ")}. `
          : "";

      const summary =
        `Over your recent check-ins (${checkinCount}) and journal reflections (${journalCount}), the feelings visiting most often were ${top}, with an average emotional intensity of ${avgIntensity.toFixed(1)}/10. ` +
        topicLine +
        (avgIntensity >= 6.5
          ? `You've carried some bright or intense energy lately—take a slow moment to savor what nourished you, and notice where rest feels welcome.`
          : `You've been moving through a softer or heavier stretch. Be proud of simply pausing to name what's real instead of pushing it away.`) +
        `\n\nGentle reflection question: If this past week had a title, what tender, honest name would you give it?`;

      return NextResponse.json({
        reflection: summary,
        isDemo: true,
        provider: "demo",
      });
    }

    const prompt = [
      `Please write a warm, non-diagnostic weekly emotional reflection for ${userName || "this user"}.`,
      `Data summary:`,
      `- Top emotions recorded: ${topEmotions.join(", ") || "none yet"}`,
      `- Average intensity: ${avgIntensity.toFixed(1)}/10`,
      `- Check-ins: ${checkinCount}, Journal entries: ${journalCount}`,
      `- Common topics: ${recentTopics.join(", ") || "none yet"}`,
      recentSnippets.length > 0
        ? `- Opt-in diary excerpts:\n${recentSnippets.map((s) => `  "${s}"`).join("\n")}`
        : "",
      `Guidelines: Do NOT diagnose or present correlations as proven causes. Be empathetic, gentle, specific, concise (1 short paragraph + 1 reflection question).`,
    ]
      .filter(Boolean)
      .join("\n");

    const aiRes = await generateLumiReply({
      messages: [{ role: "user", content: prompt }],
      mode: "reflection",
      style: "thoughtful",
      userName,
      memoryEnabled: false,
    });

    return NextResponse.json({
      reflection: aiRes.reply,
      isDemo: aiRes.isDemo,
      provider: aiRes.provider,
    });
  } catch (err) {
    console.error("[/api/insights] error:", err);
    return NextResponse.json(
      { error: "Unable to generate reflection right now." },
      { status: 500 }
    );
  }
}
