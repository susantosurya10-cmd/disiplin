import {
  CATEGORY_OPTIONS,
  type Activity,
  type ActivityInput,
  type ActivityStats,
  type CategoryOption,
  type DailyStats,
  type TrackerState,
  type WorkspaceConfig,
} from '../types/habit';
import { addDays, formatShortDate, getPastDateKeys, getTodayKey } from './dateUtils';

export const AUTH_USERNAME = 'surya';
export const AUTH_PASSWORD = 'sukses';

export interface AuthAccount {
  username: string;
  password: string;
  displayName: string;
  initial: string;
}

export const AUTH_ACCOUNTS: AuthAccount[] = [
  { username: 'surya', password: 'sukses', displayName: 'Surya', initial: 'S' },
  { username: 'testing', password: 'testing', displayName: 'Testing', initial: 'T' },
];

export function authenticateUser(
  username: string,
  password: string
): Omit<AuthAccount, 'password'> | null {
  const normalized = username.trim().toLowerCase();
  const matched = AUTH_ACCOUNTS.find(
    (acc) => acc.username === normalized && acc.password === password
  );
  if (!matched) return null;
  return {
    username: matched.username,
    displayName: matched.displayName,
    initial: matched.initial,
  };
}

export function validateCredentials(username: string, password: string): boolean {
  return authenticateUser(username, password) !== null;
}

export function validateActivityInput(input: ActivityInput): string | null {
  if (!input.title.trim()) {
    return 'Judul kegiatan tidak boleh kosong.';
  }
  if (input.title.trim().length > 80) {
    return 'Judul kegiatan maksimal 80 karakter.';
  }
  if (!input.goal.trim()) {
    return 'Tuliskan tujuan atau goal agar alasan kegiatan tetap jelas.';
  }
  if (input.goal.trim().length > 240) {
    return 'Tujuan kegiatan maksimal 240 karakter.';
  }
  return null;
}

export function generateId(prefix = 'act'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createActivity(
  state: TrackerState,
  input: ActivityInput,
  todayKey: string = getTodayKey()
): TrackerState {
  const newActivity: Activity = {
    id: generateId(),
    title: input.title.trim(),
    goal: input.goal.trim(),
    category: input.category,
    target: input.target.trim() || 'Harian',
    createdAt: todayKey,
  };
  return {
    ...state,
    activities: [newActivity, ...state.activities],
  };
}

export function updateActivity(
  state: TrackerState,
  activityId: string,
  input: ActivityInput
): TrackerState {
  return {
    ...state,
    activities: state.activities.map((item) =>
      item.id === activityId
        ? {
            ...item,
            title: input.title.trim(),
            goal: input.goal.trim(),
            category: input.category,
            target: input.target.trim() || 'Harian',
          }
        : item
    ),
  };
}

export function deleteActivity(state: TrackerState, activityId: string): TrackerState {
  const nextCompletions: Record<string, string[]> = {};
  for (const [dateKey, ids] of Object.entries(state.completions)) {
    const filtered = ids.filter((id) => id !== activityId);
    if (filtered.length > 0) {
      nextCompletions[dateKey] = filtered;
    }
  }
  return {
    ...state,
    activities: state.activities.filter((item) => item.id !== activityId),
    completions: nextCompletions,
  };
}

export function updateWorkspace(
  state: TrackerState,
  workspace: Partial<WorkspaceConfig>
): TrackerState {
  return {
    ...state,
    workspace: {
      title: workspace.title?.trim() || state.workspace.title,
      mainGoal:
        workspace.mainGoal !== undefined
          ? workspace.mainGoal.trim()
          : state.workspace.mainGoal,
      targetPeriod: workspace.targetPeriod?.trim() || state.workspace.targetPeriod,
    },
  };
}

export function toggleCompletion(
  state: TrackerState,
  dateKey: string,
  activityId: string
): TrackerState {
  const existing = state.completions[dateKey] ?? [];
  const hasId = existing.includes(activityId);
  const nextIds = hasId
    ? existing.filter((id) => id !== activityId)
    : [...existing, activityId];

  const nextCompletions = { ...state.completions };
  if (nextIds.length === 0) {
    delete nextCompletions[dateKey];
  } else {
    nextCompletions[dateKey] = nextIds;
  }

  return {
    ...state,
    completions: nextCompletions,
  };
}

export function isActivityCompletedOn(
  state: TrackerState,
  dateKey: string,
  activityId: string
): boolean {
  return (state.completions[dateKey] ?? []).includes(activityId);
}

export function computeDailyCompletion(state: TrackerState, dateKey: string): DailyStats {
  const total = state.activities.length;
  const activeIds = new Set(state.activities.map((a) => a.id));
  const completedIds = (state.completions[dateKey] ?? []).filter((id) => activeIds.has(id));
  const completed = completedIds.length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    dateKey,
    label: formatShortDate(dateKey),
    shortLabel: dateKey.slice(8, 10),
    completed,
    total,
    percentage,
  };
}

