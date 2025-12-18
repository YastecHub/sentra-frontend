
export enum AppView {
  LANDING = 'LANDING',
  HEALTH = 'HEALTH',
  VISION = 'VISION'
}

export interface StructuredFacts {
  symptoms: string[];
  duration: string;
  severity: string;
  age?: number;
  sex?: string;
  riskFactors: string[];
  redFlags: string[];
}

export interface HealthMessage {
  role: 'user' | 'assistant';
  content: string;
  type: 'text' | 'image' | 'report';
  data?: any;
  facts?: StructuredFacts;
}

export interface DiagnosticReport {
  differentialDiagnosis: Array<{
    condition: string;
    probability: number;
    reasoning: string;
  }>;
  riskLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  suggestedNextSteps: string[];
  clinicianNotes: string;
}

export interface VisionSceneInfo {
  description: string;
  hazards: string[];
  objects: string[];
}
