import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateLumiReply, getAIConfigStatus } from "@/lib/lumi-ai";
import { checkRateLimit } from "@/lib/rate-limit";

const requestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000),
      })
    )
    .min(1)
    .max(40),
  mode: z
    .enum([
      "listening",
      "comfort",
      "reflection",
      "motivation",
      "self-discovery",
      "let-it-out",
    ])
    .default("listening"),
  style: z
    .enum(["soft", "friendly", "thoughtful", "encouraging"])
    .default("soft"),
  userName: z.string().max(80).optional(),
  memoryEnabled: z.boolean().optional().default(true),
  recentMoodSummary: z.string().max(400).optional(),
});

export async function GET() {
  return NextResponse.json(getAIConfigStatus());
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local-user";
    const rate = checkRateLimit(`lumi:${ip}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error:
            "Lumi needs a quick breath—too many messages right now. Please try again in a moment.",
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid chat message payload.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const response = await generateLumiReply(parsed.data);
    return NextResponse.json(response);
  } catch (err) {
    console.error("[/api/lumi] error:", err);
    return NextResponse.json(
      { error: "Unable to reach Lumi right now. Please try again." },
      { status: 500 }
    );
  }
}
