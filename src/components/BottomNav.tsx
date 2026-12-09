import { Bell, BookOpen, CalendarDays, ClipboardCheck, StickyNote } from 'lucide-react';
import { NavTab, UserRole } from '../types/academic';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  activeReminderCount: number;
  userRole: UserRole;
}

export function BottomNav({
  activeTab,
  onSelectTab,
  activeReminderCount,
  userRole,
}: BottomNavProps) {
  const tabs: {
    id: NavTab;
    label: string;
    icon: typeof CalendarDays;
    count?: number;
  }[] = [
    {
      id: 'cronograma',
      label: userRole === 'administrador' ? 'Revisión' : 'Cronograma',
      icon: userRole === 'administrador' ? ClipboardCheck : CalendarDays,
    },
    { id: 'competencias', label: 'Competencias', icon: BookOpen },
    { id: 'notas', label: 'Notas', icon: StickyNote },
    {
      id: 'recordatorios',
      label: 'Alertas',
      icon: Bell,
      count: activeReminderCount,
    },
  ];

  return (
    <nav
      aria-label="Navegación inferior móvil"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#121815]/95 backdrop-blur-md border-t border-neutral-200 dark:border-neutral-800 pb-safe transition-colors"
    >
      <div className="grid grid-cols-4 h-16 items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`relative min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-neutral-100 dark:focus-visible:bg-neutral-800 ${
                isActive
                  ? 'text-[#007A33] dark:text-[#4ADE80]'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              <div className="relative">
                <Icon
                  className="w-[22px] h-[22px]"
                  strokeWidth={isActive ? 2.25 : 1.75}
                  aria-hidden="true"
                />
                {tab.count !== undefined && tab.count > 0 && (
                  <span
                    className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#D97706] text-white text-[10px] font-mono font-semibold flex items-center justify-center tabular-nums"
                    aria-label={`${tab.count} recordatorios activos`}
                  >
                    {tab.count}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium tracking-tight leading-none whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
