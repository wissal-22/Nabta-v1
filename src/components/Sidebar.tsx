import React from 'react';
import {
  LayoutDashboard,
  Droplets,
  CloudSun,
  BookOpen,
  Sparkles,
  Compass,
  FileText,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import type { Language } from '../types';
import { translations } from '../locales/translations';

interface SidebarProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  lang: Language;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  lang,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}) => {
  const t = translations[lang];
  const isRtl = lang === 'darija';
  const menuItems = [
    { id: 'dashboard', label: t.tabDashboard, icon: LayoutDashboard },
    { id: 'irrigation', label: t.tabIrrigation, icon: Droplets },
    { id: 'weather', label: t.tabWeather, icon: CloudSun },
    { id: 'crops', label: t.tabCrops, icon: BookOpen },
    { id: 'aiDoctor', label: t.tabAiDoctor, icon: Sparkles },
    { id: 'advice', label: t.tabAdvice, icon: Compass },
    { id: 'reports', label: t.tabReports, icon: FileText },
  ];
  const navigationLabel = lang === 'fr'
    ? 'NAVIGATION'
    : lang === 'darija'
      ? 'القائمة'
      : 'التنقل الرئيسي';

  return (
    <>
      {isMobileOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-label={lang === 'fr' ? 'Fermer le menu' : 'إغلاق القائمة'}
        />
      )}
      <aside
        className={`app-sidebar ${isCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`}
        aria-label={lang === 'fr' ? 'Navigation principale' : 'التنقل الرئيسي'}
      >
        <div className="sidebar-heading">
          <span className="sidebar-section-label">{navigationLabel}</span>
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            title={isCollapsed
              ? (isRtl ? 'توسيع القائمة' : 'Déplier le menu')
              : (isRtl ? 'طي القائمة' : 'Réduire le menu')}
            aria-label={isCollapsed
              ? (isRtl ? 'توسيع القائمة' : 'Déplier le menu')
              : (isRtl ? 'طي القائمة' : 'Réduire le menu')}
            aria-expanded={!isCollapsed}
          >
            {isCollapsed
              ? (isRtl ? <ChevronLeft size={18} /> : <ChevronRight size={18} />)
              : (isRtl ? <ChevronRight size={18} /> : <ChevronLeft size={18} />)}
          </button>
          <button
            type="button"
            className="sidebar-mobile-close"
            onClick={onCloseMobile}
            aria-label={lang === 'fr' ? 'Fermer le menu' : 'إغلاق القائمة'}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => onSelectTab(item.id)}
                title={isCollapsed ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={20} aria-hidden="true" />
                <span className="sidebar-item-label">{item.label}</span>
                {isActive && <span className="sidebar-active-indicator" />}
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
