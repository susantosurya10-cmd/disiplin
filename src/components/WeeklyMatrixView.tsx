import { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { TrackerState } from '../types/habit';
import {
  addDays,
  formatShortDate,
  getDayNumber,
  getDayShortName,
  getPastDateKeys,
} from '../utils/dateUtils';
import {
  computeActivityStats,
  computeDailyCompletion,
  isActivityCompletedOn,
} from '../utils/habitLogic';

interface WeeklyMatrixViewProps {
  state: TrackerState;
  todayKey: string;
  onToggleCompletion: (dateKey: string, activityId: string) => void;
  onAddActivity: () => void;
}

export function WeeklyMatrixView({
  state,
  todayKey,
  onToggleCompletion,
  onAddActivity,
}: WeeklyMatrixViewProps) {
  const [weekOffset, setWeekOffset] = useState(0);

  const endDate = useMemo(() => addDays(todayKey, weekOffset * 7), [todayKey, weekOffset]);
  const days = useMemo(() => getPastDateKeys(endDate, 7), [endDate]);
  const rangeLabel = `${formatShortDate(days[0])} — ${formatShortDate(days[days.length - 1])}`;

  return (
    <div className="space-y-8 animate-fade-up">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-[30px] font-semibold tracking-tight text-[#F1F3F5]">
            Matriks Mingguan
          </h1>
          <p className="text-sm text-[#98A1AE]">
            Tinjau dan centang konsistensi seluruh kegiatan dalam rentang tujuh hari.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <button
            type="button"
            onClick={() => setWeekOffset((o) => o - 1)}
            aria-label="Minggu sebelumnya"
            className="h-9 w-9 flex items-center justify-center rounded-lg border border-[#20252E] bg-[#12151A] text-[#98A1AE] hover:text-[#F1F3F5] hover:border-[#2E3643] transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono text-xs tabular-nums text-[#D6DCE5] px-2 whitespace-nowrap">
            {rangeLabel}
          </span>
          <button
            type="button"
            disabled={weekOffset >= 0}
            onClick={() => setWeekOffset((o) => Math.min(0, o + 1))}
            aria-label="Minggu berikutnya"
            className="h-9 w-9 flex items-center justify-center rounded-lg border border-[#20252E] bg-[#12151A] text-[#98A1AE] hover:text-[#F1F3F5] hover:border-[#2E3643] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          {weekOffset < 0 && (
            <button
              type="button"
              onClick={() => setWeekOffset(0)}
              className="ml-1 px-3 py-2 rounded-lg border border-[#252C37] bg-[#141820] text-xs font-medium text-[#D6DCE5] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Minggu Ini
            </button>
          )}
        </div>
      </header>

      {state.activities.length === 0 ? (
        <div className="rounded-xl bg-[#12151A] border border-[#20252E] px-6 py-14 text-center space-y-4">
          <p className="text-sm text-[#98A1AE]">
            Tambahkan kegiatan terlebih dahulu untuk melihat matriks mingguan.
          </p>
          <button
            type="button"
            onClick={onAddActivity}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F1F3F5] text-[#0B0D10] px-4 py-2 text-sm font-semibold hover:bg-white transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Kegiatan</span>
          </button>
        </div>
      ) : (
        <div className="rounded-xl bg-[#12151A] border border-[#20252E] overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse">
            <thead>
              <tr className="border-b border-[#20252E]">
                <th
                  scope="col"
                  className="text-left text-xs font-medium text-[#8590A0] px-5 py-4 w-[280px]"
                >
                  Kegiatan & Tujuan
                </th>
                {days.map((dk) => {
                  const isToday = dk === todayKey;
                  return (
                    <th
                      key={dk}
                      scope="col"
                      className="text-center px-2 py-3.5 w-[70px]"
                    >
                      <div className="flex flex-col items-center gap-0.5">
                        <span className="text-[11px] font-normal text-[#7E8796]">
                          {getDayShortName(dk)}
                        </span>
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums ${
                            isToday ? 'text-emerald-400' : 'text-[#D6DCE5]'
                          }`}
                        >
                          {getDayNumber(dk)}
                        </span>
                      </div>
                    </th>
                  );
                })}
                <th
                  scope="col"
                  className="text-right text-xs font-medium text-[#8590A0] px-5 py-4 w-[92px]"
                >
                  Pekan
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#20252E]">
              {state.activities.map((act) => {
                const doneInWeek = days.filter((dk) =>
                  isActivityCompletedOn(state, dk, act.id)
                ).length;
                const stats = computeActivityStats(state, act.id, todayKey);

                return (
                  <tr key={act.id} className="hover:bg-[#161A21] transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="space-y-0.5">
                        <p className="text-sm font-medium text-[#F1F3F5] truncate max-w-[250px]">
                          {act.title}
                        </p>
                        <p className="text-xs text-[#7E8796] truncate max-w-[250px]">
                          {act.category} · Beruntun {stats.currentStreak} hr
                        </p>
                      </div>
                    </td>
                    {days.map((dk) => {
                      const done = isActivityCompletedOn(state, dk, act.id);
                      return (
                        <td key={dk} className="px-2 py-3.5 text-center">
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={done}
                            aria-label={`${act.title} pada ${formatShortDate(dk)}`}
                            onClick={() => onToggleCompletion(dk, act.id)}
                            className={`mx-auto h-8 w-8 rounded-lg border flex items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70 ${
                              done
                                ? 'bg-emerald-500 border-emerald-500 text-[#0B0D10]'
                                : 'bg-[#0B0D10] border-[#2A3240] hover:border-emerald-500/60'
                            }`}
                          >
                            {done && <Check className="h-4 w-4 stroke-[2.75]" />}
                          </button>
                        </td>
                      );
                    })}
                    <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-[#D6DCE5]">
                      {doneInWeek}/7
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-[#262D39] bg-[#0F1216]">
                <td className="px-5 py-3 text-xs font-medium text-[#8B95A5]">
                  Total harian
                </td>
                {days.map((dk) => {
                  const ds = computeDailyCompletion(state, dk);
                  return (
                    <td
                      key={dk}
                      className={`px-2 py-3 text-center font-mono text-xs tabular-nums ${
                        ds.total > 0 && ds.completed === ds.total
                          ? 'text-emerald-400 font-semibold'
                          : 'text-[#98A1AE]'
                      }`}
                    >
                      {ds.percentage}%
                    </td>
                  );
                })}
                <td className="px-5 py-3 text-right font-mono text-xs tabular-nums text-emerald-400 font-medium">
                  {Math.round(
                    days.reduce(
                      (acc, dk) => acc + computeDailyCompletion(state, dk).percentage,
                      0
                    ) / days.length
                  )}
                  %
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
