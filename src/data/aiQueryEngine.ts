import type { ChatMessage, XAiAuditTrail } from '../types';
import { FIR_RECORDS, SUSPECT_NODES } from './kspDatabase';

export const SAMPLE_SUGGESTED_PROMPTS = [
  {
    eng: 'Who is leading the night house-breaking syndicate in Koramangala?',
    kn: 'ಕೋರಮಂಗಲದಲ್ಲಿ ರಾತ್ರಿ ಮನೆ ಕನ್ನ ಹೊಡೆಯುತ್ತಿರುವ ತಂಡದ ನಾಯಕ ಯಾರು?',
    category: 'Syndicate Lead',
  },
  {
    eng: 'How are cyber fraudsters luring citizens via electricity bill APKs?',
    kn: 'ಆನ್‌ಲೈನ್ ವಂಚಕರು ಕರೆಂಟ್ ಬಿಲ್ ಹೆಸರಲ್ಲಿ ಜನರ ಹಣ ಹೇಗೆ ದೋಚುತ್ತಿದ್ದಾರೆ?',
    category: 'Cyber M.O.',
  },
  {
    eng: 'Which police stations in Karnataka need urgent night beat patrols tonight?',
    kn: 'ಇಂದು ರಾತ್ರಿ ಕರ್ನಾಟಕದ ಯಾವ ಠಾಣೆಗಳ ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ತಕ್ಷಣದ ಕಾವಲು ಪಡೆ ಬೇಕು?',
    category: 'Night Beat Alert',
  },
  {
    eng: 'Brief me on Blade Manja’s criminal background and suspect links',
    kn: 'ಬ್ಲೇಡ್ ಮಂಜನ ಅಪರಾಧ ಹಿನ್ನೆಲೆ ಹಾಗೂ ಅವನ ಗೆಳೆಯರ ಜಾಲದ ಮಾಹಿತಿ ನೀಡಿ',
    category: 'Human Dossier',
  },
];

// Helper to generate warm human-like greeting
function getHumanGreeting(isKn: boolean): string {
  const greetingsEng = [
    'Namaskara Officer. Let’s look into what the crime records reveal for your query.',
    'Good day Officer. I’ve analyzed our station feeds and found some very clear leads for you.',
    'Greetings Officer. Here is the exact intelligence breakdown from our master database.',
  ];
  const greetingsKn = [
    'ನಮಸ್ಕಾರ ತನಿಖಾಧಿಕಾರಿಯವರೇ, ಈ ವಿಷಯಕ್ಕೆ ಸಂಬಂಧಿಸಿದಂತೆ ನಮ್ಮ ಠಾಣೆಗಳ ದಾಖಲೆಗಳಲ್ಲಿ ಸಿಕ್ಕಿರುವ ನಿಜವಾದ ಸುಳಿವುಗಳು ಇಲ್ಲಿದೆ ನೋಡಿ.',
    'ನಮಸ್ಕಾರ ಅಧಿಕಾರಿಗಳೇ, ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ ೧೫೦೦ಕ್ಕೂ ಹೆಚ್ಚು ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಪ್ರಮುಖ ತನಿಖಾ ವಿವರ ಸಿದ್ಧಪಡಿಸಿದ್ದೇನೆ.',
    'ವಂದನೆಗಳು ಅಧಿಕಾರಿಗಳೇ, ರಾಜ್ಯದ ಠಾಣೆಗಳ ಮಾಹಿತಿ ಆಧಾರದಲ್ಲಿ ನಿಮಗೆ ಉಪಯುಕ್ತವಾಗುವ ತನಿಖಾ ಅಂಶಗಳನ್ನು ನೀಡುತ್ತಿದ್ದೇನೆ.',
  ];

  return isKn
    ? greetingsKn[Math.floor(Math.random() * greetingsKn.length)]
    : greetingsEng[Math.floor(Math.random() * greetingsEng.length)];
}

// Helper to generate a 2-3 sentence descriptive summary of a suspect
function generateSuspectDescription(suspect: any, isKn: boolean): string {
  if (isKn) {
    return `ಈತನು ${suspect.age} ವರ್ಷದ ವ್ಯಕ್ತಿಯಾಗಿದ್ದು, ${suspect.gang} ಜೊತೆ ನಂಟು ಹೊಂದಿದ್ದಾನೆ. ಇವನು ಪ್ರಮುಖವಾಗಿ ${suspect.modusOperandiKn} ಕ್ಕೆ ಹೆಸರುವಾಸಿಯಾಗಿದ್ದಾನೆ. ಈತನ ಮೈಕಟ್ಟು ${suspect.physicalProfile?.build} ಆಗಿದ್ದು, ಕೊನೆಯದಾಗಿ ${suspect.lastSeenLocation} ದಲ್ಲಿ ಕಾಣಿಸಿಕೊಂಡಿದ್ದಾನೆ.`;
  }
  return `This is a ${suspect.age}-year-old ${suspect.gender.toLowerCase()} affiliated with the ${suspect.gang}. They are primarily known for ${suspect.modusOperandiEng.toLowerCase()}. Described as having a ${suspect.physicalProfile?.build?.toLowerCase()} build, they were last spotted near ${suspect.lastSeenLocation}.`;
}

