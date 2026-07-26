import type { NetworkLink, EarlyWarningAlert, UserProfile } from '../types';
import { KarnatakaStationsData, generate1500FirRecords, generateSuspectNodes } from './datasetGenerator';

export const CURRENT_USER: UserProfile = {
  id: 'USR-KSP-8821',
  name: 'Insp. Ramesh R. Naik',
  badgeNumber: 'KGID-88219',
  role: 'SUPERINTENDENT',
  station: 'SCRB Command HQ',
  district: 'Bengaluru Urban',
  clearanceLevel: 3,
};

export const PRESET_OFFICERS: UserProfile[] = [
  {
    id: 'USR-KSP-8821',
    name: 'Insp. Ramesh R. Naik',
    badgeNumber: 'KGID-88219',
    role: 'SUPERINTENDENT',
    station: 'SCRB Command HQ',
    district: 'Bengaluru Urban',
    clearanceLevel: 3,
  },
  {
    id: 'USR-KSP-1002',
    name: 'ADGP K. V. Sharath Chandra',
    badgeNumber: 'IPS-SCRB-001',
    role: 'ADGP_SCRB',
    station: 'State Crime Records Bureau HQ',
    district: 'Statewide Karnataka',
    clearanceLevel: 4,
  },
  {
    id: 'USR-KSP-5541',
    name: 'PSI Sunitha Gowda',
    badgeNumber: 'KSP-PSI-4412',
    role: 'SUB_INSPECTOR',
    station: 'Whitefield Cyber PS',
    district: 'Bengaluru City',
    clearanceLevel: 2,
  },
  {
    id: 'USR-KSP-9912',
    name: 'Constable Manjunatha B.',
    badgeNumber: 'PC-MYS-7710',
    role: 'CONSTABLE',
    station: 'Devaraja Police Station',
    district: 'Mysuru City',
    clearanceLevel: 1,
  },
];

// 1,100+ Karnataka Stations Sampled
export const KARNATAKA_POLICE_STATIONS = KarnatakaStationsData.getStations();

// 50+ Criminal Suspect Nodes
export const SUSPECT_NODES = generateSuspectNodes();

// 1,500+ Karnataka Crime FIR Records
export const FIR_RECORDS = generate1500FirRecords();

