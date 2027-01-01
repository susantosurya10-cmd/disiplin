import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityModal } from './components/ActivityModal';
import { AnalyticsView } from './components/AnalyticsView';
import { ChecklistView } from './components/ChecklistView';
import { ConfirmDialog } from './components/ConfirmDialog';
import { GoalsView } from './components/GoalsView';
import { LoginView } from './components/LoginView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { Toast } from './components/Toast';
import { WeeklyMatrixView } from './components/WeeklyMatrixView';
import type {
  Activity,
  ActivityInput,
  ToastMessage,
  TrackerState,
  ViewId,
  WorkspaceConfig,
} from './types/habit';
import { getTodayKey } from './utils/dateUtils';
import {
  computeDailyCompletion,
  createActivity,
  createInitialState,
  deleteActivity,
  toggleCompletion,
  updateActivity,
  updateWorkspace,
} from './utils/habitLogic';
import {
  loadAuthUser,
  loadTrackerState,
  saveAuthSession,
  saveTrackerState,
  type SessionUser,
} from './utils/storage';

export default function App() {
  const todayKey = useMemo(() => getTodayKey(), []);
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(() => loadAuthUser());
  const [state, setState] = useState<TrackerState>(() =>
    loadTrackerState(loadAuthUser()?.username)
  );
  const [activeView, setActiveView] = useState<ViewId>('hari-ini');
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [deletingActivity, setDeletingActivity] = useState<Activity | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'success') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), text, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3200);
    },
    []
  );

  // Persist tracker state to localStorage whenever it changes
  useEffect(() => {
    if (!currentUser) return;
    saveTrackerState(state, currentUser.username);
  }, [state, currentUser]);

  // Keep document title synchronized with custom workspace title
  useEffect(() => {
    document.title = currentUser
      ? `${state.workspace.title} — Konsistensi Harian`
      : 'Ritme — Masuk';
  }, [currentUser, state.workspace.title]);

  // Close open dialogs on Escape
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (modalOpen) setModalOpen(false);
        if (deletingActivity) setDeletingActivity(null);
        if (resetDialogOpen) setResetDialogOpen(false);
        if (mobileMenuOpen) setMobileMenuOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen, deletingActivity, resetDialogOpen, mobileMenuOpen]);

  const todayStats = useMemo(
    () => computeDailyCompletion(state, todayKey),
    [state, todayKey]
  );

  function handleLoginSuccess(user: SessionUser) {
    saveAuthSession(user);
    setCurrentUser(user);
    setState(loadTrackerState(user.username));
    setActiveView('hari-ini');
    setSelectedDate(todayKey);
    showToast(`Selamat datang kembali, ${user.displayName}.`, 'success');
  }

  function handleLogout() {
    saveAuthSession(null);
    setCurrentUser(null);
    setMobileMenuOpen(false);
  }

  function handleToggle(dateKey: string, activityId: string) {
    setState((prev) => toggleCompletion(prev, dateKey, activityId));
  }

  function handleOpenAddModal() {
    setEditingActivity(null);
    setModalOpen(true);
  }

  function handleOpenEditModal(activity: Activity) {
    setEditingActivity(activity);
    setModalOpen(true);
  }

  function handleSaveActivity(input: ActivityInput, editingId: string | null) {
    if (editingId) {
      setState((prev) => updateActivity(prev, editingId, input));
      showToast('Kegiatan berhasil diperbarui.', 'success');
    } else {
      setState((prev) => createActivity(prev, input, todayKey));
      showToast('Kegiatan baru ditambahkan.', 'success');
    }
  }

  function handleConfirmDelete() {
    if (!deletingActivity) return;
    const title = deletingActivity.title;
    setState((prev) => deleteActivity(prev, deletingActivity.id));
    setDeletingActivity(null);
    showToast(`"${title}" telah dihapus.`, 'info');
  }

  function handleUpdateWorkspace(patch: Partial<WorkspaceConfig>) {
    setState((prev) => updateWorkspace(prev, patch));
  }

  function handleConfirmReset() {
    const fresh = createInitialState(todayKey);
    setState(fresh);
    setSelectedDate(todayKey);
    setResetDialogOpen(false);
    showToast('Data berhasil dikembalikan ke contoh awal.', 'success');
  }

  if (!currentUser) {
    return (
      <>
        <LoginView onSuccess={handleLoginSuccess} />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#0B0D10] text-[#F1F3F5] flex flex-col lg:flex-row animate-dashboard-enter">
      <Sidebar
        workspaceTitle={state.workspace.title}
        activeView={activeView}
        userName={currentUser.displayName}
        userInitial={currentUser.initial}
        onSelectView={setActiveView}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onMobileOpenChange={setMobileMenuOpen}
        completedToday={todayStats.completed}
        totalToday={todayStats.total}
      />

      <main className="flex-1 min-w-0">
        <div className="w-full max-w-[1060px] mx-auto px-5 sm:px-8 lg:px-12 py-8 lg:py-10">
          {activeView === 'hari-ini' && (
            <ChecklistView
              state={state}
              todayKey={todayKey}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onToggleCompletion={handleToggle}
              onAddActivity={handleOpenAddModal}
              onEditActivity={handleOpenEditModal}
              onDeleteActivity={setDeletingActivity}
              onUpdateWorkspaceTitle={(title) => {
                handleUpdateWorkspace({ title });
                showToast('Judul berhasil diperbarui.', 'success');
              }}
            />
          )}

          {activeView === 'mingguan' && (
            <WeeklyMatrixView
              state={state}
              todayKey={todayKey}
              onToggleCompletion={handleToggle}
              onAddActivity={handleOpenAddModal}
            />
          )}

          {activeView === 'grafik' && (
            <AnalyticsView
              state={state}
              todayKey={todayKey}
              onAddActivity={handleOpenAddModal}
            />
          )}

          {activeView === 'tujuan' && (
            <GoalsView
              state={state}
              todayKey={todayKey}
              onUpdateWorkspace={(patch) => {
                handleUpdateWorkspace(patch);
                showToast('Tujuan utama berhasil disimpan.', 'success');
              }}
              onEditActivity={handleOpenEditModal}
              onAddActivity={handleOpenAddModal}
            />
          )}

          {activeView === 'pengaturan' && (
            <SettingsView
              state={state}
              onUpdateWorkspace={handleUpdateWorkspace}
              onImportState={(nextState) => {
                setState(nextState);
                setSelectedDate(todayKey);
              }}
              onRequestReset={() => setResetDialogOpen(true)}
              onNotify={showToast}
            />
          )}
        </div>
      </main>

      <ActivityModal
        open={modalOpen}
        editingActivity={editingActivity}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveActivity}
      />

      <ConfirmDialog
        open={Boolean(deletingActivity)}
        title="Hapus kegiatan ini?"
        description={
          deletingActivity
            ? `"${deletingActivity.title}" beserta seluruh riwayat centangnya akan dihapus permanen dari penyimpanan lokal.`
            : ''
        }
        confirmLabel="Ya, Hapus"
        danger
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingActivity(null)}
      />

      <ConfirmDialog
        open={resetDialogOpen}
        title="Atur ulang seluruh data?"
        description="Seluruh kegiatan, tujuan, dan riwayat centang lokal Anda saat ini akan diganti kembali ke set data contoh awal."
        confirmLabel="Ya, Atur Ulang"
        danger
        onConfirm={handleConfirmReset}
        onCancel={() => setResetDialogOpen(false)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
