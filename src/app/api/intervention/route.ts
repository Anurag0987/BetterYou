import { NextResponse } from "next/server";
import {
  AddictionInterventionResponseSchema,
  InterventionRequestSchema
} from "@/lib/domain";
import { fallbackIntervention } from "@/lib/fallbacks";
import { generateValidatedJson } from "@/lib/gemini";
import { buildInterventionPrompt } from "@/lib/prompts";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = InterventionRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid intervention request." }, { status: 400 });
  }

  const aiResponse = await generateValidatedJson({
    prompt: buildInterventionPrompt(parsed.data),
    schema: AddictionInterventionResponseSchema
  });

  return NextResponse.json({
    source: aiResponse ? "gemini" : "fallback",
    intervention: aiResponse ?? fallbackIntervention(parsed.data)
  });
}
