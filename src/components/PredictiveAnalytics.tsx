import React from 'react';
import { ShieldAlert, TrendingUp, AlertTriangle, Clock, Zap } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import type { Language } from '../types';
import { EARLY_WARNING_ALERTS } from '../data/kspDatabase';

interface PredictiveAnalyticsProps {
  language: Language;
}

const CRIME_FORECAST_DATA = [
  { month: 'Jan', actual: 420, predicted: 410 },
  { month: 'Feb', actual: 380, predicted: 390 },
  { month: 'Mar', actual: 450, predicted: 440 },
  { month: 'Apr', actual: 490, predicted: 485 },
  { month: 'May', actual: 530, predicted: 520 },
  { month: 'Jun', actual: 510, predicted: 515 },
  { month: 'Jul (Live)', actual: 580, predicted: 590 },
  { month: 'Aug (Pred)', actual: null, predicted: 630 },
  { month: 'Sep (Pred)', actual: null, predicted: 570 },
];

export const PredictiveAnalytics: React.FC<PredictiveAnalyticsProps> = ({ language }) => {
  const isKn = language === 'kn';

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-6 space-y-6 overflow-y-auto max-h-[calc(100vh-80px)]">
      {/* ── Banner ── */}
      <div className="card !rounded-[var(--radius-2xl)] p-5 flex flex-wrap items-center justify-between gap-4 animate-fade-in">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-[var(--radius-lg)] bg-[var(--semantic-danger-muted)] flex items-center justify-center">
            <ShieldAlert className="w-4 h-4 text-[var(--semantic-danger)]" strokeWidth={1.8} />
          </div>
          <div>
            <h2 className="text-[14px] font-bold text-[var(--text-primary)]">
              {isKn ? 'ಮುನ್ಸೂಚನೆ ಹಾಗೂ ಕಾವಲು ಪಾಲನೆ' : 'Predictive Intelligence'}
            </h2>
            <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
              {isKn
                ? 'ಹಿಂದಿನ ಅಪರಾಧ ಶೈಲಿ ಆಧಾರದ ಮೇಲೆ ಮುಂದಿನ ಅಪರಾಧಗಳನ್ನು ತಡೆಯಿರಿ.'
                : 'ML algorithms evaluating recidivism, spatial movement, and temporal crime probability.'}
            </p>
          </div>
        </div>
        <span className="badge badge-danger animate-pulse-soft">2 ALERTS</span>
      </div>

      {/* ── Warning Cards Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {EARLY_WARNING_ALERTS.map((alert, idx) => (
          <div
            key={alert.id}
            className="card !rounded-[var(--radius-2xl)] p-6 space-y-4 animate-fade-in"
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            {/* Alert Header */}
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="badge badge-danger">{alert.id}</span>
                  <span className="text-[12px] text-[var(--accent)] font-bold">{alert.probability}%</span>
                </div>
                <h3 className="text-[14px] font-bold text-[var(--text-primary)]">
                  {isKn ? alert.titleKn : alert.titleEng}
                </h3>
                <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
                  {isKn ? alert.districtKn : alert.districtEng} · {alert.crimeCategory}
                </p>
              </div>
              <div className="w-10 h-10 rounded-[var(--radius-lg)] bg-[var(--semantic-danger-muted)] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-[var(--semantic-danger)]" strokeWidth={1.8} />
              </div>
            </div>

            {/* Time Window */}
            <div className="bg-[var(--surface-base)] p-3 rounded-[var(--radius-lg)] border border-[var(--border-default)] flex items-center gap-2 text-[12px]">
              <Clock className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.8} />
              <span className="text-[var(--text-tertiary)]">{isKn ? 'ಅವಧಿ:' : 'Window:'}</span>
              <span className="font-semibold text-[var(--accent)]">{alert.predictedWindow}</span>
            </div>

            {/* Trigger Factors */}
            <div className="bg-[var(--surface-base)] p-4 rounded-[var(--radius-lg)] border border-[var(--border-default)] space-y-2">
              <span className="text-[9px] font-semibold text-[var(--text-disabled)] uppercase tracking-wider">
                {isKn ? 'ಮುಖ್ಯ ಕಾರಣಗಳು' : 'Risk Factors'}
              </span>
              <ul className="space-y-1.5">
                {(isKn ? alert.triggerFactorsKn : alert.triggerFactorsEng).map((factor, i) => (
                  <li key={i} className="text-[12px] text-[var(--text-secondary)] flex items-start gap-2">
                    <span className="w-1 h-1 rounded-full bg-[var(--semantic-danger)] mt-1.5 shrink-0"></span>
                    <span>{factor}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action */}
            <div className="bg-[var(--accent-subtle)] p-4 rounded-[var(--radius-lg)] border border-[rgba(200,164,78,0.08)]">
              <span className="text-[10px] font-bold text-[var(--accent)] flex items-center gap-1.5 mb-1">
                <Zap className="w-3 h-3" strokeWidth={2} />
                <span>{isKn ? 'ಕೂಡಲೇ ಮಾಡಬೇಕಾದ ಕಾರ್ಯ' : 'Recommended Action'}</span>
              </span>
              <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">{isKn ? alert.actionRequiredKn : alert.actionRequiredEng}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Forecast Chart ── */}
      <div className="card !rounded-[var(--radius-2xl)] p-6 space-y-4 animate-fade-in" style={{ animationDelay: '200ms' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[var(--radius-lg)] bg-[var(--semantic-info-muted)] flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-[var(--semantic-info)]" strokeWidth={1.8} />
            </div>
            <div>
              <h3 className="text-[13px] font-bold text-[var(--text-primary)]">
                {isKn ? 'ಅಪರಾಧ ಹೆಚ್ಚಾಗುವ ಕಾಲಮಾನ' : 'Seasonal Crime Forecast'}
              </h3>
              <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
                {isKn ? 'ಮುಂದಿನ ೬೦ ದಿನಗಳ ಅಂದಾಜು' : 'Historical vs AI predicted trend'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-[10px]">
            <span className="flex items-center gap-1.5 text-[var(--semantic-info)]">
              <span className="w-2 h-2 rounded-full bg-[var(--semantic-info)]"></span>
              <span>Actual</span>
            </span>
            <span className="flex items-center gap-1.5 text-[var(--accent)]">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]"></span>
              <span>Predicted</span>
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={CRIME_FORECAST_DATA}>
              <defs>
                <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#5b9bf5" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#5b9bf5" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#c8a44e" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#c8a44e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" stroke="transparent" tick={{ fill: '#5a5a6e', fontSize: 10 }} />
              <YAxis stroke="transparent" tick={{ fill: '#5a5a6e', fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#18181f',
                  borderColor: 'rgba(255,255,255,0.06)',
                  borderRadius: '12px',
                  color: '#f0f0f5',
                  fontSize: '12px',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                }}
              />
              <Area type="monotone" dataKey="actual" stroke="#5b9bf5" fillOpacity={1} fill="url(#colorActual)" strokeWidth={2} />
              <Area type="monotone" dataKey="predicted" stroke="#c8a44e" strokeDasharray="4 4" fillOpacity={1} fill="url(#colorPredicted)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
