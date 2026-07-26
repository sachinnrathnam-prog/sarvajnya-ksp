import React from 'react';
import { Award, Users, PieChart as PieIcon } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import type { Language } from '../types';

interface SocioDemographicProfilerProps {
  language: Language;
}

const AGE_DISTRIBUTION_DATA = [
  { group: '18-24', count: 180, labelKn: '೧೮-೨೪' },
  { group: '25-34', count: 410, labelKn: '೨೫-೩೪' },
  { group: '35-44', count: 290, labelKn: '೩೫-೪೪' },
  { group: '45-54', count: 120, labelKn: '೪೫-೫೪' },
  { group: '55+', count: 45, labelKn: '೫೫+' },
];

const MODUS_OPERANDI_DISTRIBUTION = [
  { name: 'Night House Breaking', value: 38, color: '#e54d4d' },
  { name: 'Cyber Banking Fraud', value: 29, color: '#5b9bf5' },
  { name: 'Chain Snatching', value: 18, color: '#c8a44e' },
  { name: 'Vehicle Theft', value: 15, color: '#3ec97a' },
];

const tooltipStyle = {
  backgroundColor: '#18181f',
  borderColor: 'rgba(255,255,255,0.06)',
  borderRadius: '12px',
  color: '#f0f0f5',
  fontSize: '12px',
  boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
};

export const SocioDemographicProfiler: React.FC<SocioDemographicProfilerProps> = ({ language }) => {
  const isKn = language === 'kn';

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-6 space-y-6 overflow-y-auto max-h-[calc(100vh-80px)]">
      {/* ── Banner ── */}
      <div className="card !rounded-[var(--radius-2xl)] p-5 flex flex-wrap items-center justify-between gap-4 animate-fade-in">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-[var(--radius-lg)] bg-[var(--accent-muted)] flex items-center justify-center">
            <Award className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.8} />
          </div>
          <div>
            <h2 className="text-[14px] font-bold text-[var(--text-primary)]">
              {isKn ? 'ಸಾಮಾಜಿಕ ಹಿನ್ನೆಲೆ ವಿಶ್ಲೇಷಣೆ' : 'Socio-Demographic Profiler'}
            </h2>
            <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
              {isKn
                ? 'ಅಪರಾಧಿಗಳ ವಯಸ್ಸು, ಶೈಲಿ ಹಾಗೂ ಹಿನ್ನೆಲೆ ವಿಶ್ಲೇಷಿಸಿ.'
                : 'Statistical breakdowns of modus operandi, offender age clusters, and vulnerability matrices.'}
            </p>
          </div>
        </div>
      </div>

      {/* ── Charts Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Modus Operandi Pie */}
        <div className="card !rounded-[var(--radius-2xl)] p-6 space-y-4 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-[var(--semantic-info)]" strokeWidth={1.8} />
            <h3 className="text-[13px] font-bold text-[var(--text-primary)]">
              {isKn ? 'ಅಪರಾಧ ವಿಧಾನಗಳು' : 'Modus Operandi'}
            </h3>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={MODUS_OPERANDI_DISTRIBUTION}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {MODUS_OPERANDI_DISTRIBUTION.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[var(--border-default)]">
            {MODUS_OPERANDI_DISTRIBUTION.map((m) => (
              <div key={m.name} className="flex items-center gap-2 text-[11px]">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: m.color }}></span>
                <span className="text-[var(--text-secondary)] truncate">{m.name}: {m.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Age Distribution Bar */}
        <div className="card !rounded-[var(--radius-2xl)] p-6 space-y-4 animate-fade-in" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.8} />
            <h3 className="text-[13px] font-bold text-[var(--text-primary)]">
              {isKn ? 'ವಯಸ್ಸಿನ ಗುಂಪುಗಳು' : 'Age Distribution'}
            </h3>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={AGE_DISTRIBUTION_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey={isKn ? 'labelKn' : 'group'} stroke="transparent" tick={{ fill: '#5a5a6e', fontSize: 10 }} />
                <YAxis stroke="transparent" tick={{ fill: '#5a5a6e', fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#c8a44e" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="text-[11px] text-[var(--text-tertiary)] pt-2 border-t border-[var(--border-default)]">
            {isKn
              ? '* ೨೫ ರಿಂದ ೩೪ ವಯಸ್ಸಿನ ಗುಂಪಿನಲ್ಲಿ ಹೆಚ್ಚಿನ ಅಪರಾಧಿಗಳು ಕಂಡುಬಂದಿದ್ದಾರೆ.'
              : '* Highest suspect density in the 25-34 age bracket (41% of active FIRs).'}
          </p>
        </div>
      </div>
    </div>
  );
};
