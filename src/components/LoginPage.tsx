import React, { useState } from 'react';
import { Lock, User, KeyRound, CheckCircle2, ChevronRight, Globe, AlertCircle, Sparkles } from 'lucide-react';
import type { Language, UserProfile } from '../types';
import { PRESET_OFFICERS } from '../data/kspDatabase';

interface LoginPageProps {
  language: Language;
  onLanguageToggle: () => void;
  onLoginSuccess: (user: UserProfile) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  language,
  onLanguageToggle,
  onLoginSuccess,
}) => {
  const isKn = language === 'kn';

  const [usernameInput, setUsernameInput] = useState('KGID-88219');
  const [passwordInput, setPasswordInput] = useState('ksp2026');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const usn = usernameInput.trim();
    if (!usn) {
      setErrorMsg(isKn ? 'ದಯವಿಟ್ಟು ಬಳಕೆದಾರ ಹೆಸರು / KGID ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.' : 'Please enter your Username / USN (KGID).');
      return;
    }
    if (!passwordInput.trim()) {
      setErrorMsg(isKn ? 'ದಯವಿಟ್ಟು ಗುಪ್ತಪದ ನಮೂದಿಸಿ.' : 'Please enter your password.');
      return;
    }

    // Lookup officer profile from database using USN / Badge number
    const foundOfficer = PRESET_OFFICERS.find(
      (o: UserProfile) => o.badgeNumber.toLowerCase() === usn.toLowerCase() || o.id.toLowerCase() === usn.toLowerCase()
    );

    if (foundOfficer) {
      setErrorMsg(null);
      onLoginSuccess(foundOfficer);
    } else {
      // Create fallback profile if custom USN entered
      const customOfficer: UserProfile = {
        id: 'USR-' + Date.now(),
        name: `Officer (${usn})`,
        badgeNumber: usn,
        role: 'SUPERINTENDENT',
        station: 'Bengaluru SCRB HQ',
        district: 'Bengaluru Urban',
        clearanceLevel: 3,
      };
      setErrorMsg(null);
      onLoginSuccess(customOfficer);
    }
  };

  const handleQuickCredentialSelect = (officer: UserProfile) => {
    setUsernameInput(officer.badgeNumber);
    setPasswordInput('ksp2026');
    setErrorMsg(null);
    onLoginSuccess(officer);
  };

  return (
    <div className="min-h-screen bg-[var(--surface-base)] text-[var(--text-primary)] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Ambient glow — subtle, premium */}
      <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[480px] h-[480px] bg-[var(--accent)] opacity-[0.03] rounded-full blur-[120px] pointer-events-none"></div>

      {/* Language Switcher */}
      <div className="absolute top-6 right-6 z-20">
        <button
          onClick={onLanguageToggle}
          className="btn-ghost !text-[11px]"
        >
          <Globe className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.8} />
          <span>{isKn ? 'ಕನ್ನಡ' : 'English'}</span>
        </button>
      </div>

      <div className="max-w-[880px] w-full grid grid-cols-1 md:grid-cols-2 card-elevated overflow-hidden animate-slide-up">

        {/* ── Left: Branding ── */}
        <div className="p-10 bg-[var(--surface-raised)] border-r border-[var(--border-default)] flex flex-col justify-between">
          <div className="space-y-8">
            {/* Emblem & Title */}
            <div className="flex items-center gap-4">
              <img
                src="/sarvajnya_emblem.png"
                alt="KSP Emblem"
                className="w-12 h-12 rounded-2xl object-cover shadow-lg"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <div>
                <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">
                  Sarvajnya
                </h1>
                <span className="text-[11px] text-[var(--accent)] font-semibold">
                  {isKn ? 'ಕರ್ನಾಟಕ ರಾಜ್ಯ ಅಪರಾಧ ದಾಖಲೆಗಳ ವಿಭಾಗ' : 'State Crime Records Bureau'}
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="card !rounded-[var(--radius-xl)] p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.8} />
                <span className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest">
                  {isKn ? 'ಸರ್ವಜ್ಞ ತ್ರಿಪದಿ ತತ್ವ' : 'Intelligence Kernel'}
                </span>
              </div>
              <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                {isKn
                  ? 'ಕಷ್ಟದಲ್ಲಿದ್ದವರಿಗೆ ನೆರವಾಗುವ, ಅಪರಾಧಗಳನ್ನು ತಡೆಯುವ ಹಾಗೂ ದತ್ತಾಂಶ ಆಧಾರಿತ ಪೋಲಿಸ್ ತನಿಖಾ ತಂತ್ರಾಂಶ.'
                  : 'Empowering Karnataka Police with real-time NLP queries, criminal networks, and court-admissible XAI audit trails.'}
              </p>
            </div>

            {/* Badges */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 text-[12px] text-[var(--text-secondary)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--semantic-success)]" strokeWidth={1.8} />
                <span>{isKn ? 'ಸಿಸಿಟಿಎನ್‌ಎಸ್ v4.2 ಸಂಪರ್ಕ' : 'CCTNS v4.2 Encrypted Link'}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[12px] text-[var(--text-secondary)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--semantic-success)]" strokeWidth={1.8} />
                <span>{isKn ? '೧೧೦೦+ ಪೋಲಿಸ್ ಠಾಣೆಗಳು' : '1,100+ Police Stations Connected'}</span>
              </div>
            </div>
          </div>

          <div className="pt-8 mt-8 border-t border-[var(--border-default)] flex justify-between text-[10px] text-[var(--text-disabled)]">
            <span>KSP PORTAL</span>
            <span>v2026.4</span>
          </div>
        </div>

        {/* ── Right: Sign-In Form ── */}
        <div className="p-10 flex flex-col justify-center space-y-6">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2.5">
              <Lock className="w-4.5 h-4.5 text-[var(--accent)]" strokeWidth={1.8} />
              <span>{isKn ? 'ಅಧಿಕಾರಿ ಪ್ರವೇಶ' : 'Sign In'}</span>
            </h2>
            <p className="text-[13px] text-[var(--text-tertiary)] mt-1.5 leading-relaxed">
              {isKn
                ? 'ನಿಮ್ಮ KGID ಸಂಖ್ಯೆ ಹಾಗೂ ಗುಪ್ತಪದ ನಮೂದಿಸಿ.'
                : 'Enter your KGID and password to access the platform.'}
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-[var(--radius-lg)] bg-[var(--semantic-danger-muted)] border border-[rgba(229,77,77,0.15)] text-[var(--semantic-danger)] text-[12px] flex items-center gap-2 animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.8} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Username */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider block">
                {isKn ? 'KGID ಸಂಖ್ಯೆ' : 'USN / KGID'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[var(--text-disabled)] absolute left-4 top-1/2 -translate-y-1/2" strokeWidth={1.8} />
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="e.g. KGID-88219"
                  className="input !pl-11"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider block">
                {isKn ? 'ಗುಪ್ತಪದ' : 'Password'}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[var(--text-disabled)] absolute left-4 top-1/2 -translate-y-1/2" strokeWidth={1.8} />
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••••••"
                  className="input !pl-11"
                />
              </div>
            </div>

            {/* Submit */}
            <button type="submit" className="btn-primary w-full !justify-center !py-3 mt-2">
              <span>{isKn ? 'ಪ್ರವೇಶಿಸಿ' : 'Sign In'}</span>
              <ChevronRight className="w-4 h-4" strokeWidth={2} />
            </button>
          </form>

          {/* Quick Access */}
          <div className="pt-4 border-t border-[var(--border-default)] space-y-3">
            <span className="text-[10px] font-semibold text-[var(--text-disabled)] uppercase tracking-wider block">
              {isKn ? 'ಮಾದರಿ ಅಧಿಕಾರಿ ಸಂಖ್ಯೆಗಳು' : 'Quick Access'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {PRESET_OFFICERS.map((officer: UserProfile) => (
                <button
                  key={officer.id}
                  onClick={() => handleQuickCredentialSelect(officer)}
                  className="card-interactive !p-3 text-left"
                >
                  <p className="text-[11px] font-semibold text-[var(--accent)]">
                    {officer.badgeNumber}
                  </p>
                  <p className="text-[10px] text-[var(--text-tertiary)] truncate mt-0.5">
                    {officer.name}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
