import {
  Activity,
  BookOpen,
  FileText,
  FolderInput,
  GraduationCap,
  LayoutDashboard,
  Layers,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { AppPage } from '../../types/study';

interface SidebarProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  materialCount: number;
  workflowRunning: boolean;
}

const NAV_ITEMS: {
  id: AppPage;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'sources', label: 'Source Integration', icon: FolderInput },
  { id: 'generator', label: 'Material Generator', icon: Layers },
  { id: 'viewer', label: 'Material Viewer', icon: FileText },
  { id: 'workflow', label: 'LangChain Monitor', icon: Activity },
];

export function Sidebar({
  activePage,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  materialCount,
  workflowRunning,
}: SidebarProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-[#E6E8F2]">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-6 border-b border-[#EEF0F7]">
        <button
          type="button"
          onClick={() => {
            onNavigate('dashboard');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4BE7] rounded-lg"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5B4BE7] text-white shrink-0">
            <GraduationCap className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <span className="font-display text-[17px] font-bold tracking-tight text-[#1A1F36] whitespace-nowrap shrink-0">
            LearnMate AI
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-[#66708A] hover:text-[#1A1F36] hover:bg-[#F4F5FA] transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                onCloseMobile();
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-[14px] font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4BE7] ${
                isActive
                  ? 'bg-[#F3F0FF] text-[#4938C9]'
                  : 'text-[#505A74] hover:bg-[#F6F8FC] hover:text-[#1A1F36]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive ? 'text-[#5B4BE7]' : 'text-[#7A849E]'
                  }`}
                  strokeWidth={isActive ? 2.1 : 1.8}
                />
                <span className="truncate">{item.label}</span>
              </span>

              {item.id === 'dashboard' && (
                <span className="text-[12px] font-mono tabular-nums text-[#7A849E]">
                  {materialCount}
                </span>
              )}
              {item.id === 'workflow' && workflowRunning && (
                <span className="text-[11px] font-medium text-[#5B4BE7]">Running</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Study Workspace Summary Footer */}
      <div className="px-4 py-4 border-t border-[#EEF0F7] space-y-3">
        <div className="rounded-lg bg-[#F5F7FD] px-3.5 py-3">
          <div className="flex items-center gap-2 text-[12px] font-medium text-[#3F4A68]">
            <BookOpen className="h-3.5 w-3.5 text-[#5B4BE7] shrink-0" />
            <span>FastAPI Ready Frontend</span>
          </div>
          <p className="mt-1 text-[12px] leading-relaxed text-[#6B7590]">
            Structured for Python FastAPI, LangChain, and Gemini pipelines.
          </p>
        </div>

        <div className="flex items-center gap-3 px-1 pt-1">
          {!avatarFailed ? (
            <img
              src="/src/assets/images/avatar_elena_student_1797617391002.jpg"
              alt="Elena Vance profile photo"
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="h-9 w-9 rounded-full object-cover border border-[#E2E6F3] shrink-0"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ECE8FF] text-[13px] font-semibold text-[#4938C9] shrink-0">
              EV
            </div>
          )}
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[#1A1F36] truncate">Elena Vance</p>
            <p className="text-[12px] text-[#727C96] truncate">M.S. Computer Science</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Static Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">{sidebarContent}</aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1A1F36]/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-68 max-w-[82vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
