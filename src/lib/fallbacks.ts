import {
  AddictionInterventionResponse,
  InsightRequest,
  InsightResponse,
  InterventionRequest
} from "@/lib/domain";

export function fallbackIntervention(request: InterventionRequest): AddictionInterventionResponse {
  const isNotReady = request.responseAttempt === "I am not ready to stop";
  const durationSeconds =
    request.variant === "easier" ? 30 : request.responseAttempt === "Delay for one minute" ? 60 : 45;
  const wantsExit =
    request.responseAttempt === "Close the application" || request.responseAttempt === "Move the device away";

  return {
    patternCallout: `${request.addiction} is trying to turn ${request.trigger.toLowerCase()} into another automatic session.`,
    rivalTaunt: isNotReady
      ? "You are negotiating with the loop again. At least make it speak on record."
      : "Better You already made the addiction wait. Your thumb can survive the delay.",
    addictionInsight:
      "The urge is strongest when the next action is frictionless. A short pause breaks the automatic chain before the habit gets momentum.",
    interventionTitle: wantsExit ? "Exit Before Autopilot Votes" : "Make The Addiction Wait",
    interventionSteps: wantsExit
      ? [
          "Close the harmful app or browser tab.",
          "Place the device face down and out of reach.",
          `Hold the pause for ${durationSeconds} seconds.`,
          "Decide again after the timer, not during the impulse."
        ]
      : [
          "Keep the harmful app closed or stop scrolling.",
          "Name the urge out loud: this is the loop asking for control.",
          `Wait for ${durationSeconds} seconds without opening it.`,
          "Pick one replacement action when the timer ends."
        ],
    durationSeconds,
    interventionType: isNotReady ? "conscious_logging" : wantsExit ? "exit_app" : "delay",
    targetOutcome: isNotReady ? "delay" : wantsExit ? "stop" : "delay",
    difficulty: request.variant === "easier" ? "minimal" : "easy",
    controlPointsAvailable: isNotReady ? 3 : durationSeconds >= 60 ? 8 : 6,
    reclaimedMinutesEstimate: request.urgeStrength >= 4 ? 18 : 10,
    futureConsequence:
      "Repeated pauses make the addiction less automatic because the urge no longer receives an instant reward every time it appears.",
    nextChallenge:
      request.variant === "different"
        ? "Change rooms and leave the device behind for one minute."
        : "Keep the app closed for one extra minute after the timer.",
    safetyStatus: request.trigger === "I am using it because I feel bad" ? "supportive_escalation" : "normal"
  };
}

export function fallbackInsight(request: InsightRequest): InsightResponse {
  const habit = request.profile.addiction.toLowerCase();
  const trigger = request.historySummary.mostCommonTrigger.toLowerCase();
  const reclaimed = Math.round(request.historySummary.reclaimedMinutes);

  return {
    dailyChallenge: `Delay the first ${habit} urge by one minute today. One pause is the whole assignment.`,
    weeklyInsight: `Your most visible loop is ${trigger}. Better You should attack that moment first instead of pretending the entire habit appears from nowhere.`,
    reclaimedTimeExplanation: `You have reclaimed about ${reclaimed} minutes. A 20% reduction would create roughly ${request.projection.yearlyReclaimedHours} hours over a year, before any optional career or money use is considered.`,
    rivalLine: "The addiction wants speed. Make it fill out paperwork for sixty seconds."
  };
}
