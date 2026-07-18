import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defaultState } from "@/lib/app-state";
import { AddictionInterventionResponse, Profile } from "@/lib/domain";
import { InterventionModal } from "@/components/intervention-modal";

const profile: Profile = {
  addiction: "Short videos",
  trigger: "I opened it automatically",
  urgeDifficulty: 4,
  rivalMode: "Competitive",
  primaryMotivation: "Rest and sleep",
  dailyReductionTargetMinutes: 30,
  timeAvailableSeconds: 60
};

const intervention: AddictionInterventionResponse = {
  patternCallout: "Short videos are converting boredom into an automatic session.",
  rivalTaunt: "I made the app wait. You are still negotiating.",
  addictionInsight: "The loop gets stronger when the first tap is effortless.",
  interventionTitle: "One-Minute Freeze",
  interventionSteps: ["Close the app.", "Put the phone down.", "Wait out the urge."],
  durationSeconds: 2,
  interventionType: "delay",
  targetOutcome: "delay",
  difficulty: "minimal",
  controlPointsAvailable: 6,
  reclaimedMinutesEstimate: 10,
  futureConsequence: "Repeated pauses weaken the automatic reward loop.",
  nextChallenge: "Keep the app closed one more minute.",
  safetyStatus: "normal"
};

describe("InterventionModal", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ source: "gemini", intervention })
      })
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("generates an intervention, runs the timer, and records the outcome", async () => {
    const addRecord = vi.fn();
    const onClose = vi.fn();

    render(
      <InterventionModal
        addRecord={addRecord}
        onClose={onClose}
        open
        state={{ ...defaultState, profile }}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /generate the interruption/i }));

    expect(await screen.findByText("One-Minute Freeze")).toBeInTheDocument();

    vi.useFakeTimers();
    fireEvent.click(screen.getByRole("button", { name: /start timer/i }));

    await act(async () => {
      vi.advanceTimersByTime(1000);
    });

    await act(async () => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByText("Round complete. Who won?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "delayed" }));

    expect(addRecord).toHaveBeenCalledTimes(1);
    expect(addRecord.mock.calls[0][0]).toMatchObject({
      addiction: "Short videos",
      outcome: "delayed",
      interventionType: "delay"
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
