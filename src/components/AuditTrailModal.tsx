import React from 'react';
import { X, Lock, ShieldCheck } from 'lucide-react';
import type { Language, UserProfile } from '../types';

interface AuditTrailModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  currentUser: UserProfile;
}

export const AuditTrailModal: React.FC<AuditTrailModalProps> = ({
  isOpen,
  onClose,
  language,
  currentUser,
}) => {
  if (!isOpen) return null;
  const isKn = language === 'kn';

  const mockAuditLogs = [
    {
      id: 'LOG-8801',
      timestamp: '2026-07-26 15:22:04',
      badge: currentUser.badgeNumber,
      role: currentUser.role,
      action: 'NATURAL_LANGUAGE_QUERY',
      queryText: 'Show repeat offenders and gang connections in Bengaluru Urban',
      redactedStatus: currentUser.clearanceLevel >= 3 ? 'FULL_UNMASKED' : 'PARTIAL_MASKED',
      token: '0x8f19a4b2c178e90f',
    },
    {
      id: 'LOG-8800',
      timestamp: '2026-07-26 14:45:12',
      badge: 'KSP-SCRB-1002',
      role: 'ADGP_SCRB',
      action: 'EXPLICIT_GRAPH_TRAVERSAL',
      queryText: 'Garuda City Syndicate -> Phone CDR Intercepts',
      redactedStatus: 'FULL_UNMASKED',
      token: '0x3c71b9f4a102e881',
    },
    {
      id: 'LOG-8799',
      timestamp: '2026-07-26 12:10:33',
      badge: 'KSP-BLR-5541',
      role: 'CONSTABLE',
      action: 'STATION_HOTSPOT_MAP_VIEW',
      queryText: 'Filter Whitefield Cyber Station Jurisdiction',
      redactedStatus: 'PARTIAL_MASKED',
      token: '0x99a102bc4e55d112',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="card-elevated max-w-[640px] w-full p-6 space-y-5 animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[var(--border-default)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[var(--radius-lg)] bg-[var(--accent-muted)] flex items-center justify-center">
              <Lock className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.8} />
            </div>
            <div>
              <h3 className="text-[14px] font-bold text-[var(--text-primary)]">
                {isKn ? 'ಭದ್ರತಾ ವಿವರಣೆ' : 'Audit Trail'}
              </h3>
              <p className="text-[11px] text-[var(--text-tertiary)]">
                {isKn ? 'ಪ್ರತಿಯೊಂದು ತನಿಖಾ ಹೆಜ್ಜೆ ದಾಖಲಾಗುತ್ತದೆ.' : 'Immutable forensic log of all investigator queries.'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-[var(--radius-md)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.8} />
          </button>
        </div>

        {/* Audit Entries */}
        <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
          {mockAuditLogs.map((log, idx) => (
            <div
              key={log.id}
              className="bg-[var(--surface-base)] p-4 rounded-[var(--radius-lg)] border border-[var(--border-default)] space-y-2 animate-fade-in"
              style={{ animationDelay: `${idx * 80}ms` }}
            >
              <div className="flex items-center justify-between">
                <span className="badge badge-accent">{log.id}</span>
                <span className="text-[10px] text-[var(--text-disabled)]">{log.timestamp}</span>
              </div>
              <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">"{log.queryText}"</p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)] text-[10px] text-[var(--text-tertiary)]">
                <span>{log.badge} · {log.role}</span>
                <span className="badge badge-info">{log.redactedStatus}</span>
                <span className="font-mono text-[var(--semantic-success)]">{log.token}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-[var(--border-default)] flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[11px] text-[var(--semantic-success)]">
            <ShieldCheck className="w-4 h-4" strokeWidth={1.8} />
            <span>FORENSIC COMPLIANT</span>
          </span>
          <button onClick={onClose} className="btn-primary !py-2.5">
            {isKn ? 'ಮುಚ್ಚು' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