export function computeDailySeries(
  state: TrackerState,
  endDateKey: string,
  days: number
): DailyStats[] {
  return getPastDateKeys(endDateKey, days).map((dk) => computeDailyCompletion(state, dk));
}

export function computeCurrentStreak(
  completions: Record<string, string[]>,
  activityId: string,
  referenceDateKey: string
): number {
  let cursor = referenceDateKey;
  const completedToday = (completions[cursor] ?? []).includes(activityId);

  // If not yet checked today, check from yesterday so active streaks remain visible
  if (!completedToday) {
    cursor = addDays(cursor, -1);
    if (!(completions[cursor] ?? []).includes(activityId)) {
      return 0;
    }
  }

  let streak = 0;
  for (let i = 0; i < 3650; i++) {
    if ((completions[cursor] ?? []).includes(activityId)) {
      streak++;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }
  return streak;
}

export function computeBestStreak(
  completions: Record<string, string[]>,
  activityId: string,
  endDateKey: string,
  lookbackDays = 180
): number {
  const keys = getPastDateKeys(endDateKey, lookbackDays);
  let best = 0;
  let running = 0;
  for (const key of keys) {
    if ((completions[key] ?? []).includes(activityId)) {
      running++;
      if (running > best) best = running;
    } else {
      running = 0;
    }
  }
  return best;
}

export function computeActivityStats(
  state: TrackerState,
  activityId: string,
  todayKey: string
): ActivityStats {
  const last30 = getPastDateKeys(todayKey, 30);
  const last7 = last30.slice(-7);

  const completedLast30 = last30.filter((k) =>
    (state.completions[k] ?? []).includes(activityId)
  ).length;
  const completedLast7 = last7.filter((k) =>
    (state.completions[k] ?? []).includes(activityId)
  ).length;

  return {
    activityId,
    currentStreak: computeCurrentStreak(state.completions, activityId, todayKey),
    bestStreak: computeBestStreak(state.completions, activityId, todayKey, 180),
    completedLast30,
    totalDays30: 30,
    rateLast30: Math.round((completedLast30 / 30) * 100),
    completedLast7,
    rateLast7: Math.round((completedLast7 / 7) * 100),
  };
}

export function computePerfectDayStreak(
  state: TrackerState,
  todayKey: string
): number {
  if (state.activities.length === 0) return 0;

  let cursor = todayKey;
  const todayStats = computeDailyCompletion(state, cursor);
  if (todayStats.completed < todayStats.total) {
    cursor = addDays(cursor, -1);
    const yesterdayStats = computeDailyCompletion(state, cursor);
    if (yesterdayStats.completed < yesterdayStats.total) {
      return 0;
    }
  }

  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const s = computeDailyCompletion(state, cursor);
    if (s.total > 0 && s.completed === s.total) {
      streak++;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }
  return streak;
}

export function computeAverageRate(series: DailyStats[]): number {
  if (series.length === 0) return 0;
  const sum = series.reduce((acc, item) => acc + item.percentage, 0);
  return Math.round(sum / series.length);
}

/** Deterministic PRNG for realistic initial demo history */
function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createInitialState(todayKey: string = getTodayKey()): TrackerState {
  const createdBase = addDays(todayKey, -90);
  const activities: Activity[] = [
    {
      id: 'act_olahraga',
      title: 'Olahraga Pagi 30 Menit',
      goal: 'Menjaga kebugaran tubuh, energi stabil sepanjang hari, dan mengurangi rasa mudah lelah saat bekerja.',
      category: 'Kesehatan',
      target: '30 menit',
      createdAt: createdBase,
    },
    {
      id: 'act_membaca',
      title: 'Membaca Buku Non-Fiksi',
      goal: 'Menambah wawasan strategi, komunikasi, dan pengambilan keputusan dengan menuntaskan minimal 1 buku per bulan.',
      category: 'Belajar',
      target: '15 halaman',
      createdAt: createdBase,
    },
    {
      id: 'act_deepwork',
      title: 'Fokus Kerja Tanpa Distraksi',
      goal: 'Menyelesaikan prioritas terpenting lebih cepat tanpa menunda sehingga kualitas karya terus meningkat.',
      category: 'Produktivitas',
      target: '90 menit',
      createdAt: createdBase,
    },
    {
      id: 'act_finansial',
      title: 'Catat Pengeluaran Harian',
      goal: 'Mengontrol arus kas dengan sadar dan membangun disiplin menabung untuk dana darurat serta investasi jangka panjang.',
      category: 'Finansial',
      target: '5 menit',
      createdAt: createdBase,
    },
    {
      id: 'act_evaluasi',
      title: 'Refleksi & Rencana Besok',
      goal: 'Menutup hari dengan pikiran tenang, mengevaluasi pencapaian kecil, dan menyiapkan 3 prioritas esok hari.',
      category: 'Ibadah',
      target: '10 menit',
      createdAt: createdBase,
    },
  ];

  // Deterministic 84-day (12 week) history so charts, heatmap, and streaks look authentic immediately
  const rand = seededRandom(20261231);
  const probabilities: Record<string, number> = {
    act_olahraga: 0.72,
    act_membaca: 0.66,
    act_deepwork: 0.78,
    act_finansial: 0.84,
    act_evaluasi: 0.58,
  };

  const completions: Record<string, string[]> = {};
  const historyDays = getPastDateKeys(todayKey, 84);

  historyDays.forEach((dk, index) => {
    const isToday = index === historyDays.length - 1;
    const isYesterday = index === historyDays.length - 2;
    const done: string[] = [];

    if (isToday) {
      // Leave 2 habits unchecked today so user can immediately experience checking them off
      done.push('act_olahraga', 'act_deepwork', 'act_finansial');
    } else if (isYesterday) {
      done.push('act_olahraga', 'act_membaca', 'act_deepwork', 'act_finansial');
    } else {
      // Natural gradual progression across 12 weeks
      const progressionBoost = (index / historyDays.length) * 0.22;
      for (const act of activities) {
        if (rand() < Math.min(0.95, probabilities[act.id] + progressionBoost - 0.14)) {
          done.push(act.id);
        }
      }
    }

    if (done.length > 0) {
      completions[dk] = done;
    }
  });

  return {
    workspace: {
      title: 'Ritme Harian',
      mainGoal:
        'Membangun disiplin kecil setiap hari agar tubuh lebih sehat, fokus lebih tajam, dan arah hidup terukur dengan konsisten.',
      targetPeriod: 'Konsistensi 90 Hari',
    },
    activities,
    completions,
  };
}

export function isValidCategory(value: unknown): value is CategoryOption {
  return typeof value === 'string' && (CATEGORY_OPTIONS as string[]).includes(value);
}

export function parseImportedState(rawJson: string): TrackerState | null {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return null;

    const obj = parsed as Record<string, unknown>;
    if (!Array.isArray(obj.activities) || !obj.completions || typeof obj.completions !== 'object') {
      return null;
    }

    const ws = (obj.workspace && typeof obj.workspace === 'object'
      ? obj.workspace
      : {}) as Record<string, unknown>;

    const activities: Activity[] = obj.activities
      .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
      .map((item, idx) => ({
        id: typeof item.id === 'string' && item.id.trim() ? item.id : `act_imp_${idx}`,
        title: typeof item.title === 'string' ? item.title.trim() : 'Kegiatan Tanpa Judul',
        goal: typeof item.goal === 'string' ? item.goal.trim() : '',
        category: isValidCategory(item.category) ? item.category : 'Lainnya',
        target: typeof item.target === 'string' && item.target.trim() ? item.target.trim() : 'Harian',
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : getTodayKey(),
      }))
      .filter((a) => a.title.length > 0);

    const completions: Record<string, string[]> = {};
    for (const [key, val] of Object.entries(obj.completions as Record<string, unknown>)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(key) && Array.isArray(val)) {
        const clean = val.filter((id): id is string => typeof id === 'string');
        if (clean.length > 0) {
          completions[key] = clean;
        }
      }
    }

    return {
      workspace: {
        title: typeof ws.title === 'string' && ws.title.trim() ? ws.title.trim() : 'Ritme Harian',
        mainGoal: typeof ws.mainGoal === 'string' ? ws.mainGoal.trim() : '',
        targetPeriod:
          typeof ws.targetPeriod === 'string' && ws.targetPeriod.trim()
            ? ws.targetPeriod.trim()
            : 'Konsistensi 90 Hari',
      },
      activities,
      completions,
    };
  } catch {
    return null;
  }
}
