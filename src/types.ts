export type CategoryType = 
  | 'Roads'
  | 'Healthcare'
  | 'Water'
  | 'Education'
  | 'Electricity'
  | 'Internet'
  | 'Transport';

export type UrgencyLevel = 'High' | 'Medium' | 'Low';

export interface DistrictData {
  id: string;
  name: string;
  region: string;
  country: string;
  population: number;
  roadIndex: number;          // 0-100 (Lower = worse condition, higher gap)
  healthcareIndex: number;    // 0-100 (Hospital / Health access)
  waterIndex: number;         // 0-100 (Clean water availability)
  educationIndex: number;     // 0-100 (School & literacy infrastructure)
  electricityIndex: number;   // 0-100 (Grid reliability)
  internetIndex: number;      // 0-100 (Digital connectivity)
  transportIndex: number;     // 0-100 (Public transit connectivity)
  investmentCr: number;       // Planned budget (in ₹ Crores)
  coordinates: { x: number; y: number; lat?: number; lng?: number };
  citizenRequests: number;
  highPriorityRequests: number;
  categoryBreakdown: Record<CategoryType, number>;
}

export interface CitizenRequest {
  id: string;
  message: string;
  originalLanguage: string;
  translatedText?: string;
  category: CategoryType;
  problem: string;
  location: string;
  state?: string;
  districtName?: string;
  city?: string;
  problemLocation?: string;
  districtId: string;
  urgency: UrgencyLevel;
  affectedPopulation?: string;
  recommendation?: string;
  createdAt: string;
  channel: 'Web' | 'Voice' | 'WhatsApp / SMS';
  status: 'Received' | 'Analyzed' | 'Prioritized' | 'Action Scheduled';
  confidence?: number;
  govtDeadline?: string;
  timeToSolve?: string;
  govtReply?: string;
}

export interface PriorityScoreBreakdown {
  districtId: string;
  overallScore: number;
  level: 'High' | 'Medium' | 'Low';
  categoryScores: Record<CategoryType, number>;
  topCategory: CategoryType;
  factors: {
    citizenDemand: number;        // e.g. 0-25 weight
    populationImpact: number;      // e.g. 0-20 weight
    infrastructureGap: number;     // e.g. 0-25 weight
    urgencyWeight: number;         // e.g. 0-15 weight
    investmentGap: number;         // e.g. 0-15 weight
  };
}

export interface AIAnalysisResult {
  category: CategoryType;
  problem: string;
  location: string;
  state?: string;
  districtName?: string;
  city?: string;
  problemLocation?: string;
  districtId?: string;
  urgency: UrgencyLevel;
  affected_population: string;
  recommendation: string;
  translated_text: string;
  detected_language: string;
  sentiment: string;
  confidence: number;
  govt_deadline?: string;
  time_to_solve?: string;
  govt_reply?: string;
}

export interface AIExecutiveBriefing {
  districtId: string;
  districtName: string;
  priorityLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  priorityScore: number;
  topCategory: string;
  mainProblem: string;
  citizenRequestsCount: number;
  estimatedAffectedPopulation: string;
  infrastructureScore: number;
  recommendation: string;
  reason: string;
  strategicActions: string[];
  suggestedBudgetCr: number;
  roiImpact: string;
  generatedAt: string;
}

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  samplePhrases: {
    label: string;
    text: string;
    category: CategoryType;
    districtId: string;
    locationName: string;
  }[];
}
