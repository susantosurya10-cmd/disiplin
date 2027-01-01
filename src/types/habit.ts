export type CategoryOption =
  | 'Kesehatan'
  | 'Produktivitas'
  | 'Belajar'
  | 'Finansial'
  | 'Ibadah'
  | 'Lainnya';

export const CATEGORY_OPTIONS: CategoryOption[] = [
  'Kesehatan',
  'Produktivitas',
  'Belajar',
  'Finansial',
  'Ibadah',
  'Lainnya',
];

export type ViewId = 'hari-ini' | 'mingguan' | 'grafik' | 'tujuan' | 'pengaturan';

export interface Activity {
  id: string;
  title: string;
  goal: string;
  category: CategoryOption;
  target: string;
  createdAt: string; // YYYY-MM-DD
}

export interface WorkspaceConfig {
  title: string;
  mainGoal: string;
  targetPeriod: string;
}

export interface TrackerState {
  workspace: WorkspaceConfig;
  activities: Activity[];
  /** Map of dateKey (YYYY-MM-DD) -> array of completed activity IDs */
  completions: Record<string, string[]>;
}

export interface DailyStats {
  dateKey: string;
  label: string;
  shortLabel: string;
  completed: number;
  total: number;
  percentage: number;
}

export interface ActivityStats {
  activityId: string;
  currentStreak: number;
  bestStreak: number;
  completedLast30: number;
  totalDays30: number;
  rateLast30: number;
  completedLast7: number;
  rateLast7: number;
}

export interface ActivityInput {
  title: string;
  goal: string;
  category: CategoryOption;
  target: string;
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error' | 'info';
}
