import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import type { TrackerState, WorkspaceConfig } from '../types/habit';
import { parseImportedState } from '../utils/habitLogic';

interface SettingsViewProps {
  state: TrackerState;
  onUpdateWorkspace: (patch: Partial<WorkspaceConfig>) => void;
  onImportState: (nextState: TrackerState) => void;
  onRequestReset: () => void;
  onNotify: (text: string, tone?: 'success' | 'error' | 'info') => void;
}

export function SettingsView({
  state,
  onUpdateWorkspace,
  onImportState,
  onRequestReset,
  onNotify,
}: SettingsViewProps) {
  const [title, setTitle] = useState(state.workspace.title);
  const [mainGoal, setMainGoal] = useState(state.workspace.mainGoal);
  const [targetPeriod, setTargetPeriod] = useState(state.workspace.targetPeriod);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleSaveWorkspace(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      onNotify('Judul utama tidak boleh kosong.', 'error');
      return;
    }
    onUpdateWorkspace({
      title: title.trim(),
      mainGoal: mainGoal.trim(),
      targetPeriod: targetPeriod.trim() || 'Konsistensi 90 Hari',
    });
    onNotify('Identitas pelacak berhasil diperbarui.', 'success');
  }

  function handleExportJson() {
    try {
      const blob = new Blob([JSON.stringify(state, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ritme-cadangan-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      onNotify('Cadangan data berhasil diunduh.', 'success');
    } catch {
      onNotify('Gagal mengunduh cadangan data.', 'error');
    }
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseImportedState(content);
      if (!parsed) {
        onNotify('Format file JSON tidak valid.', 'error');
      } else {
        onImportState(parsed);
        setTitle(parsed.workspace.title);
        setMainGoal(parsed.workspace.mainGoal);
        setTargetPeriod(parsed.workspace.targetPeriod);
        onNotify('Data berhasil dipulihkan dari file cadangan.', 'success');
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.onerror = () => {
      onNotify('Gagal membaca file cadangan.', 'error');
    };
    reader.readAsText(file);
  }

  return (
    <div className="space-y-8 animate-fade-up max-w-3xl">
      <header className="space-y-1.5">
        <h1 className="text-2xl sm:text-[30px] font-semibold tracking-tight text-[#F1F3F5]">
          Pengaturan
        </h1>
        <p className="text-sm text-[#98A1AE]">
          Sesuaikan judul pelacak, kelola cadangan lokal, atau atur ulang data awal.
        </p>
      </header>

      {/* Workspace identity form */}
      <section className="rounded-xl bg-[#12151A] border border-[#20252E] p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-[#F1F3F5]">Identitas & Tujuan Utama</h2>
          <p className="text-xs text-[#8590A0]">
            Judul ini tampil di navigasi samping dan bagian atas halaman checklist harian.
          </p>
        </div>

        <form onSubmit={handleSaveWorkspace} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="settings-title"
                className="block text-sm font-medium text-[#D6DCE5]"
              >
                Judul halaman
              </label>
              <input
                id="settings-title"
                type="text"
                maxLength={60}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg bg-[#0B0D10] border border-[#252B36] px-3.5 py-2.5 text-sm text-[#F1F3F5] focus:outline-none focus:border-emerald-500/80"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="settings-period"
                className="block text-sm font-medium text-[#D6DCE5]"
              >
                Periode target
              </label>
              <input
                id="settings-period"
                type="text"
                maxLength={40}
                value={targetPeriod}
                onChange={(e) => setTargetPeriod(e.target.value)}
                className="w-full rounded-lg bg-[#0B0D10] border border-[#252B36] px-3.5 py-2.5 text-sm text-[#F1F3F5] focus:outline-none focus:border-emerald-500/80"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="settings-main-goal"
              className="block text-sm font-medium text-[#D6DCE5]"
            >
              Tujuan / visi utama
            </label>
            <textarea
              id="settings-main-goal"
              rows={3}
              maxLength={280}
              value={mainGoal}
              onChange={(e) => setMainGoal(e.target.value)}
              className="w-full rounded-lg bg-[#0B0D10] border border-[#252B36] px-3.5 py-2.5 text-sm text-[#F1F3F5] focus:outline-none focus:border-emerald-500/80 resize-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#F1F3F5] text-[#0B0D10] text-sm font-semibold hover:bg-white transition-colors cursor-pointer"
            >
              Simpan Pengaturan
            </button>
          </div>
        </form>
      </section>

      {/* Local storage backup & restore */}
      <section className="rounded-xl bg-[#12151A] border border-[#20252E] p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-[#F1F3F5]">Penyimpanan Lokal & Cadangan</h2>
          <p className="text-xs text-[#8590A0]">
            Saat ini terdapat{' '}
            <span className="font-mono text-[#D6DCE5] tabular-nums">
              {state.activities.length}
            </span>{' '}
            kegiatan dan{' '}
            <span className="font-mono text-[#D6DCE5] tabular-nums">
              {Object.keys(state.completions).length}
            </span>{' '}
            hari riwayat tersimpan di browser perangkat ini.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#2A3240] bg-[#161B23] text-sm font-medium text-[#E5E9F0] hover:bg-[#1E242F] transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4 text-emerald-400" />
            <span>Ekspor JSON</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="sr-only"
            id="import-json-input"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#2A3240] bg-[#161B23] text-sm font-medium text-[#E5E9F0] hover:bg-[#1E242F] transition-colors cursor-pointer"
          >
            <Upload className="h-4 w-4 text-[#98A1AE]" />
            <span>Impor JSON</span>
          </button>
        </div>
      </section>

      {/* Reset section */}
      <section className="rounded-xl bg-[#12151A] border border-[#20252E] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-[#F1F3F5]">Kembalikan Data Contoh</h2>
          <p className="text-xs text-[#8590A0]">
            Mengganti seluruh kegiatan dan riwayat lokal saat ini dengan set data contoh awal.
          </p>
        </div>

        <button
          type="button"
          onClick={onRequestReset}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-rose-500/35 bg-rose-500/10 text-sm font-medium text-rose-300 hover:bg-rose-500/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Atur Ulang Data</span>
        </button>
      </section>
    </div>
  );
}
