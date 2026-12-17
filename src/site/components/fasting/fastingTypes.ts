export type FastingPlanId =
  | "12:12"
  | "13:11"
  | "14:10"
  | "16:8"
  | "18:6"
  | "custom";

export type FastingSessionStatus =
  | "not_started"
  | "fasting"
  | "paused"
  | "completed"
  | "ended_early";

export interface FastingPlanConfig {
  id: FastingPlanId;
  ratio: string;
  nameFa: string;
  fastHours: number;
  eatHours: number;
  levelFa: string;
  descriptionFa: string;
}

export interface FastingSchedule {
  planId: FastingPlanId;
  customFastHours: number;
  customEatHours: number;
  startTime: string; // "HH:mm"
  endTime: string;   // "HH:mm"
  activeWeekdays: number[]; // 0 = شنبه .. 6 = جمعه
}

export interface ActiveFastingSession {
  id: string;
  planId: FastingPlanId;
  planRatio: string;
  planNameFa: string;
  plannedDurationMs: number;
  startedAt: number; // epoch ms
  pausedAt: number | null; // epoch ms while paused
  accumulatedPausedMs: number;
  startClock: string;
  expectedEndAt: number;
}

export type CheckInTiming = "before" | "during" | "after";

export type MoodOption =
  | "good"
  | "calm"
  | "neutral"
  | "stressed"
  | "irritable"
  | "low";

export type SymptomOption =
  | "headache"
  | "dizziness"
  | "nausea"
  | "weakness"
  | "fatigue"
  | "thirst"
  | "none";

export interface WellbeingCheckIn {
  id: string;
  sessionId?: string;
  timestamp: number;
  jalaliDateStr: string;
  timeClock: string;
  timing: CheckInTiming;
  hunger: number; // 1..5
  energy: number; // 1..5
  focus: number; // 1..5
  mood: MoodOption;
  symptoms: SymptomOption[];
  note: string;
}

export interface FastingHistoryRecord {
  id: string;
  planId: FastingPlanId;
  planRatio: string;
  planNameFa: string;
  startedAt: number;
  endedAt: number;
  plannedDurationMs: number;
  actualDurationMs: number;
  pausedTotalMs: number;
  status: "completed" | "ended_early";
  weekdayIndex: number; // 0 = شنبه .. 6 = جمعه
  jalaliDateStr: string;
  startClock: string;
  endClock: string;
  isSample?: boolean;
}

export type SafetyConditionId =
  | "pregnancy"
  | "breastfeeding"
  | "eating_disorder"
  | "diabetes"
  | "chronic_condition"
  | "medications";

export interface FastingSafetyState {
  screened: boolean;
  selectedConditions: SafetyConditionId[];
  confirmedSuitable: boolean;
}

export interface FastingReminder {
  id: string;
  kind: "start" | "end" | "checkin" | "meal" | "custom";
  titleFa: string;
  enabled: boolean;
  time: string; // "HH:mm"
  weekdays: number[]; // 0..6
}

export interface FastingPersistedState {
  schedule: FastingSchedule;
  activeSession: ActiveFastingSession | null;
  lastOutcome: "not_started" | "completed" | "ended_early";
  history: FastingHistoryRecord[];
  checkIns: WellbeingCheckIn[];
  safety: FastingSafetyState;
  reminders: FastingReminder[];
}
