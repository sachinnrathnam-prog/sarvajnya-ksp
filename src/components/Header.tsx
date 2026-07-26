import React from 'react';
import { 
  Languages, LogOut, MessageSquare, 
  GitFork, MapPin, TrendingUp, BarChart2, CheckCircle2, User,
  Sun, Moon
} from 'lucide-react';
import type { Language, UserProfile, UserRole } from '../types';
import { PRESET_OFFICERS, FIR_RECORDS } from '../data/kspDatabase';

interface HeaderProps {
  language: Language;
  onLanguageToggle: () => void;
  currentUser: UserProfile;
  onRoleChange: (role: UserRole) => void;
  onOpenAuditLog: () => void;
  onLogout: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  theme?: 'dark' | 'light';
  onThemeToggle?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onLanguageToggle,
  currentUser,
  onRoleChange,
  onOpenAuditLog,
  onLogout,
  activeTab,
  setActiveTab,
  theme = 'dark',
  onThemeToggle,
}) => {
  const isKn = language === 'kn';
  const totalFirCount = FIR_RECORDS.length;

  const navItems = [
    { id: 'copilot', labelEng: 'AI Copilot', labelKn: 'ಸರ್ವಜ್ಞ ಚಾಟ್', icon: MessageSquare },
    { id: 'network', labelEng: 'Network', labelKn: 'ಜಾಲಬಂಧ', icon: GitFork },
    { id: 'map', labelEng: 'Hotspots', labelKn: 'ನಕ್ಷೆ', icon: MapPin },
    { id: 'prediction', labelEng: 'Predictions', labelKn: 'ಮುನ್ಸೂಚನೆ', icon: TrendingUp },
    { id: 'profiler', labelEng: 'Profiler', labelKn: 'ವಿಶ್ಲೇಷಣೆ', icon: BarChart2 },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[var(--surface-base)]/95 backdrop-blur-2xl border-b border-[var(--border-default)]">
      <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-4">

        {/* ── Brand ── */}
        <div className="flex items-center gap-3 shrink-0">
          <img 
            src="/sarvajnya_emblem.png" 
            alt="KSP" 
            className="w-8 h-8 object-contain rounded-lg" 
          />
          <div className="hidden sm:block">
            <h1 className="text-[13px] font-bold tracking-tight text-[var(--text-primary)] leading-none">
              {isKn ? 'ಸರ್ವಜ್ಞ' : 'Sarvajnya'}
            </h1>
            <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5 font-medium">
              {isKn ? `${totalFirCount} ದಾಖಲೆಗಳು` : `${totalFirCount} FIR Records`}
            </p>
          </div>
        </div>

        {/* ── Navigation Tabs (pill style) ── */}
        <nav className="flex items-center gap-1 p-1 rounded-[var(--radius-lg)] bg-[var(--surface-raised)] border border-[var(--border-subtle)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`
                  flex items-center gap-1.5 px-3.5 py-2 rounded-[var(--radius-md)] text-[12px] font-semibold
                  transition-all duration-[var(--duration-normal)] ease-[var(--ease-out)] cursor-pointer select-none
                  ${isActive
                    ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-[var(--shadow-sm)]'
                    : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:bg-[var(--surface-overlay)]/50'
                  }
                `}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={isActive ? 2.2 : 1.8} />
                <span className="hidden lg:inline">{isKn ? item.labelKn : item.labelEng}</span>
              </button>
            );
          })}
        </nav>

        {/* ── Right Controls ── */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Theme Toggle */}
          {onThemeToggle && (
            <button
              onClick={onThemeToggle}
              className="btn-ghost !p-2"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-orange-400" strokeWidth={1.8} />
              ) : (
                <Moon className="w-4 h-4 text-blue-500" strokeWidth={1.8} />
              )}
            </button>
          )}

          {/* Language Toggle */}
          <button
            onClick={onLanguageToggle}
            className="btn-ghost !px-3 !py-1.5 !text-[11px]"
          >
            <Languages className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.8} />
            <span>{isKn ? 'EN' : 'ಕನ್ನಡ'}</span>
          </button>

          {/* Officer Profile */}
          <div className="relative group">
            <button className="flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-md)] bg-[var(--surface-raised)] border border-[var(--border-subtle)] text-left cursor-pointer transition-colors hover:border-[var(--border-hover)]">
              <div className="w-6 h-6 rounded-[var(--radius-sm)] bg-[var(--accent-muted)] flex items-center justify-center">
                <User className="w-3 h-3 text-[var(--accent)]" strokeWidth={2} />
              </div>
              <div className="hidden md:block">
                <p className="text-[11px] font-semibold text-[var(--text-primary)] leading-none">{currentUser.name}</p>
                <p className="text-[9px] text-[var(--text-tertiary)] leading-none mt-0.5">{currentUser.station}</p>
              </div>
            </button>

            {/* Dropdown */}
            <div className="absolute right-0 top-full mt-2 w-56 card-elevated p-2 hidden group-hover:block z-50 animate-fade-in">
              <p className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider px-2 py-1.5 mb-1">
                {isKn ? 'ಅಧಿಕಾರಿ ರೋಲ್' : 'Switch Role'}
              </p>
              {PRESET_OFFICERS.map((officer) => (
                <button
                  key={officer.id}
                  onClick={() => onRoleChange(officer.role)}
                  className={`
                    w-full text-left px-3 py-2 rounded-[var(--radius-md)] text-xs flex items-center justify-between
                    transition-all duration-[var(--duration-fast)] cursor-pointer
                    ${currentUser.id === officer.id
                      ? 'bg-[var(--accent-muted)] text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)]'
                    }
                  `}
                >
                  <div>
                    <p className="text-[11px] font-semibold">{officer.name}</p>
                    <p className="text-[9px] text-[var(--text-tertiary)]">{officer.station}</p>
                  </div>
                  {currentUser.id === officer.id && <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={2} />}
                </button>
              ))}
            </div>
          </div>

          {/* Audit */}
          <button
            onClick={onOpenAuditLog}
            className="btn-ghost !px-2.5 !py-1.5 !text-[10px] !font-mono !tracking-wider"
          >
            AUDIT
          </button>

          {/* Logout */}
          <button
            onClick={onLogout}
            className="p-2 rounded-[var(--radius-md)] text-[var(--text-tertiary)] hover:text-[var(--semantic-danger)] hover:bg-[var(--semantic-danger-muted)] border border-transparent hover:border-[rgba(229,77,77,0.15)] transition-all duration-200 cursor-pointer"
            title={isKn ? 'ನಿರ್ಗಮಿಸಿ' : 'Logout'}
          >
            <LogOut className="w-4 h-4" strokeWidth={1.8} />
          </button>
        </div>
      </div>
    </header>
  );
};
