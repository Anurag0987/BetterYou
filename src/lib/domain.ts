import { z } from "zod";

export const addictionOptions = [
  "Short videos",
  "Social media",
  "Gaming",
  "Another episode",
  "Late-night phone use",
  "Compulsive browsing",
  "Notification checking",
  "I already started and cannot stop"
] as const;

export const triggerOptions = [
  "I am about to start",
  "I opened it automatically",
  "I planned five minutes and exceeded it",
  "I cannot stop",
  "I stopped but want to reopen it",
  "I am using it to avoid something",
  "I am using it because I feel bad",
  "I am using it because I am bored"
] as const;

export const responseAttemptOptions = [
  "Delay for 30 seconds",
  "Delay for one minute",
  "Close the application",
  "Move the device away",
  "Shorten the session",
  "Replace the urge",
  "Ask Better You to choose",
  "I am not ready to stop"
] as const;

export const rivalModes = ["Clever", "Competitive", "Savage", "Unfiltered but Safe"] as const;

export const motivations = [
  "Rest and sleep",
  "Physical health",
  "Skill development",
  "Career preparation",
  "Paid freelance work",
  "Relationships",
  "Personal project"
] as const;

export const interventionTypes = [
  "delay",
  "exit_app",
  "environment_change",
  "physical_reset",
  "urge_surfing",
  "session_reduction",
  "replacement_activity",
  "conscious_logging"
] as const;

export const targetOutcomes = ["resist", "delay", "shorten", "redirect", "stop"] as const;

export const outcomeOptions = ["resisted", "delayed", "shortened", "redirected", "continued"] as const;

export const ProfileSchema = z.object({
  addiction: z.enum(addictionOptions),
  trigger: z.enum(triggerOptions),
  urgeDifficulty: z.number().int().min(1).max(5),
  rivalMode: z.enum(rivalModes).default("Competitive"),
  primaryMotivation: z.enum(motivations),
  dailyReductionTargetMinutes: z.number().int().min(5).max(180),
  timeAvailableSeconds: z.number().int().min(30).max(600)
});

export const HistorySummarySchema = z.object({
  totalUrges: z.number().int().min(0),
  resisted: z.number().int().min(0),
  delayed: z.number().int().min(0),
  redirected: z.number().int().min(0),
  shortened: z.number().int().min(0),
  continued: z.number().int().min(0),
  controlScore: z.number().int(),
  reclaimedMinutes: z.number().min(0),
  mostCommonTrigger: z.string(),
  mostEffectiveInterventionType: z.string(),
  recentOutcomes: z.array(z.enum(outcomeOptions)).max(8)
});

export const InterventionRequestSchema = z.object({
  addiction: z.enum(addictionOptions),
  trigger: z.enum(triggerOptions),
  urgeStrength: z.number().int().min(1).max(5),
  responseAttempt: z.enum(responseAttemptOptions),
  optionalContext: z.string().max(300).optional().default(""),
  profile: ProfileSchema,
  historySummary: HistorySummarySchema,
  variant: z.enum(["standard", "easier", "different"]).default("standard")
});

export const AddictionInterventionResponseSchema = z.object({
  patternCallout: z.string().min(8).max(220),
  rivalTaunt: z.string().min(8).max(220),
  addictionInsight: z.string().min(12).max(320),
  interventionTitle: z.string().min(3).max(80),
  interventionSteps: z.array(z.string().min(3).max(120)).min(1).max(4),
  durationSeconds: z.number().int().min(15).max(600),
  interventionType: z.enum(interventionTypes),
  targetOutcome: z.enum(targetOutcomes),
  difficulty: z.enum(["minimal", "easy", "moderate"]),
  controlPointsAvailable: z.number().int().min(0).max(30),
  reclaimedMinutesEstimate: z.number().min(0).max(180),
  futureConsequence: z.string().min(8).max(280),
  nextChallenge: z.string().min(3).max(160),
  safetyStatus: z.enum(["normal", "supportive_escalation"])
});

export const InsightRequestSchema = z.object({
  profile: ProfileSchema,
  historySummary: HistorySummarySchema,
  projection: z.object({
    currentWeeklyLostMinutes: z.number().min(0),
    reductionTargetPercent: z.number().min(1).max(90),
    yearlyReclaimedHours: z.number().min(0)
  })
});

export const InsightResponseSchema = z.object({
  dailyChallenge: z.string().min(8).max(180),
  weeklyInsight: z.string().min(12).max(320),
  reclaimedTimeExplanation: z.string().min(12).max(320),
  rivalLine: z.string().min(8).max(180)
});

export type Profile = z.infer<typeof ProfileSchema>;
export type HistorySummary = z.infer<typeof HistorySummarySchema>;
export type InterventionRequest = z.infer<typeof InterventionRequestSchema>;
export type AddictionInterventionResponse = z.infer<typeof AddictionInterventionResponseSchema>;
export type InsightRequest = z.infer<typeof InsightRequestSchema>;
export type InsightResponse = z.infer<typeof InsightResponseSchema>;
export type Outcome = (typeof outcomeOptions)[number];
