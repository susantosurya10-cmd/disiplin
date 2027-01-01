import { useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  type Activity,
  type CategoryOption,
  type TrackerState,
} from '../types/habit';
import {
  addDays,
  formatFullDate,
  getDayNumber,
  getDayShortName,
  getPastDateKeys,
} from '../utils/dateUtils';
import {
  computeActivityStats,
  computeAverageRate,
  computeDailyCompletion,
  computeDailySeries,
  isActivityCompletedOn,
} from '../utils/habitLogic';

type StatusFilter = 'semua' | 'belum' | 'selesai';

interface ChecklistViewProps {
  state: TrackerState;
  todayKey: string;
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  onToggleCompletion: (dateKey: string, activityId: string) => void;
  onAddActivity: () => void;
  onEditActivity: (activity: Activity) => void;
  onDeleteActivity: (activity: Activity) => void;
  onUpdateWorkspaceTitle: (title: string) => void;
}

export function ChecklistView({
  state,
  todayKey,
  selectedDate,
  onSelectDate,
  onToggleCompletion,
  onAddActivity,
  onEditActivity,
  onDeleteActivity,
  onUpdateWorkspaceTitle,
}: ChecklistViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('semua');
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | CategoryOption>('Semua');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(state.workspace.title);
  const [lastToggledId, setLastToggledId] = useState<string | null>(null);

  const selectedStats = useMemo(
    () => computeDailyCompletion(state, selectedDate),
    [state, selectedDate]
  );
  const avg7 = useMemo(
    () => computeAverageRate(computeDailySeries(state, todayKey, 7)),
    [state, todayKey]
  );
  const avg30 = useMemo(
    () => computeAverageRate(computeDailySeries(state, todayKey, 30)),
    [state, todayKey]
  );

  // Build 7-day strip ending on todayKey or anchored around selectedDate
  const stripEnd = selectedDate > todayKey ? selectedDate : todayKey;
  const stripDays = useMemo(() => getPastDateKeys(stripEnd, 7), [stripEnd]);

  const activityStatsMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof computeActivityStats>>();
    for (const act of state.activities) {
      map.set(act.id, computeActivityStats(state, act.id, todayKey));
    }
    return map;
  }, [state, todayKey]);

  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.activities.filter((act) => {
      const done = isActivityCompletedOn(state, selectedDate, act.id);
      if (statusFilter === 'selesai' && !done) return false;
      if (statusFilter === 'belum' && done) return false;
      if (categoryFilter !== 'Semua' && act.category !== categoryFilter) return false;
      if (q) {
        const hay = `${act.title} ${act.goal} ${act.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state, selectedDate, statusFilter, categoryFilter, searchQuery]);

  function handleSaveTitle(e: FormEvent) {
    e.preventDefault();
    const cleaned = draftTitle.trim();
    if (cleaned) {
      onUpdateWorkspaceTitle(cleaned);
    } else {
      setDraftTitle(state.workspace.title);
    }
    setIsEditingTitle(false);
  }

  function handleToggle(activityId: string) {
    setLastToggledId(activityId);
    onToggleCompletion(selectedDate, activityId);
  }

  const isSelectedToday = selectedDate === todayKey;

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header row */}
      <header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-2 min-w-0 max-w-2xl">
          {isEditingTitle ? (
            <form onSubmit={handleSaveTitle} className="flex items-center gap-2">
              <label htmlFor="workspace-title-inline" className="sr-only">
                Judul pelacak kegiatan
              </label>
              <input
                id="workspace-title-inline"
                autoFocus
                type="text"
                maxLength={60}
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                onBlur={handleSaveTitle}
                className="bg-[#12151A] border border-emerald-500/70 rounded-lg px-3 py-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#F1F3F5] focus:outline-none w-full max-w-md"
              />
            </form>
          ) : (
            <div className="flex items-center gap-2 group">
              <h1 className="text-2xl sm:text-[32px] font-semibold tracking-tight text-[#F1F3F5] leading-tight text-balance">
                {state.workspace.title}
              </h1>
              <button
                type="button"
                onClick={() => {
                  setDraftTitle(state.workspace.title);
                  setIsEditingTitle(true);
                }}
                aria-label="Ubah judul halaman utama"
                title="Ubah judul"
                className="h-8 w-8 flex items-center justify-center rounded-lg text-[#727C8A] hover:text-[#F1F3F5] hover:bg-[#181C23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 transition-colors shrink-0 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {state.workspace.mainGoal && (
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#98A1AE]">
              {state.workspace.mainGoal}
            </p>
          )}

          <p className="text-xs text-[#7E8796]">
            {formatFullDate(selectedDate)}
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{state.workspace.targetPeriod}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onAddActivity}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#F1F3F5] text-[#0B0D10] px-4 py-2.5 text-sm font-semibold hover:bg-white active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D10] transition-all whitespace-nowrap shrink-0 cursor-pointer self-start"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Kegiatan</span>
        </button>
      </header>

      {/* Flat 4-column summary strip (no nested box clutter) */}
      <section
        aria-label="Ringkasan konsistensi"
        className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-5 border-y border-[#20252E]"
      >
        <div className="space-y-1">
          <p className="text-xs text-[#8590A0]">
            {isSelectedToday ? 'Selesai hari ini' : 'Selesai tanggal ini'}
          </p>
          <p className="font-mono text-2xl font-semibold tracking-tight text-[#F1F3F5] tabular-nums">
            {selectedStats.completed}
            <span className="text-[#727C8A] font-normal text-lg">/{selectedStats.total}</span>
            <span className="ml-2 text-sm font-medium text-emerald-400">
              {selectedStats.percentage}%
            </span>
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-xs text-[#8590A0]">Rata-rata 7 hari</p>
          <p className="font-mono text-2xl font-semibold tracking-tight text-[#F1F3F5] tabular-nums">
            {avg7}%
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-xs text-[#8590A0]">Rata-rata 30 hari</p>
          <p className="font-mono text-2xl font-semibold tracking-tight text-[#F1F3F5] tabular-nums">
            {avg30}%
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-xs text-[#8590A0]">Total kegiatan aktif</p>
          <p className="font-mono text-2xl font-semibold tracking-tight text-[#F1F3F5] tabular-nums">
            {state.activities.length}
          </p>
        </div>
      </section>

      {/* 7-day quick date strip + progress bar */}
      <section aria-label="Pilih tanggal checklist" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectDate(addDays(selectedDate, -1))}
              aria-label="Hari sebelumnya"
              className="h-9 w-9 flex items-center justify-center rounded-lg border border-[#20252E] bg-[#12151A] text-[#98A1AE] hover:text-[#F1F3F5] hover:border-[#2E3643] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectDate(addDays(selectedDate, 1))}
              aria-label="Hari berikutnya"
              className="h-9 w-9 flex items-center justify-center rounded-lg border border-[#20252E] bg-[#12151A] text-[#98A1AE] hover:text-[#F1F3F5] hover:border-[#2E3643] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            {!isSelectedToday && (
              <button
                type="button"
                onClick={() => onSelectDate(todayKey)}
                className="ml-1 px-3 py-1.5 rounded-lg border border-[#252C37] bg-[#141820] text-xs font-medium text-[#D6DCE5] hover:text-white hover:border-[#343E4E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Kembali ke Hari Ini
              </button>
            )}
          </div>

          <span className="font-mono text-xs tabular-nums text-[#8590A0] hidden sm:inline">
            {selectedStats.percentage}% tercapai
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {stripDays.map((dk) => {
            const isSelected = dk === selectedDate;
            const isToday = dk === todayKey;
            const ds = computeDailyCompletion(state, dk);
            const allDone = ds.total > 0 && ds.completed === ds.total;
            return (
              <button
                key={dk}
                type="button"
                onClick={() => onSelectDate(dk)}
                aria-pressed={isSelected}
                aria-label={`${formatFullDate(dk)}, ${ds.completed} dari ${ds.total} selesai`}
                className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                  isSelected
                    ? 'bg-[#1B212A] border-emerald-500/70 text-[#F1F3F5]'
                    : 'bg-[#12151A] border-[#20252E] text-[#98A1AE] hover:bg-[#171B22] hover:border-[#2B3340] hover:text-[#E5E9F0]'
                }`}
              >
                <span className="text-[11px] text-[#8590A0]">{getDayShortName(dk)}</span>
                <span
                  className={`font-mono text-sm font-semibold tabular-nums mt-0.5 ${
                    isSelected ? 'text-[#F1F3F5]' : isToday ? 'text-emerald-400' : ''
                  }`}
                >
                  {getDayNumber(dk)}
                </span>
                <span
                  className={`font-mono text-[10px] tabular-nums mt-1 ${
                    allDone
                      ? 'text-emerald-400'
                      : ds.completed > 0
                        ? 'text-[#98A1AE]'
                        : 'text-[#5C6573]'
                  }`}
                >
                  {ds.completed}/{ds.total}
                </span>
              </button>
            );
          })}
        </div>

        {/* Hairline completion progress bar */}
        <div
          role="progressbar"
          aria-label="Progres checklist harian"
          aria-valuenow={selectedStats.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1.5 w-full rounded-full bg-[#1A1F27] overflow-hidden"
        >
          <div
            className="h-full rounded-full bg-emerald-500 transition-[width] duration-300 ease-out"
            style={{ width: `${selectedStats.percentage}%` }}
          />
        </div>
      </section>

      {/* Filters & Search */}
      <section aria-label="Filter daftar kegiatan" className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Segmented status filter */}
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#12151A] border border-[#20252E] self-start">
            {(
              [
                { id: 'semua', label: 'Semua' },
                { id: 'belum', label: 'Belum' },
                { id: 'selesai', label: 'Selesai' },
              ] as { id: StatusFilter; label: string }[]
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${
                    active
                      ? 'bg-[#222833] text-[#F1F3F5]'
                      : 'text-[#8B95A5] hover:text-[#D6DCE5]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[#727C8A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="search-activities" className="sr-only">
                Cari kegiatan atau tujuan
              </label>
              <input
                id="search-activities"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kegiatan..."
                className="w-full sm:w-56 rounded-lg bg-[#12151A] border border-[#20252E] pl-9 pr-8 py-2 text-xs text-[#F1F3F5] placeholder-[#6E7887] focus:outline-none focus:border-emerald-500/70 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#727C8A] hover:text-[#F1F3F5] p-0.5 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <label htmlFor="filter-category" className="sr-only">
              Filter kategori
            </label>
            <select
              id="filter-category"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'Semua' | CategoryOption)
              }
              className="rounded-lg bg-[#12151A] border border-[#20252E] px-3 py-2 text-xs text-[#D6DCE5] focus:outline-none focus:border-emerald-500/70 transition-colors cursor-pointer"
            >
              <option value="Semua">Semua kategori</option>
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Checklist container (single elevation, hairline row dividers) */}
        {state.activities.length === 0 ? (
          <div className="rounded-xl bg-[#12151A] border border-[#20252E] px-6 py-14 text-center space-y-4">
            <div className="space-y-1.5 max-w-md mx-auto">
              <h2 className="text-base font-semibold text-[#F1F3F5]">
                Belum ada kegiatan terdaftar
              </h2>
              <p className="text-sm text-[#8B95A5]">
                Mulai dengan menambahkan satu kebiasaan harian beserta tujuan yang ingin Anda capai.
              </p>
            </div>
            <button
              type="button"
              onClick={onAddActivity}
              className="inline-flex items-center gap-2 rounded-lg bg-[#F1F3F5] text-[#0B0D10] px-4 py-2 text-sm font-semibold hover:bg-white transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Kegiatan Pertama</span>
            </button>
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="rounded-xl bg-[#12151A] border border-[#20252E] px-6 py-12 text-center space-y-3">
            <p className="text-sm text-[#98A1AE]">
              Tidak ada kegiatan yang cocok dengan filter saat ini.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('semua');
                setCategoryFilter('Semua');
              }}
              className="px-3.5 py-1.5 rounded-lg border border-[#2A3240] text-xs font-medium text-[#E5E9F0] hover:bg-[#191E26] transition-colors cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <ul
            data-testid="checklist-items"
            className="rounded-xl bg-[#12151A] border border-[#20252E] divide-y divide-[#20252E] overflow-hidden"
          >
            {filteredActivities.map((act) => {
              const completed = isActivityCompletedOn(state, selectedDate, act.id);
              const stats = activityStatsMap.get(act.id);
              const animatePop = lastToggledId === act.id;

              return (
                <li
                  key={act.id}
                  className={`group flex items-start gap-4 px-5 py-4 transition-colors duration-150 ${
                    completed ? 'bg-[#101418]' : 'hover:bg-[#161A21]'
                  }`}
                >
                  {/* Accessible tactile checkbox button */}
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={completed}
                    aria-label={`${completed ? 'Batalkan' : 'Tandai selesai'} '${act.title}'`}
                    onClick={() => handleToggle(act.id)}
                    className={`mt-0.5 h-6 w-6 rounded-md border flex items-center justify-center shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70 ${
                      completed
                        ? 'bg-emerald-500 border-emerald-500 text-[#0B0D10]'
                        : 'bg-[#0B0D10] border-[#333C4B] hover:border-emerald-500/70'
                    } ${animatePop ? 'animate-check-pop' : ''}`}
                  >
                    {completed && (
                      <Check
                        className={`h-3.5 w-3.5 stroke-[2.75] ${
                          animatePop ? 'animate-check-stroke' : ''
                        }`}
                      />
                    )}
                  </button>

                  {/* Title, goal & unboxed metadata */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <span
                        className={`text-[15px] font-medium leading-snug transition-colors ${
                          completed
                            ? 'text-[#7C8696] line-through decoration-[#4C5564]'
                            : 'text-[#F1F3F5]'
                        }`}
                      >
                        {act.title}
                      </span>
                      {completed && (
                        <span className="text-xs font-medium text-emerald-400">
                          Selesai
                        </span>
                      )}
                    </div>

                    <p
                      className={`text-sm leading-relaxed ${
                        completed ? 'text-[#7F8A9C]' : 'text-[#98A1AE]'
                      }`}
                    >
                      Tujuan: {act.goal}
                    </p>

                    <p className="text-xs text-[#7E8796] tabular-nums">
                      <span>{act.category}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>Target {act.target}</span>
                      {stats && (
                        <>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span
                            className={
                              stats.currentStreak > 0 ? 'text-[#C2CBD7]' : 'text-[#7E8796]'
                            }
                          >
                            Beruntun {stats.currentStreak} hari
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  {/* Action affordances */}
                  <div className="flex items-center gap-1 shrink-0 pt-0.5">
                    <button
                      type="button"
                      onClick={() => onEditActivity(act)}
                      aria-label={`Ubah '${act.title}'`}
                      title="Ubah kegiatan"
                      className="h-9 w-9 flex items-center justify-center rounded-lg text-[#7E8796] hover:text-[#F1F3F5] hover:bg-[#202631] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 transition-colors cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteActivity(act)}
                      aria-label={`Hapus '${act.title}'`}
                      title="Hapus kegiatan"
                      className="h-9 w-9 flex items-center justify-center rounded-lg text-[#7E8796] hover:text-rose-400 hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
