import { Menu, Plus } from 'lucide-react';
import type { AppPage } from '../../types/study';

interface TopHeaderProps {
  activePage: AppPage;
  activeMaterialTitle?: string;
  onOpenMobileMenu: () => void;
  onCreateNew: () => void;
}

const PAGE_TITLES: Record<AppPage, string> = {
  dashboard: 'Dashboard',
  sources: 'Source Integration',
  generator: 'Study Material Generator',
  viewer: 'Study Material Viewer',
  workflow: 'LangChain Workflow Monitor',
};

export function TopHeader({
  activePage,
  activeMaterialTitle,
  onOpenMobileMenu,
  onCreateNew,
}: TopHeaderProps) {
  const showMaterialBreadcrumb =
    (activePage === 'generator' || activePage === 'viewer') && activeMaterialTitle;

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E6E8F2] px-4 sm:px-8 flex items-center justify-between gap-6">
      {/* Zone 1 & 2: Contextual Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-1 rounded-lg text-[#4B5570] hover:text-[#1A1F36] hover:bg-[#F3F5FB] transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-[14px] min-w-0">
          <span className="text-[#78829D] whitespace-nowrap shrink-0 hidden sm:inline">
            Workspace
          </span>
          <span className="text-[#C5CBE0] hidden sm:inline" aria-hidden="true">
            /
          </span>
          <span className="font-display font-semibold text-[#1A1F36] whitespace-nowrap shrink-0">
            {PAGE_TITLES[activePage]}
          </span>
          {showMaterialBreadcrumb && (
            <>
              <span className="text-[#C5CBE0] hidden md:inline" aria-hidden="true">
                /
              </span>
              <span className="hidden md:inline text-[#616C88] truncate max-w-[320px]">
                {activeMaterialTitle}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Zone 3: Single Primary Action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#5B4BE7] text-white text-[13px] font-medium hover:bg-[#4938C9] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4BE7] focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>New Study Material</span>
        </button>
      </div>
    </header>
  );
}
