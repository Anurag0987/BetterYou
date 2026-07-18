import {
  AddictionInterventionResponse,
  HistorySummary,
  Outcome,
  Profile,
  ProfileSchema,
  addictionOptions,
  interventionTypes,
  outcomeOptions,
  targetOutcomes,
  triggerOptions
} from "@/lib/domain";
import { z } from "zod";

export const STORAGE_KEY = "better-you:v1";
export const STATE_VERSION = 1;

export type InterventionRecord = {
  id: string;
  createdAt: string;
  addiction: Profile["addiction"];
  trigger: Profile["trigger"];
  urgeStrength: number;
  responseAttempt: string;
  outcome: Outcome;
  interventionType: AddictionInterventionResponse["interventionType"];
  targetOutcome: AddictionInterventionResponse["targetOutcome"];
  durationSeconds: number;
  controlPoints: number;
  reclaimedMinutes: number;
  rivalLine: string;
};

export type BetterYouState = {
  version: typeof STATE_VERSION;
  profile: Profile | null;
  rival: {
    score: number;
    lastAdvancedOn: string | null;
  };
  interventions: InterventionRecord[];
  insightsCache: {
    date: string | null;
    dailyChallenge: string | null;
    weeklyInsight: string | null;
    reclaimedTimeExplanation: string | null;
    rivalLine: string | null;
  };
};

const InterventionRecordSchema = z.object({
  id: z.string().min(1).max(120),
  createdAt: z.string().min(10).max(40),
  addiction: z.enum(addictionOptions),
  trigger: z.enum(triggerOptions),
  urgeStrength: z.number().int().min(1).max(5),
  responseAttempt: z.string().min(1).max(80),
  outcome: z.enum(outcomeOptions),
  interventionType: z.enum(interventionTypes),
  targetOutcome: z.enum(targetOutcomes),
  durationSeconds: z.number().int().min(0).max(600),
  controlPoints: z.number().int().min(0).max(30),
  reclaimedMinutes: z.number().min(0).max(300),
  rivalLine: z.string().max(240)
});

export const defaultState: BetterYouState = {
  version: STATE_VERSION,
  profile: null,
  rival: {
    score: 18,
    lastAdvancedOn: null
  },
  interventions: [],
  insightsCache: {
    date: null,
    dailyChallenge: null,
    weeklyInsight: null,
    reclaimedTimeExplanation: null,
    rivalLine: null
  }
};

export function getTodayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function sanitizeState(input: unknown): BetterYouState {
  if (!input || typeof input !== "object") {
    return defaultState;
  }

  const state = input as Partial<BetterYouState>;
  const parsedProfile = state.profile ? ProfileSchema.safeParse(state.profile) : null;

  return {
    version: STATE_VERSION,
    profile: parsedProfile?.success ? parsedProfile.data : null,
    rival: {
      score: Number.isFinite(state.rival?.score) ? Number(state.rival?.score) : defaultState.rival.score,
      lastAdvancedOn:
        typeof state.rival?.lastAdvancedOn === "string" ? state.rival.lastAdvancedOn : null
    },
    interventions: Array.isArray(state.interventions)
      ? state.interventions
          .map((record) => InterventionRecordSchema.safeParse(record))
          .filter((record) => record.success)
          .map((record) => record.data)
          .slice(0, 300)
      : [],
    insightsCache: {
      date: typeof state.insightsCache?.date === "string" ? state.insightsCache.date : null,
      dailyChallenge:
        typeof state.insightsCache?.dailyChallenge === "string"
          ? state.insightsCache.dailyChallenge
          : null,
      weeklyInsight:
        typeof state.insightsCache?.weeklyInsight === "string" ? state.insightsCache.weeklyInsight : null,
      reclaimedTimeExplanation:
        typeof state.insightsCache?.reclaimedTimeExplanation === "string"
          ? state.insightsCache.reclaimedTimeExplanation
          : null,
      rivalLine:
        typeof state.insightsCache?.rivalLine === "string" ? state.insightsCache.rivalLine : null
    }
  };
}

export function loadState(): BetterYouState {
  if (typeof window === "undefined") {
    return defaultState;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? sanitizeState(JSON.parse(raw)) : defaultState;
  } catch {
    return defaultState;
  }
}

export function saveState(state: BetterYouState): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeState(state)));
}

export function clearState(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEY);
}

export function summarizeHistory(records: InterventionRecord[]): HistorySummary {
  const counts = {
    totalUrges: records.length,
    resisted: 0,
    delayed: 0,
    redirected: 0,
    shortened: 0,
    continued: 0
  };

  const triggerCounts = new Map<string, number>();
  const interventionScores = new Map<string, number>();

  for (const record of records) {
    counts[record.outcome] += 1;
    triggerCounts.set(record.trigger, (triggerCounts.get(record.trigger) ?? 0) + 1);
    interventionScores.set(
      record.interventionType,
      (interventionScores.get(record.interventionType) ?? 0) + record.controlPoints
    );
  }

  const mostCommonTrigger = [...triggerCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Not enough data yet";
  const mostEffectiveInterventionType =
    [...interventionScores.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "delay";

  return {
    ...counts,
    controlScore: records.reduce((total, record) => total + record.controlPoints, 0),
    reclaimedMinutes: records.reduce((total, record) => total + record.reclaimedMinutes, 0),
    mostCommonTrigger,
    mostEffectiveInterventionType,
    recentOutcomes: records.slice(-8).map((record) => record.outcome)
  };
}
