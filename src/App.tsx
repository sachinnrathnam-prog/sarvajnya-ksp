import { useState } from 'react';
import React from 'react';
import { Header } from './components/Header';
import { LoginPage } from './components/LoginPage';
import { ConversationalCopilot } from './components/ConversationalCopilot';
import { NetworkVisualizer } from './components/NetworkVisualizer';
import { SpatialHotspotMap } from './components/SpatialHotspotMap';
import { PredictiveAnalytics } from './components/PredictiveAnalytics';
import { SocioDemographicProfiler } from './components/SocioDemographicProfiler';
import { AuditTrailModal } from './components/AuditTrailModal';
import type { Language, UserRole, UserProfile, ChatMessage } from './types';
import { CURRENT_USER } from './data/kspDatabase';
import { exportIntelligenceDossierPdf } from './utils/pdfExporter';

export function App() {
  const [language, setLanguage] = useState<Language>('kn'); // Ellara Kannada default
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false); // Authentication Gate
  const [currentUser, setCurrentUser] = useState<UserProfile>(CURRENT_USER);
  const [activeTab, setActiveTab] = useState<string>('copilot');
  const [selectedSuspectId, setSelectedSuspectId] = useState<string | undefined>('SUS-001');
  const [isAuditModalOpen, setIsAuditModalOpen] = useState<boolean>(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Apply theme to document
  React.useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  // Initial welcome message thread
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    setIsAuthenticated(true);

    // Build welcome message tailored to logged in officer
    setMessages([
      {
        id: 'MSG-INIT-01',
        sender: 'sarvajnya',
        textEng: `Namaskara Investigator ${user.name} (${user.badgeNumber}). I am **Sarvajnya (ಸರ್ವಜ್ಞ)**, your intelligent crime copilot for the Karnataka State Police Crime Records Bureau (SCRB).\n\nI analyze real-time FIRs, gang syndicates, and spatial hotspots across 1,100+ police stations. Ask me questions in **English** or **Ellara Kannada (ಎಲ್ಲರ ಕನ್ನಡ)** using text or voice.`,
        textKn: `ನಮಸ್ಕಾರ ತನಿಖಾಧಿಕಾರಿ ${user.name} (${user.badgeNumber}) ಅವರೇ. ನಾನು **ಸರ್ವಜ್ಞ AI**, ಕರ್ನಾಟಕ ರಾಜ್ಯ ಪೋಲಿಸ್ ಅಪರಾಧ ವಿಭಾಗದ (SCRB) ನಿಮ್ಮ ತನಿಖಾ ಸಹಾಯಕಿ.\n\nರಾಜ್ಯದ ೧೧೦೦ಕ್ಕೂ ಹೆಚ್ಚು ಪೋಲಿಸ್ ಠಾಣೆಗಳ ದೂರು ದಾಖಲೆಗಳು, ಕಳವು, ಸರಗಳ್ಳತನ ಹಾಗೂ ಅಪರಾಧ ಜಾಲವನ್ನು ವಿಶ್ಲೇಷಿಸಿ ಮಾಹಿತಿ ನೀಡುತ್ತೇನೆ. ಸರಳ **ಎಲ್ಲರ ಕನ್ನಡ** ಅಥವಾ **ಇಂಗ್ಲಿಷ್** ಭಾಷೆಯಲ್ಲಿ ಧ್ವನಿ ಅಥವಾ ಬರಹದ ಮೂಲಕ ಕೇಳಿ.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        xaiAudit: {
          queryPlan: `OFFICER_SESSION_INIT(Badge=${user.badgeNumber}, Role=${user.role})`,
          sqlTranslation: `SELECT * FROM officer_sessions WHERE badge_number = '${user.badgeNumber}';`,
          cypherGraphQuery: `MATCH (o:Officer {badge: '${user.badgeNumber}'})-[:CLEARANCE]->(c:ClearanceLevel) RETURN o, c;`,
          confidenceScore: 99.9,
          datasetSources: ['KSP-SCRB Core DB', 'Karnataka CCTNS 2026'],
          reasoningStepsEng: [
            `Verified officer badge ${user.badgeNumber} (${user.role}).`,
            `Clearance Level ${user.clearanceLevel} granted (PII ${user.clearanceLevel >= 3 ? 'Unmasked' : 'Masked'}).`,
            'Loaded 1,100+ Karnataka police station jurisdiction indices.',
          ],
          reasoningStepsKn: [
            `ಅಧಿಕಾರಿ ಗುರುತಿನ ಸಂಖ್ಯೆ ${user.badgeNumber} (${user.role}) ದೃಢೀಕರಿಸಲಾಗಿದೆ.`,
            `ಭದ್ರತಾ ಹುದ್ದೆಯ ಮಟ್ಟ ${user.clearanceLevel} ನೀಡಲಾಗಿದೆ.`,
            '೧೧೦೦ಕ್ಕೂ ಹೆಚ್ಚು ಪೋಲಿಸ್ ಠಾಣೆಗಳ ದತ್ತಾಂಶ ಸಂಪರ್ಕಗೊಂಡಿದೆ.',
          ],
          auditHash: '0x8f19a4b2c178e90f',
          executionTimeMs: 38,
        },
      },
    ]);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  const handleLanguageToggle = () => {
    setLanguage((prev) => (prev === 'en' ? 'kn' : 'en'));
  };

  const handleRoleChange = (role: UserRole) => {
    let clearance = 2;
    if (role === 'CONSTABLE') clearance = 1;
    if (role === 'SUB_INSPECTOR') clearance = 2;
    if (role === 'SUPERINTENDENT') clearance = 3;
    if (role === 'ADGP_SCRB') clearance = 4;

    setCurrentUser((prev) => ({
      ...prev,
      role,
      clearanceLevel: clearance,
    }));
  };

  const handleNavigateToTab = (tab: string, targetId?: string) => {
    setActiveTab(tab);
    if (targetId) setSelectedSuspectId(targetId);
  };

  const handleExportPdf = (message: ChatMessage) => {
    exportIntelligenceDossierPdf(message, currentUser, language);
  };

  if (!isAuthenticated) {
    return (
      <LoginPage
        language={language}
        onLanguageToggle={handleLanguageToggle}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--surface-base)] text-[var(--text-primary)] flex flex-col font-sans">
      {/* Header */}
      <Header
        language={language}
        onLanguageToggle={handleLanguageToggle}
        currentUser={currentUser}
        onRoleChange={handleRoleChange}
        onOpenAuditLog={() => setIsAuditModalOpen(true)}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        theme={theme}
        onThemeToggle={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
      />

      {/* Main Workspace Render */}
      <main className="flex-1">
        {activeTab === 'copilot' && (
          <ConversationalCopilot
            language={language}
            currentUser={currentUser}
            messages={messages}
            setMessages={setMessages}
            onNavigateToTab={handleNavigateToTab}
            onExportPdf={handleExportPdf}
          />
        )}

        {activeTab === 'network' && (
          <NetworkVisualizer
            language={language}
            currentUser={currentUser}
            selectedSuspectId={selectedSuspectId}
            theme={theme}
          />
        )}

        {activeTab === 'map' && <SpatialHotspotMap language={language} theme={theme} />}

        {activeTab === 'prediction' && <PredictiveAnalytics language={language} />}

        {activeTab === 'profiler' && <SocioDemographicProfiler language={language} />}
      </main>

      {/* Security Audit Trail Modal */}
      <AuditTrailModal
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
        language={language}
        currentUser={currentUser}
      />
    </div>
  );
}
