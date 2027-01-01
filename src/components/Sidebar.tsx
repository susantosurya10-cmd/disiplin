import {
  BarChart3,
  CalendarRange,
  CheckSquare,
  LogOut,
  Menu,
  Settings,
  Target,
  X,
} from 'lucide-react';
import type { ViewId } from '../types/habit';

interface SidebarProps {
  workspaceTitle: string;
  activeView: ViewId;
  userName: string;
  userInitial: string;
  onSelectView: (view: ViewId) => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
  completedToday: number;
  totalToday: number;
}

const NAV_ITEMS: { id: ViewId; label: string; icon: typeof CheckSquare }[] = [
  { id: 'hari-ini', label: 'Hari Ini', icon: CheckSquare },
  { id: 'mingguan', label: 'Mingguan', icon: CalendarRange },
  { id: 'grafik', label: 'Grafik', icon: BarChart3 },
  { id: 'tujuan', label: 'Tujuan', icon: Target },
  { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
];

export function Sidebar({
  workspaceTitle,
  activeView,
  userName,
  userInitial,
  onSelectView,
  onLogout,
  mobileOpen,
  onMobileOpenChange,
  completedToday,
  totalToday,
}: SidebarProps) {
  function handleNav(view: ViewId) {
    onSelectView(view);
    onMobileOpenChange(false);
  }

  const sidebarBody = (
    <div className="flex flex-col h-full bg-[#0E1115] border-r border-[#20252E]">
      {/* Brand mark */}
      <div className="flex items-center justify-between px-6 h-16 shrink-0 border-b border-[#20252E]/80">
        <button
          type="button"
          onClick={() => handleNav('hari-ini')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 rounded-md cursor-pointer"
        >
          <span className="h-7 w-7 rounded-lg bg-[#F1F3F5] text-[#0B0D10] flex items-center justify-center text-sm font-bold tracking-tight shrink-0">
            R
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-[#F1F3F5] truncate max-w-[155px]">
            {workspaceTitle}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onMobileOpenChange(false)}
          aria-label="Tutup menu navigasi"
          className="lg:hidden h-9 w-9 flex items-center justify-center rounded-lg text-[#98A1AE] hover:text-[#F1F3F5] hover:bg-[#181C23] transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav aria-label="Menu utama" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#191E26] text-[#F1F3F5]'
                  : 'text-[#98A1AE] hover:text-[#E5E9F0] hover:bg-[#14181F]'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-[17px] w-[17px] shrink-0 transition-colors ${
                    isActive ? 'text-emerald-400' : 'text-[#727C8A]'
                  }`}
                />
                <span>{item.label}</span>
              </span>
              {item.id === 'hari-ini' && totalToday > 0 && (
                <span className="font-mono text-xs tabular-nums text-[#8B95A5]">
                  {completedToday}/{totalToday}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Account footer */}
      <div className="p-4 border-t border-[#20252E]/80 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              aria-hidden="true"
              className="h-8 w-8 rounded-full bg-[#1B212A] border border-[#2A3240] text-[#E5E9F0] flex items-center justify-center text-xs font-semibold shrink-0"
            >
              {userInitial}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#F1F3F5] truncate">{userName}</p>
              <p className="text-xs text-[#7E8796] truncate">Penyimpanan lokal</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            aria-label="Keluar dari akun"
            title="Keluar"
            className="h-9 w-9 flex items-center justify-center rounded-lg text-[#8B95A5] hover:text-[#F1F3F5] hover:bg-[#181C23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 transition-colors shrink-0 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile compact header (<= 60px, well under 15% cap) */}
      <header className="lg:hidden sticky top-0 z-30 h-14 px-4 flex items-center justify-between gap-4 bg-[#0B0D10]/95 backdrop-blur-md border-b border-[#20252E]">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onMobileOpenChange(true)}
            aria-label="Buka menu navigasi"
            className="h-10 w-10 -ml-1 flex items-center justify-center rounded-lg text-[#D6DCE5] hover:bg-[#181C23] transition-colors shrink-0"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-[15px] font-semibold tracking-tight text-[#F1F3F5] truncate">
            {workspaceTitle}
          </span>
        </div>

        <span className="font-mono text-xs tabular-nums text-[#98A1AE] shrink-0 whitespace-nowrap">
          {completedToday}/{totalToday} hari ini
        </span>
      </header>

      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block lg:w-[248px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarBody}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            aria-hidden="true"
            onClick={() => onMobileOpenChange(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-[2px] animate-backdrop-fade"
          />
          <aside className="relative z-10 w-[268px] max-w-[82vw] h-full animate-fade-up">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