export const NETWORK_LINKS: NetworkLink[] = (() => {
  const links: NetworkLink[] = [
    { source: 'SUS-001', target: 'SUS-002', relationshipEng: 'Gang Co-Leader & Arms Supplier', relationshipKn: 'ತಂಡದ ಸಹ-ನಾಯಕ ಹಾಗೂ ಶಸ್ತ್ರಾಸ್ತ್ರ ಒದಗಿಸುವವ', weight: 9, evidence: 'Intercepted Call CDR & 4 shared FIRs' },
    { source: 'SUS-001', target: 'SUS-004', relationshipEng: 'Stolen Gold Receiver / Courier', relationshipKn: 'ಕದ್ದ ಬಂಗಾರ ಅಡವಿಡುವವ ಹಾಗೂ ಸಾಗಿಸುವವ', weight: 8, evidence: 'UPI Financial Transfer logs of ₹4.5 Lakhs' },
    { source: 'SUS-003', target: 'SUS-005', relationshipEng: 'Mule Account Provider', relationshipKn: 'ನಕಲಿ ಬ್ಯಾಂಕ್ ಖಾತೆ ಒದಗಿಸುವವ', weight: 9, evidence: 'Shared IP login traces & Telegram chat dump' },
    { source: 'SUS-002', target: 'SUS-004', relationshipEng: 'Bail Financier & Getaway Driver', relationshipKn: 'ಜಾಮೀನು ಹಣ ಒದಗಿಸುವವ ಹಾಗೂ ಚಾಲಕ', weight: 6, evidence: 'CCTV footage at Mysore Bank Circle' },
    { source: 'SUS-001', target: 'SUS-006', relationshipEng: 'Vault Cutter Specialist', relationshipKn: 'ಬ್ಯಾಂಕ್ ಕನ್ನ ಹೊಡೆಯುವ ನುರಿತ ಅಪರಾಧಿ', weight: 8, evidence: 'Location tower dump match at Peenya' },
    { source: 'SUS-002', target: 'SUS-007', relationshipEng: 'Highway Dacoity Route Informer', relationshipKn: 'ಹೆದ್ದಾರಿ ಸುಲಿಗೆಗೆ ಮಾಹಿತಿ ಒದಗಿಸುವವ', weight: 7, evidence: 'WhatsApp call log correlation' },
    { source: 'HUB-GANG-02', target: 'SUS-008', relationshipEng: 'Cyber-Phish Network Mastermind', relationshipKn: 'ಸೈಬರ್ ನೆಟ್‌ವರ್ಕ್ ರೂವಾರಿ', weight: 10, evidence: 'Server IP tracking' },
    { source: 'HUB-GANG-02', target: 'SUS-009', relationshipEng: 'Crypto Laundering Route', relationshipKn: 'ಕ್ರಿಪ್ಟೋ ಮೂಲಕ ಅಕ್ರಮ ಹಣದ ಮಾರ್ಗ', weight: 8, evidence: 'Blockchain transactions from phishing wallets' },
    { source: 'HUB-GANG-02', target: 'SUS-011', relationshipEng: 'Social Engineering Lead', relationshipKn: 'ಸಾಮಾಜಿಕ ಜಾಲತಾಣ ವಂಚನೆ ನಾಯಕಿ', weight: 7, evidence: 'Intercepted Telegram Chats' },
    { source: 'HUB-GANG-01', target: 'SUS-010', relationshipEng: 'Gang Financier (Hawala)', relationshipKn: 'ಗ್ಯಾಂಗ್‌ಗೆ ಹವಾಲಾ ಹಣಕಾಸು', weight: 9, evidence: 'Raid recovery of ledgers in Avenue Road' },
    { source: 'SUS-008', target: 'SUS-011', relationshipEng: 'Provides Phishing Targets', relationshipKn: 'ವಂಚನೆಗೆ ಗುರಿ ಒದಗಿಸುವಿಕೆ', weight: 8, evidence: 'Call Detail Records (CDR)' },
    { source: 'SUS-008', target: 'SUS-009', relationshipEng: 'Funds to be Laundered', relationshipKn: 'ಅಕ್ರಮ ಹಣ ರವಾನೆ', weight: 9, evidence: 'Crypto Wallet Transfers' },
    { source: 'SUS-001', target: 'SUS-010', relationshipEng: 'Receives Arms Funding', relationshipKn: 'ಶಸ್ತ್ರಾಸ್ತ್ರ ಖರೀದಿಗೆ ಹಣ', weight: 8, evidence: 'Informant tip and bank statements' },
  ];

  // Dynamically generate denser network links for all suspects
  const suspects = SUSPECT_NODES;
  
  // Link all nodes to their respective ring leaders (HUB-GANG-01 or HUB-GANG-02)
  for (const suspect of suspects) {
    if (suspect.id === 'SUS-001' || suspect.id === 'SUS-008' || suspect.id === 'SUS-009' || suspect.id === 'SUS-011' || suspect.id === 'SUS-010') continue; // Skip those already linked or special nodes
    
    if (suspect.gang === 'Garuda City Syndicate' || suspect.gang === 'Deccan Highway Gang') {
      links.push({
        source: 'HUB-GANG-01',
        target: suspect.id,
        relationshipEng: 'Gang Operative',
        relationshipKn: 'ಗ್ಯಾಂಗ್ ಕಾರ್ಯಕರ್ತ',
        weight: Math.floor(Math.random() * 4) + 4,
        evidence: 'Communications intercepted'
      });
    } else {
      links.push({
        source: 'HUB-GANG-02',
        target: suspect.id,
        relationshipEng: 'Cyber Mule / Handler',
        relationshipKn: 'ಸೈಬರ್ ನಿರ್ವಾಹಕ',
        weight: Math.floor(Math.random() * 4) + 4,
        evidence: 'Digital traces'
      });
    }
  }

  // Create dense internal connections within the same gang
  for (let i = 0; i < suspects.length; i++) {
    const s1 = suspects[i];
    const internalLinks = Math.floor(Math.random() * 3) + 1; // 1 to 3 extra links per node
    for (let j = 0; j < internalLinks; j++) {
      const s2 = suspects[(i + j + 1) % suspects.length];
      if (s1.gang === s2.gang && s1.id !== s2.id) {
        links.push({
          source: s1.id,
          target: s2.id,
          relationshipEng: 'Co-offender',
          relationshipKn: 'ಸಹ-ಅಪರಾಧಿ',
          weight: Math.floor(Math.random() * 5) + 2,
          evidence: 'Shared FIRs & location data'
        });
      }
    }
  }

  return links;
})();

