import { BetterYouState, InterventionRecord, getTodayKey, summarizeHistory } from "@/lib/app-state";
import { AddictionInterventionResponse, Outcome, Profile } from "@/lib/domain";

export function calculateControlPoints(params: {
  outcome: Outcome;
  intervention: AddictionInterventionResponse;
}): number {
  const recognitionPoints = 2;
  const durationMinutes = Math.floor(params.intervention.durationSeconds / 60);

  const outcomePoints: Record<Outcome, number> = {
    resisted: 10,
    delayed: durationMinutes >= 5 ? 6 : 3,
    shortened: 5,
    redirected: 8,
    continued: 1
  };

  const actionBonus =
    params.intervention.interventionType === "exit_app" ||
    params.intervention.interventionType === "replacement_activity"
      ? 3
      : 0;

  return Math.min(
    recognitionPoints + outcomePoints[params.outcome] + actionBonus,
    params.intervention.controlPointsAvailable
  );
}

export function calculateReclaimedMinutes(params: {
  outcome: Outcome;
  intervention: AddictionInterventionResponse;
}): number {
  if (params.outcome === "continued") {
    return 0;
  }

  if (params.outcome === "delayed") {
    return Math.max(1, Math.round(params.intervention.reclaimedMinutesEstimate * 0.3));
  }

  if (params.outcome === "shortened") {
    return Math.max(2, Math.round(params.intervention.reclaimedMinutesEstimate * 0.6));
  }

  return Math.round(params.intervention.reclaimedMinutesEstimate);
}

export function applyDailyRivalProgress(state: BetterYouState, date = new Date()): BetterYouState {
  const today = getTodayKey(date);
  if (state.rival.lastAdvancedOn === today) {
    return state;
  }

  const history = summarizeHistory(state.interventions);
  const pressure = history.continued > history.resisted + history.delayed ? 8 : 5;
  const addictionDifficulty = state.profile?.urgeDifficulty ?? 3;

  return {
    ...state,
    rival: {
      score: state.rival.score + pressure + addictionDifficulty,
      lastAdvancedOn: today
    }
  };
}

export function buildRecord(params: {
  state: BetterYouState;
  profile: Profile;
  intervention: AddictionInterventionResponse;
  addiction: Profile["addiction"];
  trigger: Profile["trigger"];
  urgeStrength: number;
  responseAttempt: string;
  outcome: Outcome;
  now?: Date;
}): InterventionRecord {
  const createdAt = (params.now ?? new Date()).toISOString();
  const sequence = params.state.interventions.length + 1;

  return {
    id: `urge-${createdAt}-${sequence}`,
    createdAt,
    addiction: params.addiction,
    trigger: params.trigger,
    urgeStrength: params.urgeStrength,
    responseAttempt: params.responseAttempt,
    outcome: params.outcome,
    interventionType: params.intervention.interventionType,
    targetOutcome: params.intervention.targetOutcome,
    durationSeconds: params.intervention.durationSeconds,
    controlPoints: calculateControlPoints({
      outcome: params.outcome,
      intervention: params.intervention
    }),
    reclaimedMinutes: calculateReclaimedMinutes({
      outcome: params.outcome,
      intervention: params.intervention
    }),
    rivalLine: params.intervention.rivalTaunt
  };
}

export function buildMetrics(state: BetterYouState) {
  const summary = summarizeHistory(state.interventions);
  const userScore = summary.controlScore;
  const gap = Math.max(0, state.rival.score - userScore);
  const userAheadBy = Math.max(0, userScore - state.rival.score);
  const relapseRecoveryCount = state.interventions.filter((record, index) => {
    const previous = state.interventions[index - 1];
    return previous?.outcome === "continued" && record.outcome !== "continued";
  }).length;

  return {
    ...summary,
    rivalScore: state.rival.score,
    gap,
    userAheadBy,
    relapseRecoveryCount,
    averageDelaySeconds: averageDurationFor(state.interventions, "delayed"),
    averageSessionReductionMinutes: averageReclaimedFor(state.interventions, "shortened")
  };
}

export function buildProjection(state: BetterYouState) {
  const metrics = buildMetrics(state);
  const currentWeeklyLostMinutes = Math.max(
    state.profile?.dailyReductionTargetMinutes ? state.profile.dailyReductionTargetMinutes * 7 : 420,
    metrics.reclaimedMinutes + metrics.continued * 20
  );
  const reductionTargetPercent = 20;
  const weeklyReclaimed = currentWeeklyLostMinutes * (reductionTargetPercent / 100);
  const yearlyReclaimedHours = Math.round((weeklyReclaimed * 52) / 60);
  const allocationHours = Math.round(yearlyReclaimedHours * 0.4);

  return {
    currentWeeklyLostMinutes,
    reductionTargetPercent,
    yearlyReclaimedHours,
    allocationHours,
    chart: [
      {
        name: "Addiction continues",
        lost: currentWeeklyLostMinutes,
        reclaimed: 0,
        opportunity: 0
      },
      {
        name: "Addiction reduces",
        lost: Math.round(currentWeeklyLostMinutes * 0.8),
        reclaimed: Math.round(weeklyReclaimed),
        opportunity: Math.round(weeklyReclaimed * 0.25)
      },
      {
        name: "Better You path",
        lost: Math.round(currentWeeklyLostMinutes * 0.65),
        reclaimed: Math.round(currentWeeklyLostMinutes * 0.35),
        opportunity: Math.round(currentWeeklyLostMinutes * 0.35 * 0.4)
      }
    ]
  };
}

function averageDurationFor(records: InterventionRecord[], outcome: Outcome): number {
  const matches = records.filter((record) => record.outcome === outcome);
  if (!matches.length) {
    return 0;
  }

  return Math.round(
    matches.reduce((total, record) => total + record.durationSeconds, 0) / matches.length
  );
}

function averageReclaimedFor(records: InterventionRecord[], outcome: Outcome): number {
  const matches = records.filter((record) => record.outcome === outcome);
  if (!matches.length) {
    return 0;
  }

  return Math.round(
    matches.reduce((total, record) => total + record.reclaimedMinutes, 0) / matches.length
  );
}
