import { NextResponse } from "next/server";
import { InsightRequestSchema, InsightResponseSchema } from "@/lib/domain";
import { fallbackInsight } from "@/lib/fallbacks";
import { generateValidatedJson } from "@/lib/gemini";
import { buildInsightPrompt } from "@/lib/prompts";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = InsightRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid insight request." }, { status: 400 });
  }

  const insight = await generateValidatedJson({
    prompt: buildInsightPrompt(parsed.data),
    schema: InsightResponseSchema
  });

  return NextResponse.json({
    source: insight ? "gemini" : "fallback",
    insight: insight ?? fallbackInsight(parsed.data)
  });
}