export const EARLY_WARNING_ALERTS: EarlyWarningAlert[] = [
  {
    id: 'ALT-2026-081',
    titleEng: 'High Risk of Armed Robbery Spike',
    titleKn: 'ಸಶಸ್ತ್ರ ಕಳವು ಹೆಚ್ಚಾಗುವ ಸಾಧ್ಯತೆಯ ಮುನ್ನೆಚ್ಚರಿಕೆ',
    districtEng: 'Bengaluru City',
    districtKn: 'ಬೆಂಗಳೂರು ನಗರ',
    crimeCategory: 'House Breaking (ಕಳವು)',
    riskLevel: 'CRITICAL',
    probability: 89,
    predictedWindow: 'Next 72 Hours (01:00 AM - 04:30 AM)',
    actionRequiredEng: 'Deploy Night Beat Teams & Cobra Patrols near HSR Layout Sector 1 to Koramangala 4th Block.',
    actionRequiredKn: 'ಎಚ್‌ಎಸ್‌ಆರ್ ಲೇಔಟ್ ಹಾಗೂ ಕೋರಮಂಗಲ ಸುತ್ತಮುತ್ತ ರಾತ್ರಿ ಕಾವಲು ಪಡೆ ತಕ್ಷಣವೇ ನಿಯೋಜಿಸಿ.',
    triggerFactorsEng: [
      'Bail release of Blade Manja syndicate members on 22nd July',
      'Repeated reconnaissance spotted on CCTV near 80ft Road',
      'Historical 14-day crime cycle correlation match',
    ],
    triggerFactorsKn: [
      'ಜುಲೈ ೨೨ ರಂದು ಬ್ಲೇಡ್ ಮಂಜ ತಂಡದವರಿಗೆ ಸಿಕ್ಕ ಜಾಮೀನು',
      '೮೦ ಅಡಿ ರಸ್ತೆಯ ಸಿಸಿಟಿವಿಯಲ್ಲಿ ಸಂಶಯಾಸ್ಪದ ಚಲನವಲನ',
      'ಹಿಂದಿನ ೧೪ ದಿನಗಳ ಅಪರಾಧ ಮಾದರಿಯ ಹೋಲಿಕೆ',
    ],
  },
  {
    id: 'ALT-2026-082',
    titleEng: 'Cyber Phishing Campaign Luring Senior Citizens',
    titleKn: 'ಹಿರಿಯ ನಾಗರಿಕರನ್ನು ಗುರಿಯಾಗಿಸಿಕೊಂಡ ಆನ್‌ಲೈನ್ ವಂಚನೆ',
    districtEng: 'Mysuru & Mangaluru',
    districtKn: 'ಮೈಸೂರು ಮತ್ತು ಮಂಗಳೂರು',
    crimeCategory: 'Digital Fraud (ಹಣದ ವಂಚನೆ)',
    riskLevel: 'HIGH',
    probability: 78,
    predictedWindow: 'Next 5 Days',
    actionRequiredEng: 'Issue Cyber Crime Awareness alert on KSP App & freeze suspicious UPI handles.',
    actionRequiredKn: 'ಕೆಎಸ್‌ಪಿ ಆ್ಯಪ್ ಮೂಲಕ ಸಾರ್ವಜನಿಕರಿಗೆ ಎಚ್ಚರಿಕೆ ಸಂದೇಶ ರವಾನಿಸಿ ಹಾಗೂ ಯುಪಿಐ ಐಡಿಗಳನ್ನು ತಡೆಯಿರಿ.',
    triggerFactorsEng: [
      'Spike in 419 bulk WhatsApp broadcasts originating from Mewat cluster targeting Karnataka numbers',
      '14 new FIRs registered in past 48 hours',
    ],
    triggerFactorsKn: [
      'ಕಳೆದ ೪೮ ಗಂಟೆಗಳಲ್ಲಿ ೧೪ ಹೊಸ ದೂರುಗಳು ದಾಖಲಾಗಿರುವುದು',
      'ಕರ್ನಾಟಕದ ದೂರವಾಣಿ ಸಂಖ್ಯೆಗಳಿಗೆ ಅಪರಿಚಿತ ಸಂದೇಶಗಳ ಹರಿವು',
    ],
  },
];
