import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  type Activity,
  type ActivityInput,
  type CategoryOption,
} from '../types/habit';
import { validateActivityInput } from '../utils/habitLogic';

interface ActivityModalProps {
  open: boolean;
  editingActivity: Activity | null;
  onClose: () => void;
  onSave: (input: ActivityInput, editingId: string | null) => void;
}

export function ActivityModal({
  open,
  editingActivity,
  onClose,
  onSave,
}: ActivityModalProps) {
  const [title, setTitle] = useState('');
  const [goal, setGoal] = useState('');
  const [category, setCategory] = useState<CategoryOption>('Produktivitas');
  const [target, setTarget] = useState('30 menit');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingActivity) {
      setTitle(editingActivity.title);
      setGoal(editingActivity.goal);
      setCategory(editingActivity.category);
      setTarget(editingActivity.target);
    } else {
      setTitle('');
      setGoal('');
      setCategory('Produktivitas');
      setTarget('30 menit');
    }
    setError(null);
  }, [open, editingActivity]);

  if (!open) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const payload: ActivityInput = { title, goal, category, target };
    const validationError = validateActivityInput(payload);
    if (validationError) {
      setError(validationError);
      return;
    }
    onSave(payload, editingActivity?.id ?? null);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-modal-title"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px] animate-backdrop-fade"
      />

      <div className="relative z-10 w-full max-w-lg rounded-xl bg-[#12151A] border border-[#262C37] shadow-2xl animate-modal-rise overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#20252E]">
          <h2 id="activity-modal-title" className="text-base font-semibold text-[#F1F3F5]">
            {editingActivity ? 'Ubah Kegiatan' : 'Tambah Kegiatan Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="h-8 w-8 flex items-center justify-center rounded-lg text-[#8B95A5] hover:text-[#F1F3F5] hover:bg-[#1C212A] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-5">
          <div className="space-y-1.5">
            <label
              htmlFor="activity-title-input"
              className="block text-sm font-medium text-[#D6DCE5]"
            >
              Judul kegiatan
            </label>
            <input
              id="activity-title-input"
              type="text"
              autoFocus
              maxLength={80}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Contoh: Olahraga pagi, Belajar coding, Membaca buku"
              className="w-full rounded-lg bg-[#0B0D10] border border-[#252B36] px-3.5 py-2.5 text-sm text-[#F1F3F5] placeholder-[#687282] focus:outline-none focus:border-emerald-500/80 focus:ring-2 focus:ring-emerald-500/20 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="activity-goal-input"
              className="block text-sm font-medium text-[#D6DCE5]"
            >
              Tujuan / Goals
            </label>
            <textarea
              id="activity-goal-input"
              rows={3}
              maxLength={240}
              value={goal}
              onChange={(e) => {
                setGoal(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Mengapa kegiatan ini penting untuk Anda? Tuliskan hasil yang ingin dicapai."
              className="w-full rounded-lg bg-[#0B0D10] border border-[#252B36] px-3.5 py-2.5 text-sm text-[#F1F3F5] placeholder-[#687282] focus:outline-none focus:border-emerald-500/80 focus:ring-2 focus:ring-emerald-500/20 transition-colors resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="activity-category-input"
                className="block text-sm font-medium text-[#D6DCE5]"
              >
                Kategori
              </label>
              <select
                id="activity-category-input"
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryOption)}
                className="w-full rounded-lg bg-[#0B0D10] border border-[#252B36] px-3.5 py-2.5 text-sm text-[#F1F3F5] focus:outline-none focus:border-emerald-500/80 focus:ring-2 focus:ring-emerald-500/20 transition-colors cursor-pointer"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="activity-target-input"
                className="block text-sm font-medium text-[#D6DCE5]"
              >
                Target harian
              </label>
              <input
                id="activity-target-input"
                type="text"
                maxLength={40}
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="Contoh: 30 menit, 10 halaman"
                className="w-full rounded-lg bg-[#0B0D10] border border-[#252B36] px-3.5 py-2.5 text-sm text-[#F1F3F5] placeholder-[#687282] focus:outline-none focus:border-emerald-500/80 focus:ring-2 focus:ring-emerald-500/20 transition-colors"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-sm text-rose-300"
            >
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#2A3240] text-sm font-medium text-[#D6DCE5] hover:bg-[#1A2029] transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#F1F3F5] text-[#0B0D10] text-sm font-semibold hover:bg-white transition-colors cursor-pointer"
            >
              {editingActivity ? 'Simpan Perubahan' : 'Simpan Kegiatan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
