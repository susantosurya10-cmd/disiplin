import { useState, type FormEvent } from 'react';
import { Pencil, Plus } from 'lucide-react';
import type { Activity, TrackerState, WorkspaceConfig } from '../types/habit';
import { computeActivityStats } from '../utils/habitLogic';

interface GoalsViewProps {
  state: TrackerState;
  todayKey: string;
  onUpdateWorkspace: (patch: Partial<WorkspaceConfig>) => void;
  onEditActivity: (activity: Activity) => void;
  onAddActivity: () => void;
}

export function GoalsView({
  state,
  todayKey,
  onUpdateWorkspace,
  onEditActivity,
  onAddActivity,
}: GoalsViewProps) {
  const [isEditingMain, setIsEditingMain] = useState(false);
  const [titleDraft, setTitleDraft] = useState(state.workspace.title);
  const [goalDraft, setGoalDraft] = useState(state.workspace.mainGoal);
  const [periodDraft, setPeriodDraft] = useState(state.workspace.targetPeriod);

  function startEditMain() {
    setTitleDraft(state.workspace.title);
    setGoalDraft(state.workspace.mainGoal);
    setPeriodDraft(state.workspace.targetPeriod);
    setIsEditingMain(true);
  }

  function handleSaveMain(e: FormEvent) {
    e.preventDefault();
    onUpdateWorkspace({
      title: titleDraft.trim() || state.workspace.title,
      mainGoal: goalDraft.trim(),
      targetPeriod: periodDraft.trim() || state.workspace.targetPeriod,
    });
    setIsEditingMain(false);
  }

  return (
    <div className="space-y-8 animate-fade-up">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-[30px] font-semibold tracking-tight text-[#F1F3F5]">
            Tujuan & Fokus
          </h1>
          <p className="text-sm text-[#98A1AE]">
            Simpan alasan jelas di balik setiap kebiasaan agar konsistensi tetap bermakna.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddActivity}
          className="inline-flex items-center gap-2 rounded-lg bg-[#F1F3F5] text-[#0B0D10] px-4 py-2.5 text-sm font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Kegiatan</span>
        </button>
      </header>

      {/* Main Vision / Goal panel */}
      <section className="rounded-xl bg-[#12151A] border border-[#20252E] p-6 sm:p-7 space-y-5">
        {isEditingMain ? (
          <form onSubmit={handleSaveMain} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="goal-workspace-title"
                  className="block text-xs font-medium text-[#98A1AE]"
                >
                  Judul utama pelacak
                </label>
                <input
                  id="goal-workspace-title"
                  type="text"
                  maxLength={60}
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  className="w-full rounded-lg bg-[#0B0D10] border border-[#262D39] px-3.5 py-2.5 text-sm text-[#F1F3F5] focus:outline-none focus:border-emerald-500/80"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="goal-target-period"
                  className="block text-xs font-medium text-[#98A1AE]"
                >
                  Periode fokus
                </label>
                <input
                  id="goal-target-period"
                  type="text"
                  maxLength={40}
                  value={periodDraft}
                  onChange={(e) => setPeriodDraft(e.target.value)}
                  placeholder="Contoh: Konsistensi 90 Hari, Q1 2027"
                  className="w-full rounded-lg bg-[#0B0D10] border border-[#262D39] px-3.5 py-2.5 text-sm text-[#F1F3F5] focus:outline-none focus:border-emerald-500/80"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="goal-main-text"
                className="block text-xs font-medium text-[#98A1AE]"
              >
                Tujuan / visi utama
              </label>
              <textarea
                id="goal-main-text"
                rows={3}
                maxLength={280}
                value={goalDraft}
                onChange={(e) => setGoalDraft(e.target.value)}
                className="w-full rounded-lg bg-[#0B0D10] border border-[#262D39] px-3.5 py-2.5 text-sm text-[#F1F3F5] focus:outline-none focus:border-emerald-500/80 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditingMain(false)}
                className="px-4 py-2 rounded-lg border border-[#2A3240] text-xs font-medium text-[#D6DCE5] hover:bg-[#1A2029] transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#F1F3F5] text-[#0B0D10] text-xs font-semibold hover:bg-white transition-colors cursor-pointer"
              >
                Simpan Tujuan Utama
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2.5 max-w-2xl">
              <p className="text-xs text-[#8590A0]">
                Visi Utama · {state.workspace.targetPeriod}
              </p>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#F1F3F5] leading-snug text-balance">
                {state.workspace.mainGoal || 'Belum ada tujuan utama yang dituliskan.'}
              </h2>
            </div>

            <button
              type="button"
              onClick={startEditMain}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#262D39] bg-[#161B23] text-xs font-medium text-[#D6DCE5] hover:text-white hover:border-[#343E4E] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Ubah Visi</span>
            </button>
          </div>
        )}
      </section>

      {/* Per-activity goal statements */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-[#E5E9F0]">
          Daftar Tujuan per Kegiatan ({state.activities.length})
        </h2>

        {state.activities.length === 0 ? (
          <div className="rounded-xl bg-[#12151A] border border-[#20252E] px-6 py-12 text-center">
            <p className="text-sm text-[#8B95A5]">
              Belum ada kegiatan yang ditambahkan.
            </p>
          </div>
        ) : (
          <div className="rounded-xl bg-[#12151A] border border-[#20252E] divide-y divide-[#20252E]">
            {state.activities.map((act, index) => {
              const stats = computeActivityStats(state, act.id, todayKey);
              return (
                <article
                  key={act.id}
                  className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-[#151920] transition-colors"
                >
                  <div className="space-y-2 max-w-2xl">
                    <p className="text-xs text-[#7E8796] tabular-nums">
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{act.category}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>Target {act.target}</span>
                    </p>
                    <h3 className="text-base font-semibold text-[#F1F3F5]">
                      {act.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#A3ACB9]">
                      {act.goal}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                    <div className="text-left sm:text-right tabular-nums">
                      <p className="font-mono text-lg font-semibold text-emerald-400">
                        {stats.rateLast30}%
                      </p>
                      <p className="text-[11px] text-[#7E8796]">
                        30 hari · Beruntun {stats.currentStreak} hr
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEditActivity(act)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#262D39] text-xs font-medium text-[#D6DCE5] hover:bg-[#1B212A] hover:text-white transition-colors cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Ubah</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
