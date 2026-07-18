import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const DEFAULT_TIMEOUT_MS = 9000;

export async function generateValidatedJson<T>(params: {
  prompt: string;
  schema: z.ZodType<T>;
  timeoutMs?: number;
}): Promise<T | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const raw = await generateTextWithTimeout(params.prompt, params.timeoutMs ?? DEFAULT_TIMEOUT_MS).catch(
      () => null
    );
    if (!raw) {
      continue;
    }

    const json = extractJson(raw);
    if (!json) {
      continue;
    }

    const parsed = params.schema.safeParse(json);
    if (parsed.success) {
      return parsed.data;
    }
  }

  return null;
}

async function generateTextWithTimeout(prompt: string, timeoutMs: number): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return "";
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  const response = await Promise.race([
    ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.75
      }
    }),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Gemini request timed out")), timeoutMs)
    )
  ]);

  return response.text ?? "";
}

function extractJson(raw: string): unknown | null {
  const cleaned = raw.trim().replace(/^```json\s*/i, "").replace(/```$/i, "").trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first === -1 || last === -1 || last <= first) {
      return null;
    }

    try {
      return JSON.parse(cleaned.slice(first, last + 1));
    } catch {
      return null;
    }
  }
}