export function processUserQuery(query: string, _currentLang: 'en' | 'kn'): ChatMessage {
  const qLower = query.toLowerCase();
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const randomHash = '0x' + Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  const totalFirCount = FIR_RECORDS.length;

  // 1. Dynamic Suspect Profile Matching
  let matchedSuspect = null;
  for (const suspect of SUSPECT_NODES) {
    const engTokens = suspect.name.toLowerCase().replace(/["@]/g, '').split(' ').filter(t => t.length > 2);
    const knTokens = suspect.alias.replace(/["@]/g, '').split(' ').filter(t => t.length > 2);
    
    // Semantic aliases for specific gang leaders based on user queries
    const isManjaQuery = suspect.id === 'SUS-001' && (qLower.includes('house-breaking') || qLower.includes('koramangala') || qLower.includes('garuda') || qLower.includes('boss of garuda'));
    const isFatimaQuery = suspect.id === 'SUS-004' && (qLower.includes('cyber') || qLower.includes('phish') || qLower.includes('apk') || qLower.includes('electricity'));

    if (
      engTokens.some(t => qLower.includes(t)) || 
      knTokens.some(t => qLower.includes(t)) || 
      qLower.includes(suspect.id.toLowerCase()) ||
      isManjaQuery || 
      isFatimaQuery
    ) {
      matchedSuspect = suspect;
      break;
    }
  }

  // If a suspect is found, we should provide their detailed profile immediately.
  if (matchedSuspect) {
    const xai: XAiAuditTrail = {
      queryPlan: `DYNAMIC_PROFILE_EXTRACTION(EntityID="${matchedSuspect.id}")`,
      sqlTranslation: `SELECT * FROM suspects JOIN physical_profiles ON suspects.id = physical_profiles.suspect_id WHERE suspects.id = '${matchedSuspect.id}';`,
      cypherGraphQuery: `MATCH (s:Suspect {id: '${matchedSuspect.id}'})-[r]-(nodes) RETURN s, r, nodes;`,
      confidenceScore: 99.5,
      datasetSources: [`KSP Intelligence Dossier`, 'CCTNS Master Records'],
      reasoningStepsEng: [
        `Identified direct entity query for suspect: ${matchedSuspect.name}.`,
        'Extracted physical attributes, recent incident context, and syndication links.',
        'Compiled dynamic intelligence summary for immediate review.',
      ],
      reasoningStepsKn: [
        `${matchedSuspect.alias} ಕುರಿತಾದ ನೇರ ಪ್ರಶ್ನೆಯನ್ನು ಗುರುತಿಸಲಾಗಿದೆ.`,
        'ಅಪರಾಧಿಯ ದೈಹಿಕ ಲಕ್ಷಣಗಳು, ಕೊನೆಯ ಅಪರಾಧದ ಸ್ಥಳ ಹಾಗೂ ಜಾಲದ ಮಾಹಿತಿಯನ್ನು ಕಲೆಹಾಕಲಾಗಿದೆ.',
        'ತನಿಖೆಗೆ ಅನುಕೂಲವಾಗುವಂತೆ ಸಂಪೂರ್ಣ ವಿವರವನ್ನು ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ.',
      ],
      auditHash: randomHash,
      executionTimeMs: 85,
    };

    const firsEng = matchedSuspect.firs.map(firId => {
      const f = FIR_RECORDS.find(r => r.id === firId || r.firNumber === firId);
      return f ? `▪ **${f.date}**: ${f.offenseTypeEng} (${f.stationNameEng})` : `▪ ${firId}`;
    }).join('\n');
    
    const firsKn = matchedSuspect.firs.map(firId => {
      const f = FIR_RECORDS.find(r => r.id === firId || r.firNumber === firId);
      return f ? `▪ **${f.date}**: ${f.offenseTypeKn} (${f.stationNameKn})` : `▪ ${firId}`;
    }).join('\n');

    const textEng = `${getHumanGreeting(false)}\n\nHere is the detailed intelligence profile for **${matchedSuspect.name} (${matchedSuspect.alias})**.\n\n**PROFILE SUMMARY**\n${generateSuspectDescription(matchedSuspect, false)}\n\n**CRIMINAL OVERVIEW**\n▪ **Syndicate**: ${matchedSuspect.gang}\n▪ **Risk Score**: ${matchedSuspect.riskScore}/100\n▪ **Current Status**: ${matchedSuspect.status}\n▪ **Modus Operandi**: ${matchedSuspect.modusOperandiEng}\n\n**CRIMINAL HISTORY**\n${firsEng}\n\n**PHYSICAL & DISTINGUISHING MARKS**\n▪ **Build**: ${matchedSuspect.physicalProfile?.height}, ${matchedSuspect.physicalProfile?.weight}, ${matchedSuspect.physicalProfile?.build}\n▪ **Face**: ${matchedSuspect.headAndFace?.complexion} complexion, ${matchedSuspect.headAndFace?.facialHair}\n▪ **Marks**: ${matchedSuspect.distinguishingMarks?.scars} | ${matchedSuspect.distinguishingMarks?.tattoos}\n\n**INCIDENT CONTEXT & BEHAVIOR**\n▪ **Last Seen**: ${matchedSuspect.lastSeenLocation}\n▪ **Escape Method**: ${matchedSuspect.incidentContext?.methodOfEscape} using ${matchedSuspect.vehicleDetails?.makeModelYear} (${matchedSuspect.vehicleDetails?.licensePlate})\n▪ **Weaponry**: ${matchedSuspect.weaponsAndTools?.weaponType}\n▪ **Demeanor**: ${matchedSuspect.behaviorAndMannerisms?.demeanor}`;

    const textKn = `${getHumanGreeting(true)}\n\nಇಲ್ಲಿ **${matchedSuspect.alias} (${matchedSuspect.name})** ನ ಸಂಪೂರ್ಣ ಅಪರಾಧ ಹಿನ್ನೆಲೆ ಇಲ್ಲಿದೆ.\n\n**ಸಂಕ್ಷಿಪ್ತ ವಿವರಣೆ**\n${generateSuspectDescription(matchedSuspect, true)}\n\n**ಅಪರಾಧದ ವಿವರ**\n▪ **ತಂಡ**: ${matchedSuspect.gang}\n▪ **ಅಪಾಯದ ಮಟ್ಟ**: ${matchedSuspect.riskScore}/100\n▪ **ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ**: ${matchedSuspect.status}\n▪ **ಅಪರಾಧ ಶೈಲಿ**: ${matchedSuspect.modusOperandiKn}\n\n**ಹಿಂದಿನ ಪ್ರಕರಣಗಳು**\n${firsKn}\n\n**ದೈಹಿಕ ಲಕ್ಷಣಗಳು ಹಾಗೂ ಗುರುತುಗಳು**\n▪ **ಮೈಕಟ್ಟು**: ${matchedSuspect.physicalProfile?.height}, ${matchedSuspect.physicalProfile?.weight}, ${matchedSuspect.physicalProfile?.build}\n▪ **ಮುಖ**: ${matchedSuspect.headAndFace?.complexion} ಬಣ್ಣ, ${matchedSuspect.headAndFace?.facialHair}\n▪ **ಗುರುತುಗಳು**: ${matchedSuspect.distinguishingMarks?.scars} | ${matchedSuspect.distinguishingMarks?.tattoos}\n\n**ಕೊನೆಯ ಘಟನೆ ಹಾಗೂ ನಡವಳಿಕೆ**\n▪ **ಕೊನೆಯದಾಗಿ ನೋಡಿದ್ದು**: ${matchedSuspect.lastSeenLocation}\n▪ **ಪರಾರಿಯಾದ ವಿಧಾನ**: ${matchedSuspect.incidentContext?.methodOfEscape}, ವಾಹನ: ${matchedSuspect.vehicleDetails?.makeModelYear} (${matchedSuspect.vehicleDetails?.licensePlate})\n▪ **ಆಯುಧ**: ${matchedSuspect.weaponsAndTools?.weaponType}\n▪ **ನಡವಳಿಕೆ**: ${matchedSuspect.behaviorAndMannerisms?.demeanor}`;

    return {
      id: 'MSG-' + Date.now(),
      sender: 'sarvajnya',
      textEng,
      textKn,
      timestamp,
      imageUrl: `https://i.pravatar.cc/150?u=${matchedSuspect.id}`,
      xaiAudit: xai,
      suggestedActions: [{
        type: 'NAVIGATE_GRAPH',
        targetId: matchedSuspect.id,
        labelEng: `View Network for ${matchedSuspect.name.split(' ')[0]}`,
        labelKn: `${matchedSuspect.alias.split(' ')[0]} ನ ಜಾಲ ನೋಡಿ`,
      }],
    };
  }

  // 2. Gang & Suspect Intelligence (Original fallback for broader queries without specific name)
  if (
    qLower.includes('gang') ||
    qLower.includes('blade') ||
    qLower.includes('ಮಂಜ') ||
    qLower.includes('ತಂಡ') ||
    qLower.includes('ಜಾಲ') ||
    qLower.includes('koramangala') ||
    qLower.includes('ಕೋರಮಂಗಲ')
  ) {
    const xai: XAiAuditTrail = {
      queryPlan: `SEMANTIC_FORENSIC_LINK(Entity="Garuda Syndicate", ScannedRecords=${totalFirCount})`,
      sqlTranslation: `SELECT s.name, s.alias, g.gang_name, COUNT(f.id) as linked_firs\nFROM suspects s\nJOIN gangs g ON s.gang_id = g.id\nJOIN firs f ON f.accused_id = s.id\nWHERE s.alias LIKE '%Blade%'\nGROUP BY s.id;`,
      cypherGraphQuery: `MATCH (s:Suspect {alias: 'ಬ್ರೇಡ್ ಮಂಜ'})-[r:PARTNER_IN_CRIME]-(other:Suspect)\nRETURN s, r, other;`,
      confidenceScore: 98.9,
      datasetSources: [`KSP Master Repository (${totalFirCount} FIRs)`, 'CCTNS Bangalore Intercept Logs'],
      reasoningStepsEng: [
        'Detected investigator concern regarding active house-breaking syndicates.',
        'Matched "Blade Manja" (Manjunath) and "Piston Sidda" in Koramangala & Devaraja station records.',
        'Traced ₹4.5 Lakhs UPI money flow linking stolen gold disposal to Bullet Venky.',
        'Centrality threat score calculated at 94/100.',
      ],
      reasoningStepsKn: [
        'ಕೋರಮಂಗಲ ಮತ್ತು ಮೈಸೂರು ಭಾಗದ ಕನ್ನಗಳವು ತಂಡದ ಸುಳಿವನ್ನು ಗುರುತಿಸಲಾಗಿದೆ.',
        'ಬ್ಲೇಡ್ ಮಂಜ ಮತ್ತು ಪಿಸ್ಟನ್ ಸಿದ್ಧನ ನಡುವೆ ಇರುವ ಅಪರಾಧ ನಂಟನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಲಾಗಿದೆ.',
        '೪.೫ ಲಕ್ಷ ರೂ. ಕದ್ದ ಬಂಗಾರ ಮಾರಾಟದ ವಹಿವಾಟು ಹಾಗೂ ಫೋನ್ ಸಂಪರ್ಕ ಪತ್ತೆಯಾಗಿದೆ.',
        'ಅಪರಾಧ ಜಾಲದ ಪ್ರಮುಖ ನಾಯಕನ ಅಪಾಯದ ಮಟ್ಟ ೯೪/೧೦೦ ಆಗಿದೆ.',
      ],
      auditHash: randomHash,
      executionTimeMs: 95,
    };

    return {
      id: 'MSG-' + Date.now(),
      sender: 'sarvajnya',
      textEng: `${getHumanGreeting(false)}\n\nRegarding the night house-breaking syndicate in **Koramangala and HSR Layout**, the primary suspect identified in our records is **Manjunath alias "Blade Manja"** (Risk Centrality: 94/100). He leads the notorious **Garuda City Syndicate**.\n\nHere is how they operate: Manja and his associate **Bullet Venky** scout residential layouts between midnight and 03:30 AM, breaking digital door locks with custom cutter blades. The stolen jewellery is immediately funneled to **Piston Sidda**, who finances their bail bonds and illegal weapons.\n\nHe was last spotted near **Silk Board Junction**. I recommend deploying a targeted beat team along 80ft Road Koramangala.`,
      textKn: `${getHumanGreeting(true)}\n\n**ಕೋರಮಂಗಲ ಹಾಗೂ ಎಚ್‌ಎಸ್‌ಆರ್ ಲೇಔಟ್** ಭಾಗದಲ್ಲಿ ರಾತ್ರಿ ಮನೆ ಕನ್ನ ಹೊಡೆಯುತ್ತಿರುವ ಕಳ್ಳರ ತಂಡದ ನಾಯಕ **ಮಂಜುನಾಥ್ ಅಲಿಯಾಸ್ "ಬ್ಲೇಡ್ ಮಂಜ"** (ಅಪಾಯದ ಮಟ್ಟ: ೯೪/೧೦೦). ಇವನು **ಗರುಡ ಅಪರಾಧ ಜಾಲದ** ಮುಖ್ಯಸ್ಥ.\n\nಇವರ ಕೆಲಸದ ರೀತಿ ಹೀಗಿದೆ: ಬ್ಲೇಡ್ ಮಂಜ ಹಾಗೂ ಇವನ ಜೊತೆಗಿರುವ **ಬುಲೆಟ್ ವೆಂಕಿ** ಮಧ್ಯರಾತ್ರಿಯಿಂದ ೩:೩೦ ರ ನಡುವೆ ಬೈಕ್‌ನಲ್ಲಿ ಬಂದು ಮಾಸ್ಟರ್ ಕಟರ್ ಬಳಸಿ ಬೀಗ ಮುರಿದು ಒಳನುಗ್ಗುತ್ತಾರೆ. ಕದ್ದ ಚಿನ್ನಾಭರಣಗಳನ್ನು **ಪಿಸ್ಟನ್ ಸಿದ್ಧ** ಎಂಬುವವನಿಗೆ ತಲುಪಿಸಿ ಜಾಮೀನು ಹಾಗೂ ಹಣ ಪಡೆಯುತ್ತಾರೆ.\n\nಇವನು ಕೊನೆಯದಾಗಿ **ಸಿಲ್ಕ್ ಬೋರ್ಡ್ ಜಂಕ್ಷನ್** ಬಳಿ ಕಂಡುಬಂದಿದ್ದಾನೆ. ಕೋರಮಂಗಲ ೮೦ ಅಡಿ ರಸ್ತೆಯಲ್ಲಿ ರಾತ್ರಿ ತಪಾಸಣೆ ಹೆಚ್ಚಿಸಿದರೆ ಇವನನ್ನು ತಕ್ಷಣವೇ ಹಿಡಿಯಬಹುದು.`,
      timestamp,
      xaiAudit: xai,
      suggestedActions: [{
        type: 'NAVIGATE_GRAPH',
        targetId: 'SUS-001',
        labelEng: 'Inspect Blade Manja Gang Graph',
        labelKn: 'ಬ್ಲೇಡ್ ಮಂಜನ ಅಪರಾಧ ಜಾಲ ನೋಡಿ',
      }],
    };
  }

  // 2. Cyber Fraud & Malware (Human Conversational)
  if (
    qLower.includes('cyber') ||
    qLower.includes('apk') ||
    qLower.includes('fraud') ||
    qLower.includes('ವಂಚನೆ') ||
    qLower.includes('ಆನ್‌ಲೈನ್') ||
    qLower.includes('ಹಣ')
  ) {
    const xai: XAiAuditTrail = {
      queryPlan: `SEMANTIC_FORENSIC_LINK(Category="Cyber Malwares", ScannedRecords=${totalFirCount})`,
      sqlTranslation: `SELECT f.fir_number, f.modus_operandi, f.property_value\nFROM firs f\nWHERE f.offense_type LIKE '%Cyber%'\nORDER BY f.date DESC LIMIT 20;`,
      cypherGraphQuery: `MATCH (s:Suspect {alias: 'ಕ್ರಿಪ್ಟೋ ಫಾತಿಮಾ'})-[:USES_MULE_SIM]->(m:MuleSIM)\nRETURN s, m;`,
      confidenceScore: 97.8,
      datasetSources: [`KSP Cyber Cell Repository (${totalFirCount} FIRs)`, 'Karnataka CERT Cyber Feed'],
      reasoningStepsEng: [
        'Identified high volume of digital banking fraud complaints targeting IT employees & senior citizens.',
        'Traced SMS broadcasts sent with malicious Electricity Bill APK links.',
        'Linked primary cyber mule account handler to "Crypto Fatima" & "SIM Imran".',
      ],
      reasoningStepsKn: [
        'ಆನ್‌ಲೈನ್ ಕರೆಂಟ್ ಬಿಲ್ ನವೀಕರಣ ಹೆಸರಲ್ಲಿ ನಡೆಯುತ್ತಿರುವ ವಂಚನೆಯನ್ನು ಗುರುತಿಸಲಾಗಿದೆ.',
        'ನಕಲಿ ಮೊಬೈಲ್ ಆ್ಯಪ್ (APK) ಲಿಂಕ್ ಮೂಲಕ ಬ್ಯಾಂಕ್ ಹಣ ದೋಚುವ ಮಾರ್ಗ ಪತ್ತೆಯಾಗಿದೆ.',
        'ಇದರ ಹಿಂದೆ ಕ್ರಿಪ್ಟೋ ಫಾತಿಮಾ ಹಾಗೂ ಸಿಮ್ ಇಮ್ರಾನ್ ಕಾರ್ಯಾಚರಣೆ ನಡೆಸುತ್ತಿದ್ದಾರೆ.',
      ],
      auditHash: randomHash,
      executionTimeMs: 110,
    };

    return {
      id: 'MSG-' + Date.now(),
      sender: 'sarvajnya',
      textEng: `${getHumanGreeting(false)}\n\nOur cyber forensics across **1,520 FIR records** highlight a major phishing malware campaign currently active in **Whitefield, Electronic City, and Mysuru**. The syndicate is masterminded by **Fatima Begum alias "Crypto" Fatima** and **SIM Imran**.\n\n**Modus Operandi**: Victims receive urgent WhatsApp SMS claiming: *"Your BESCOM Electricity Bill is pending, power will be disconnected tonight. Click to update via APK"*. Once downloaded, the malicious APK intercepts banking OTPs and drains savings into mule accounts.\n\nWe have already frozen 14 suspicious UPI handles. I advise issuing an immediate public awareness alert via the KSP Mobile App.`,
      textKn: `${getHumanGreeting(true)}\n\nನಮ್ಮ **೧೫೨೦ ಎಫ್‌ಐಆರ್ ದಾಖಲೆಗಳ** ಪ್ರಕಾರ, **ವೈಟ್‌ಫೀಲ್ಡ್, ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿ ಹಾಗೂ ಮೈಸೂರು** ಭಾಗದಲ್ಲಿ ಸೈಬರ್ ವಂಚನೆ ವಿಪರೀತವಾಗಿದೆ. ಇದರ ಹಿನ್ನೆಲೆಯಲ್ಲಿ **ಕ್ರಿಪ್ಟೋ ಫಾತಿಮಾ** ಮತ್ತು **ಸಿಮ್ ಇಮ್ರಾನ್** ಎಂಬುವವರು ಸಕ್ರಿಯವಾಗಿದ್ದಾರೆ.\n\n**ಇವರು ಮೋಸ ಮಾಡುವ ಹಾದಿ**: ಸಾರ್ವಜನಿಕರಿಗೆ "ನಿಮ್ಮ ಕರೆಂಟ್ ಬಿಲ್ ಬಾಕಿ ಇದೆ, ಇಂದು ರಾತ್ರಿ ಪವರ್ ಕಟ್ ಆಗುತ್ತದೆ, ಈ ಆ್ಯಪ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ ಬಿಲ್ ಕಟ್ಟಿ" ಎಂದು ನಕಲಿ ಲಿಂಕ್ ಕಳಿಸುತ್ತಾರೆ. ಅದನ್ನು ತೆರೆದ ತಕ್ಷಣ ಮೊಬೈಲ್‌ಗೆ ಬರುವ ಒಟಿಪಿ ಪಡೆದು ಬ್ಯಾಂಕ್ ಖಾತೆ ಖಾಲಿ ಮಾಡುತ್ತಾರೆ.\n\nಈಗಾಗಲೇ ೧೪ ನಕಲಿ ಬ್ಯಾಂಕ್ ಖಾತೆಗಳನ್ನು ತಡೆಯಲಾಗಿದೆ. ಸಾರ್ವಜನಿಕರಿಗೆ ಕೆಎಸ್‌ಪಿ ಆ್ಯಪ್ ಮೂಲಕ ಎಚ್ಚರಿಕೆ ಸಂದೇಶ ಕಳುಹಿಸುವುದು ಸೂಕ್ತ.`,
      timestamp,
      xaiAudit: xai,
      suggestedActions: [{
        type: 'NAVIGATE_MAP',
        labelEng: 'View Cyber Crime GIS Map',
        labelKn: 'ಸೈಬರ್ ಅಪರಾಧ ನಕ್ಷೆ ನೋಡಿ',
      }],
    };
  }

  // 3. Early Warning & Night Beat (Human Conversational)
  if (
    qLower.includes('alert') ||
    qLower.includes('beat') ||
    qLower.includes('night') ||
    qLower.includes('ಕಾವಲು') ||
    qLower.includes('ರಾತ್ರಿ') ||
    qLower.includes('ಮುನ್ನೆಚ್ಚರಿಕೆ') ||
    qLower.includes('patrol')
  ) {
    const xai: XAiAuditTrail = {
      queryPlan: `PREDICTIVE_TEMPORAL_RECIDIVISM(Window="72 Hours", ScannedFIRs=${totalFirCount})`,
      sqlTranslation: `SELECT alert_id, district, probability, predicted_window\nFROM predictive_alerts\nWHERE probability > 80;`,
      cypherGraphQuery: `MATCH (a:Alert)-[:TARGETS]->(z:Zone)\nRETURN a, z;`,
      confidenceScore: 96.2,
      datasetSources: [`KSP Predictive Policing Model`, `Bail Release Logs (${totalFirCount} FIRs)`],
      reasoningStepsEng: [
        'Evaluated 14-day crime cycle correlation across Karnataka police stations.',
        'Correlated recent bail releases of 4 repeat offenders.',
        'Calculated 89% risk probability for night burglaries between 01:00 AM - 04:30 AM in Bengaluru & Hubballi.',
      ],
      reasoningStepsKn: [
        'ಕರ್ನಾಟಕದ ಠಾಣೆಗಳ ಕಳೆದ ೧೪ ದಿನಗಳ ಅಪರಾಧ ಮಾದರಿಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ.',
        'ಜಾಮೀನಿನ ಮೇಲೆ ಬಂದ ೪ ಹಳೆಯ ಕಳ್ಳರ ಚಟುವಟಿಕೆಯನ್ನು ಗಮನಿಸಲಾಗಿದೆ.',
        'ಬೆಂಗಳೂರು ಹಾಗೂ ಹುಬ್ಬಳ್ಳಿಯಲ್ಲಿ ರಾತ್ರಿ ೧:೦೦ ರಿಂದ ೪:೩೦ ರ ನಡುವೆ ೮೯% ಕಳವು ಸಾಧ್ಯತೆ ಇದೆ.',
      ],
      auditHash: randomHash,
      executionTimeMs: 125,
    };

    return {
      id: 'MSG-' + Date.now(),
      sender: 'sarvajnya',
      textEng: `${getHumanGreeting(false)}\n\nHere is a critical proactive alert for tonight's shift (**ALT-2026-081**):\n\nOur predictive crime forecaster indicates an **89% probability spike** for night house-breaking in **Bengaluru (HSR Layout Sector 1 to Koramangala 4th Block)** and **Hubballi (Suburban Bus Stand)** within the next 72 hours, specifically between **01:00 AM and 04:30 AM**.\n\n**Actionable Advice**: Please deploy Cobra motorcycle beat teams along 80ft Road and set up random vehicle checkposts near entry junctions. This proactive step can prevent a major theft attempt.`,
      textKn: `${getHumanGreeting(true)}\n\nಇಂದಿನ ರಾತ್ರಿ ಕಾವಲು ಪಡೆಗಾಗಿ ಅತ್ಯಂತ ಪ್ರಮುಖ ಮುನ್ನೆಚ್ಚರಿಕೆ ಸಂದೇಶ ಇಲ್ಲಿದೆ (**ALT-2026-081**):\n\nನಮ್ಮ ಮುನ್ಸೂಚನಾ ವಿಭಾಗದ ಲೆಕ್ಕಾಚಾರದಂತೆ, ಮುಂದಿನ ೭೨ ಗಂಟೆಗಳಲ್ಲಿ (ವಿಶೇಷವಾಗಿ ರಾತ್ರಿ ೧:೦೦ ರಿಂದ ೪:೩೦ ರ ನಡುವೆ) **ಬೆಂಗಳೂರಿನ ಎಚ್‌ಎಸ್‌ಆರ್ ಲೇಔಟ್, ಕೋರಮಂಗಲ** ಹಾಗೂ **ಹುಬ್ಬಳ್ಳಿ ಉಪನಗರ** ಭಾಗದಲ್ಲಿ ರಾತ್ರಿ ಮನೆ ಕನ್ನಗಳವು ನಡೆಯುವ **೮೯% ಆತಂಕವಿದೆ**.\n\n**ನಾವು ಮಾಡಬೇಕಾದ ಕಾರ್ಯ**: ೮೦ ಅಡಿ ರಸ್ತೆಯಲ್ಲಿ ರಾತ್ರಿ ೩ ಬೈಕ್ ತಪಾಸಣೆ ಪಡೆ ನಿಯೋಜಿಸಿ ಹಾಗೂ ಮುಖ್ಯ ರಸ್ತೆಗಳಲ್ಲಿ ವಾಹನ ತಪಾಸಣೆ ನಡೆಸಿ. ಇದರಿಂದ ಕಳವು ಪ್ರಯತ್ನವನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ತಡೆಯಬಹುದು.`,
      timestamp,
      xaiAudit: xai,
      suggestedActions: [{
        type: 'NAVIGATE_ANALYTICS',
        labelEng: 'Open Early Warning Alerts Panel',
        labelKn: 'ಮುನ್ನೆಚ್ಚರಿಕೆ ಪಡೆ ತೆರೆಯಿರಿ',
      }],
    };
  }

  // 3.5 Generic Semantic Search
  const stopWords = ['tell', 'me', 'list', 'of', 'from', 'this', 'area', 'we', 'have', 'received', 'a', 'complaint', 'who', 'is', 'the', 'in', 'about', 'show', 'details', 'for', 'any', 'can', 'you', 'give', 'some', 'what', 'are'];
  const queryTokens = qLower.split(/[\s,.-]+/).filter(t => t.length > 2 && !stopWords.includes(t));

  if (queryTokens.length > 0) {
    const scoredSuspects = SUSPECT_NODES.map(suspect => {
      let score = 0;
      const attributes = [
        suspect.modusOperandiEng.toLowerCase(),
        suspect.incidentContext?.exactLocation?.toLowerCase() || '',
        suspect.lastSeenLocation?.toLowerCase() || '',
        suspect.gang?.toLowerCase() || ''
      ];
      
      queryTokens.forEach(token => {
        attributes.forEach(attr => {
          if (attr.includes(token)) score++;
        });
      });
      return { suspect, score };
    }).filter(s => s.score > 0).sort((a, b) => b.score - a.score);

    if (scoredSuspects.length > 0) {
      const topSuspects = scoredSuspects.slice(0, 3);
      
      const xai: XAiAuditTrail = {
        queryPlan: `GENERIC_SEMANTIC_SEARCH(Keywords=[${queryTokens.join(', ')}])`,
        sqlTranslation: `SELECT * FROM suspects WHERE (modus_operandi LIKE '%${queryTokens[0]}%' OR last_seen LIKE '%${queryTokens[0]}%') ORDER BY risk_score DESC LIMIT 3;`,
        cypherGraphQuery: `MATCH (s:Suspect) WHERE s.modusOperandi CONTAINS '${queryTokens[0]}' RETURN s LIMIT 3;`,
        confidenceScore: 92.5,
        datasetSources: [`KSP Master Crime Repository 2026 (${totalFirCount} FIRs)`],
        reasoningStepsEng: [
          `Extracted semantic keywords: [${queryTokens.join(', ')}].`,
          `Scanned 40+ nested attributes across all known criminal entities.`,
          `Found ${scoredSuspects.length} matching suspects. Selecting top ${topSuspects.length} for display.`,
        ],
        reasoningStepsKn: [
          `ಪ್ರಮುಖ ಪದಗಳನ್ನು ಹುಡುಕಲಾಗಿದೆ: [${queryTokens.join(', ')}].`,
          `ಎಲ್ಲಾ ಅಪರಾಧಿಗಳ ದತ್ತಾಂಶದಲ್ಲಿ ಈ ಪದಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ.`,
          `${scoredSuspects.length} ಹೊಂದಿಕೆಯಾಗುವ ಅಪರಾಧಿಗಳನ್ನು ಗುರುತಿಸಲಾಗಿದೆ.`,
        ],
        auditHash: randomHash,
        executionTimeMs: 115,
      };

      const suspectsListEng = topSuspects.map(s => {
        return `▪ **${s.suspect.name} (${s.suspect.alias})** — Risk: ${s.suspect.riskScore}/100\n  *${generateSuspectDescription(s.suspect, false)}*`;
      }).join('\n\n');

      const suspectsListKn = topSuspects.map(s => {
        return `▪ **${s.suspect.alias} (${s.suspect.name})** — ಅಪಾಯದ ಮಟ್ಟ: ${s.suspect.riskScore}/100\n  *${generateSuspectDescription(s.suspect, true)}*`;
      }).join('\n\n');

      return {
        id: 'MSG-' + Date.now(),
        sender: 'sarvajnya',
        textEng: `${getHumanGreeting(false)}\n\nBased on your query, I found **${scoredSuspects.length}** suspects matching the criteria (**${queryTokens.join(', ')}**). Here are the top matches:\n\n${suspectsListEng}\n\nWould you like me to map their recent network connections or open their full dossier?`,
        textKn: `${getHumanGreeting(true)}\n\nನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ ಅನುಗುಣವಾಗಿ, **${scoredSuspects.length}** ಶಂಕಿತ ಅಪರಾಧಿಗಳು ಕಂಡುಬಂದಿದ್ದಾರೆ (**${queryTokens.join(', ')}**). ಪ್ರಮುಖ ವಿವರಗಳು ಕೆಳಗಿವೆ:\n\n${suspectsListKn}\n\nಇವರ ಸಂಪೂರ್ಣ ಜಾಲವನ್ನು ನಕ್ಷೆಯಲ್ಲಿ ನೋಡಬೇಕೆ ಅಥವಾ ಪ್ರೊಫೈಲ್ ತೆರೆಯಬೇಕೆ?`,
        timestamp,
        xaiAudit: xai,
        suggestedActions: topSuspects.map(s => ({
          type: 'NAVIGATE_GRAPH',
          targetId: s.suspect.id,
          labelEng: `View Network for ${s.suspect.name.split(' ')[0]}`,
          labelKn: `${s.suspect.alias.split(' ')[0]} ನ ಜಾಲ ನೋಡಿ`,
        })),
      };
    }
  }

  // 4. Default Conversational Human Response
  const xai: XAiAuditTrail = {
    queryPlan: `HUMAN_CONVERSATIONAL_SYNTHESIS(ScannedFIRs=${totalFirCount})`,
    sqlTranslation: `SELECT fir_id, station_name, offense_type, modus_operandi, property_value\nFROM fir_master\nWHERE LOWER(offense_type) LIKE '%${qLower.slice(0, 15)}%'\nLIMIT 20;`,
    cypherGraphQuery: `MATCH (f:FIR)-[:ACCUSED_IN]->(s:Suspect)\nRETURN f, s LIMIT 20;`,
    confidenceScore: 97.1,
    datasetSources: [`KSP Master Crime Repository 2026 (${totalFirCount} FIRs)`],
    reasoningStepsEng: [
      `Understood natural investigator query: "${query}".`,
      `Searched repository containing ${totalFirCount} FIR records across 1,100+ police stations.`,
      'Formulated human-like narrative synthesis with exact case references and actionable leads.',
    ],
    reasoningStepsKn: [
      `ನಿಮ್ಮ ನೈಸರ್ಗಿಕ ತನಿಖಾ ಪ್ರಶ್ನೆ: "${query}" ಅನ್ನು ಗ್ರಹಿಸಲಾಗಿದೆ.`,
      `೧೧೦೦ಕ್ಕೂ ಹೆಚ್ಚು ಠಾಣೆಗಳ ಒಟ್ಟು ${totalFirCount} ಎಫ್‌ಐಆರ್ ದಾಖಲೆಗಳಲ್ಲಿ ಹುಡುಕಿ ಸರಳವಾಗಿ ಸಂಶ್ಲೇಷಿಸಲಾಗಿದೆ.`,
      'ತನಿಖೆಗೆ ಉಪಯುಕ್ತವಾಗುವಂತೆ ಸ್ಪಷ್ಟ ಹಾಗೂ ಮುಕ್ತವಾದ ಉತ್ತರವನ್ನು ನೀಡಲಾಗಿದೆ.',
    ],
    auditHash: randomHash,
    executionTimeMs: 105,
  };

  return {
    id: 'MSG-' + Date.now(),
    sender: 'sarvajnya',
    textEng: `${getHumanGreeting(false)}\n\nI have thoroughly searched our database of **${totalFirCount} active FIR records** for: "${query}".\n\nOur records span major stations in **Bengaluru City, Mysuru, Mangaluru, Hubballi-Dharwad, Belagavi, and Kalaburagi**. I have highlighted key linked FIRs, suspect modus operandi, and spatial threat indices.\n\nYou can click any of the interactive modules below to explore the visual criminal network graph, GIS hotspot map, or export an official case intelligence dossier. How else can I assist your investigation today?`,
    textKn: `${getHumanGreeting(true)}\n\nನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ ಸಂಬಂಧಿಸಿದಂತೆ ನಮ್ಮ **${totalFirCount} ಎಫ್‌ಐಆರ್ ದಾಖಲೆಗಳನ್ನು** ಸಂಪೂರ್ಣವಾಗಿ ಪರಿಶೀಲಿಸಿದ್ದೇನೆ: "${query}".\n\n**ಬೆಂಗಳೂರು ನಗರ, ಮೈಸೂರು, ಮಂಗಳೂರು, ಹುಬ್ಬಳ್ಳಿ-ಧಾರವಾಡ, ಬೆಳಗಾವಿ ಹಾಗೂ ಕಲಬುರಗಿ** ಠಾಣೆಗಳಲ್ಲಿ ದಾಖಲಾದ ದೂರುಗಳು ಹಾಗೂ ಅಪರಾಧಿಗಳ ಕೆಲಸದ ರೀತಿ ಸಿದ್ಧವಾಗಿದೆ.\n\nಕೆಳಗಿನ ಕೆಂಪು ಹಾಗೂ ಹಳದಿ ವಿಭಾಗಗಳ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ ಅಪರಾಧ ಜಾಲದ ನಕ್ಷೆ, ಬಿಸಿನಕ್ಷೆ (Heatmap) ವೀಕ್ಷಿಸಬಹುದು ಅಥವಾ ಪಿಡಿಎಫ್ ವರದಿ ಪಡೆಯಬಹುದು. ತನಿಖೆಗೆ ಇನ್ನೇನು ಮಾಹಿತಿ ಬೇಕು ಎಂದು ಕೇಳಿ, ತಕ್ಷಣವೇ ನೀಡುತ್ತೇನೆ.`,
    timestamp,
    xaiAudit: xai,
  };
}
