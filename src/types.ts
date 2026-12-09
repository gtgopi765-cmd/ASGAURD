export type RiskLevel = 'CRITICAL' | 'HIGH' | 'WATCH' | 'STABLE';

export interface LandslideZone {
  id: string;
  name: string;
  state: string;
  district: string;
  lat: number;
  lng: number;
  riskLevel: RiskLevel;
  factorOfSafety: number; // < 1.0 = failing, 1.0 - 1.2 = unstable, > 1.3 = stable
  rainfall24h: number; // mm
  rainfallThreshold: number; // mm
  soilMoisture: number; // %
  slopeAngle: number; // degrees
  geology: string;
  population: number;
  criticalInfrastructure: string[];
  displacementRate: number; // mm/day
  lastSlideDate?: string;
  historicalIncidents: number;
  activeStatus: 'Evacuation Ordered' | 'High Vigilance' | 'Monitoring' | 'Normal Operations';
}

export interface EvacuationShelter {
  id: string;
  name: string;
  lat: number;
  lng: number;
  capacity: number;
  currentOccupancy: number;
  status: 'OPEN' | 'FULL' | 'STANDBY';
  medicalFacilities: boolean;
  contactNumber: string;
}

export interface RoadblockIncident {
  id: string;
  roadName: string;
  sector: string;
  lat: number;
  lng: number;
  type: 'Debris Flow' | 'Creep Cracks' | 'Flash Mudslide' | 'Preemptive Closure';
  severity: 'BLOCKED' | 'SINGLE_LANE' | 'CAUTION';
  reportedAt: string;
  clearingEta: string;
}

export interface FieldReport {
  id: string;
  reporterName: string;
  role: string;
  locationName: string;
  lat: number;
  lng: number;
  observedAnomaly: 'Tilted Trees / Poles' | 'Tension Cracks' | 'New Water Springs' | 'Small Rockfalls' | 'Rapid Debris Slide';
  severity: 'CRITICAL' | 'HIGH' | 'MODERATE';
  notes: string;
  timestamp: string;
  verified: boolean;
}

export interface AiRiskExplanation {
  hazardLevel: RiskLevel;
  geotechnicalAssessment: string;
  predictedFailureWindow: string;
  criticalActionDirectives: string[];
  evacuationCorridorNotes: string[];
  communityAlertMessage: string;
  source?: string;
  reasoning?: string;
}

export interface ScenarioResult {
  estimatedLandslideCount: number;
  criticalRoadblocks: string[];
  vulnerableSettlementCount: number;
  reliefSupplyStrategy: string[];
  simulationSummary: string;
  source?: string;
  reasoning?: string;
}
