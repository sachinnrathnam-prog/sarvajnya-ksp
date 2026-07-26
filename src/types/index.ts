export type Language = 'en' | 'kn';

export type UserRole = 'CONSTABLE' | 'SUB_INSPECTOR' | 'SUPERINTENDENT' | 'ADGP_SCRB';

export interface UserProfile {
  id: string;
  name: string;
  badgeNumber: string;
  role: UserRole;
  station: string;
  district: string;
  clearanceLevel: number; // 1 (Basic) to 4 (Top SCRB Secret)
}

export interface PoliceStation {
  id: string;
  code: string;
  nameEng: string;
  nameKn: string; // Ellara Kannada
  districtEng: string;
  districtKn: string;
  lat: number;
  lng: number;
  activeCases: number;
  riskScore: number; // 0 to 100
  topCrimeType: string;
  
  // New details
  stationInspector: string;
  contactNumber: string;
  officersCount: number;
  vehicleCount: number;
}

export interface SuspectNode {
  id: string;
  name: string;
  alias: string;
  age: number;
  gender: string;
  gang: string;
  modusOperandiEng: string;
  modusOperandiKn: string; // Ellara Kannada
  phone: string; // PII - redacted for lower roles
  aadhaar: string; // PII - redacted for lower roles
  firs: string[];
  riskScore: number; // 0 to 100
  status: 'WANTED' | 'IN_CUSTODY' | 'ON_BAIL' | 'UNDER_SURVEILLANCE';
  lastSeenLocation: string;
  imageUrl?: string;
  
  // Expanded Police Report Profile
  incidentContext: {
    exactLocation: string;
    date: string;
    time: string;
    directionOfEscape: string;
    methodOfEscape: string;
  };
  physicalProfile: {
    raceEthnicity: string;
    height: string;
    weight: string;
    build: string;
  };
  headAndFace: {
    hair: string;
    forehead: string;
    eyes: string;
    eyebrows: string;
    nose: string;
    cheeks: string;
    mouthAndLips: string;
    chinAndJaw: string;
    ears: string;
    facialHair: string;
    complexion: string;
  };
  distinguishingMarks: {
    scars: string;
    birthmarks: string;
    tattoos: string;
    deformities: string;
    otherCharacteristics: string;
  };
  clothingAndAccessories: {
    headwear: string;
    upperClothing: string;
    lowerClothing: string;
    footwear: string;
    outerwear: string;
    accessories: string;
    jewelry: string;
    oddities: string;
  };
  behaviorAndMannerisms: {
    gait: string;
    dominantHand: string;
    voice: string;
    speech: string;
    demeanor: string;
  };
  weaponsAndTools: {
    weaponType: string;
    carryMethod: string;
    handUsed: string;
    threatsSpoken: string;
  };
  vehicleDetails: {
    vehicleType: string;
    makeModelYear: string;
    color: string;
    licensePlate: string;
    bodyCondition: string;
    parkedLocation: string;
    escapeDirection: string;
  };
}

export interface NetworkLink {
  source: string;
  target: string;
  relationshipEng: string;
  relationshipKn: string;
  weight: number;
  evidence: string;
}

export interface FIRRecord {
  id: string;
  firNumber: string;
  stationCode: string;
  stationNameEng: string;
  stationNameKn: string;
  date: string;
  offenseTypeEng: string;
  offenseTypeKn: string;
  bnsSection: string; // Bharatiya Nyaya Sanhita section
  modusOperandiEng: string;
  modusOperandiKn: string;
  victimAgeGroup: string;
  accusedList: string[];
  propertyValue: number;
  status: 'PENDING' | 'CHARGESHEETED' | 'SOLVED' | 'UNDER_INVESTIGATION';
}

export interface XAiAuditTrail {
  queryPlan: string;
  sqlTranslation: string;
  cypherGraphQuery: string;
  confidenceScore: number; // e.g. 98.6
  datasetSources: string[];
  reasoningStepsEng: string[];
  reasoningStepsKn: string[];
  auditHash: string;
  executionTimeMs: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'sarvajnya';
  textEng: string;
  textKn: string; // Ellara Kannada
  timestamp: string;
  imageUrl?: string;
  isVoiceInput?: boolean;
  xaiAudit?: XAiAuditTrail;
  suggestedActions?: {
    type: 'NAVIGATE_GRAPH' | 'NAVIGATE_MAP' | 'NAVIGATE_ANALYTICS' | 'GENERATE_PDF';
    targetId?: string;
    labelEng: string;
    labelKn: string;
  }[];
}

export interface EarlyWarningAlert {
  id: string;
  titleEng: string;
  titleKn: string; // Ellara Kannada
  districtEng: string;
  districtKn: string;
  crimeCategory: string;
  riskLevel: 'CRITICAL' | 'HIGH' | 'MODERATE';
  probability: number; // %
  predictedWindow: string;
  actionRequiredEng: string;
  actionRequiredKn: string;
  triggerFactorsEng: string[];
  triggerFactorsKn: string[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userBadge: string;
  role: UserRole;
  action: string;
  queryText: string;
  redactionStatus: 'FULL_PII_UNMASKED' | 'PARTIAL_MASKED' | 'RESTRICTED';
  securityToken: string;
}
