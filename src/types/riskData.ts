
export interface RiskDataPoint {
  predicted: boolean;
  quarter: number;
  time: string;
  value: number;
  year: number;
}

export interface RiskAnalysisData {
  fire_risk: RiskDataPoint[];
  radiation_risk: RiskDataPoint[];
  soil_risk: RiskDataPoint[];
}
