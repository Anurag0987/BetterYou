import { describe, expect, it } from "vitest";
import { applyDailyRivalProgress, calculateControlPoints, calculateReclaimedMinutes } from "@/lib/calculations";
import { defaultState } from "@/lib/app-state";
import { AddictionInterventionResponse } from "@/lib/domain";

const intervention: AddictionInterventionResponse = {
  patternCallout: "Short videos are turning boredom into automatic scrolling.",
  rivalTaunt: "You said one video. The algorithm brought a chair.",
  addictionInsight: "The habit gets stronger when boredom receives instant stimulation.",
  interventionTitle: "Make It Wait",
  interventionSteps: ["Close the app.", "Wait for one minute."],
  durationSeconds: 60,
  interventionType: "delay",
  targetOutcome: "delay",
  difficulty: "easy",
  controlPointsAvailable: 8,
  reclaimedMinutesEstimate: 12,
  futureConsequence: "Repeated delays weaken the automatic loop.",
  nextChallenge: "Keep it closed for two more minutes.",
  safetyStatus: "normal"
};

describe("control calculations", () => {
  it("scores delayed urges without severe penalties", () => {
    expect(calculateControlPoints({ outcome: "delayed", intervention })).toBe(5);
    expect(calculateControlPoints({ outcome: "continued", intervention })).toBe(3);
  });

  it("reclaims no minutes when the habit continues", () => {
    expect(calculateReclaimedMinutes({ outcome: "continued", intervention })).toBe(0);
    expect(calculateReclaimedMinutes({ outcome: "resisted", intervention })).toBe(12);
  });

  it("advances rival progress only once per calendar day", () => {
    const date = new Date("2026-07-18T10:00:00.000Z");
    const first = applyDailyRivalProgress(defaultState, date);
    const second = applyDailyRivalProgress(first, date);

    expect(first.rival.score).toBeGreaterThan(defaultState.rival.score);
    expect(second.rival.score).toBe(first.rival.score);
  });
});
