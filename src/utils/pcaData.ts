
export interface RiskDataPoint {
  name: string;
  value: number;
}

// PCA data provided by the user
export const soilRiskData: RiskDataPoint[] = [
  { name: 'NDWI', value: 0.559093 },
  { name: 'CVI', value: 0.594197 },
  { name: 'mean_ndvi', value: 0.350142 },
  { name: 'mean_lst', value: 0.458223 },
  { name: 'agbd', value: 0.042153 }
];

export const fireRiskData: RiskDataPoint[] = [
  { name: 'mean_ndvi', value: 0.569540 },
  { name: 'mean_evi', value: 0.584794 },
  { name: 'mean_lst', value: 0.428187 },
  { name: 'NDWI', value: 0.371911 },
  { name: 'agbd', value: 0.109443 }
];

export const radiationRiskData: RiskDataPoint[] = [
  { name: 'mean_ndvi', value: 0.531194 },
  { name: 'landsat_treecover', value: 0.122749 },
  { name: 'agbd', value: 0.182593 },
  { name: 'mean_lst', value: 0.549748 },
  { name: 'CVI', value: 0.605973 }
];

export const COLORS = ['#4f46e5', '#10b981', '#ef4444', '#f59e0b', '#8b5cf6'];

export const normalizeData = (data: RiskDataPoint[]) => {
  const total = data.reduce((sum, item) => sum + Math.abs(item.value), 0);
  return data.map(item => ({
    ...item,
    value: Math.abs(item.value) / total
  }));
};
