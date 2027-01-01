const INDO_DAYS_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const INDO_DAYS_FULL = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];
const INDO_MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];
const INDO_MONTHS_FULL = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function getTodayKey(now: Date = new Date()): string {
  return formatDateKey(now);
}

export function addDays(dateKey: string, delta: number): string {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + delta);
  return formatDateKey(date);
}

/** Returns chronological array of `count` dateKeys ending at `endDateKey` (inclusive). */
export function getPastDateKeys(endDateKey: string, count: number): string[] {
  const keys: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    keys.push(addDays(endDateKey, -i));
  }
  return keys;
}

export function getDayShortName(dateKey: string): string {
  return INDO_DAYS_SHORT[parseDateKey(dateKey).getDay()];
}

export function getDayNumber(dateKey: string): number {
  return parseDateKey(dateKey).getDate();
}

export function formatShortDate(dateKey: string): string {
  const d = parseDateKey(dateKey);
  return `${d.getDate()} ${INDO_MONTHS_SHORT[d.getMonth()]}`;
}

export function formatFullDate(dateKey: string): string {
  const d = parseDateKey(dateKey);
  return `${INDO_DAYS_FULL[d.getDay()]}, ${d.getDate()} ${INDO_MONTHS_FULL[d.getMonth()]} ${d.getFullYear()}`;
}

export function isFutureDate(dateKey: string, todayKey: string): boolean {
  return dateKey > todayKey;
}
