
export type DisciplineStatus = "active" | "paused" | "overcome";

export type UrgeOutcome = "resisted" | "gave-in" | "passed";

export interface DisciplineChallenge {
  id: string;
  title: string;
  description: string;
  category: string;
  reason: string;
  status: DisciplineStatus;
  startDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface UrgeRecord {
  id: string;
  challengeId: string;
  date: string;
  time: string;
  trigger: string;
  intensity: number;
  outcome: UrgeOutcome;
  response: string;
  createdAt: string;
}

export interface DisciplineDailyRecord {
  date: string;
  challengesWorkedOn: string[];
  reflection: string;
  lesson: string;
  tomorrowCommitment: string;
  updatedAt: string;
}
