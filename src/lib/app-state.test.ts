import { describe, expect, it } from "vitest";
import { sanitizeState, summarizeHistory } from "@/lib/app-state";

const validRecord = {
  id: "urge-1",
  createdAt: "2026-07-18T10:00:00.000Z",
  addiction: "Short videos",
  trigger: "I opened it automatically",
  urgeStrength: 4,
  responseAttempt: "Delay for one minute",
  outcome: "delayed",
  interventionType: "delay",
  targetOutcome: "delay",
  durationSeconds: 60,
  controlPoints: 5,
  reclaimedMinutes: 3,
  rivalLine: "Make the addiction wait."
} as const;

describe("app state", () => {
  it("sanitizes corrupted localStorage state before metrics consume it", () => {
    const state = sanitizeState({
      version: 999,
      profile: { addiction: "bad" },
      rival: { score: "not-a-score", lastAdvancedOn: 123 },
      interventions: [
        validRecord,
        { ...validRecord, id: "bad-outcome", outcome: "punished" },
        { ...validRecord, id: "bad-strength", urgeStrength: 99 }
      ],
      insightsCache: {
        date: "2026-07-18",
        dailyChallenge: 123
      }
    });

    expect(state.profile).toBeNull();
    expect(state.rival.score).toBe(18);
    expect(state.interventions).toHaveLength(1);
    expect(state.interventions[0].id).toBe("urge-1");
    expect(state.insightsCache.dailyChallenge).toBeNull();
  });

  it("summarizes intervention history deterministically", () => {
    const summary = summarizeHistory([
      validRecord,
      {
        ...validRecord,
        id: "urge-2",
        outcome: "resisted",
        interventionType: "exit_app",
        controlPoints: 10,
        reclaimedMinutes: 12
      }
    ]);

    expect(summary.totalUrges).toBe(2);
    expect(summary.delayed).toBe(1);
    expect(summary.resisted).toBe(1);
    expect(summary.controlScore).toBe(15);
    expect(summary.reclaimedMinutes).toBe(15);
    expect(summary.mostEffectiveInterventionType).toBe("exit_app");
  });
});
