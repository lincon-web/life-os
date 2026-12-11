
export interface EveningEntry {
  date: string;

  // Examination of character
  speech: string;
  action: string;
  judgement: string;

  // Personal accountability
  progress: string;
  unfinished: string;
  habitsResisted: string;
  faultsResisted: string;
  gratitude: string;

  // Growth and correction
  lessons: string;
  tomorrowChanges: string;
  tomorrowCommitments: string;

  // Completion
  completed: boolean;
  updatedAt: string;
}
