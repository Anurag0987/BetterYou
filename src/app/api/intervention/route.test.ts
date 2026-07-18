import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/intervention/route";
import { AddictionInterventionResponseSchema } from "@/lib/domain";

describe("intervention API", () => {
  it("rejects invalid intervention requests before calling AI", async () => {
    const response = await POST(
      new Request("http://localhost/api/intervention", {
        method: "POST",
        body: JSON.stringify({
          addiction: "Unknown habit",
          trigger: "I opened it automatically",
          urgeStrength: 10
        })
      })
    );

    const payload = await response.json();
    expect(response.status).toBe(400);
    expect(payload.error).toBe("Invalid intervention request.");
  });

  it("returns a validated fallback when Gemini is unavailable", async () => {
    const response = await POST(
      new Request("http://localhost/api/intervention", {
        method: "POST",
        body: JSON.stringify({
          addiction: "Short videos",
          trigger: "I opened it automatically",
          urgeStrength: 4,
          responseAttempt: "Delay for one minute",
          optionalContext: "Opened shorts while waiting for a build.",
          variant: "standard",
          profile: {
            addiction: "Short videos",
            trigger: "I opened it automatically",
            urgeDifficulty: 4,
            rivalMode: "Competitive",
            primaryMotivation: "Rest and sleep",
            dailyReductionTargetMinutes: 30,
            timeAvailableSeconds: 60
          },
          historySummary: {
            totalUrges: 0,
            resisted: 0,
            delayed: 0,
            redirected: 0,
            shortened: 0,
            continued: 0,
            controlScore: 0,
            reclaimedMinutes: 0,
            mostCommonTrigger: "Not enough data yet",
            mostEffectiveInterventionType: "delay",
            recentOutcomes: []
          }
        })
      })
    );

    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.source).toBe("fallback");
    expect(AddictionInterventionResponseSchema.safeParse(payload.intervention).success).toBe(true);
  });
});
