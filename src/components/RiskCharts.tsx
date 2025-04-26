
import { useState } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { Card } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";

// Generate dummy risk data from 2020 to 2025
const generateRiskData = (baseValue: number, volatility: number) => {
  const data = [];
  
  // Historical data (2020-2024)
  for (let year = 2020; year <= 2024; year++) {
    for (let quarter = 1; quarter <= 4; quarter++) {
      const value = Math.max(0, Math.min(1, 
        baseValue + (Math.random() - 0.5) * volatility
      ));
      data.push({
        time: `${year} Q${quarter}`,
        value: parseFloat(value.toFixed(2)),
        predicted: false,
        year,
        quarter
      });
    }
  }
  
  // Predicted data (2025)
  for (let quarter = 1; quarter <= 4; quarter++) {
    const value = Math.max(0, Math.min(1, 
      baseValue + (Math.random() - 0.5) * volatility * 1.5
    ));
    data.push({
      time: `2025 Q${quarter}`,
      value: parseFloat(value.toFixed(2)),
      predicted: true,
      year: 2025,
      quarter
    });
  }
  
  return data;
};

// Generate data for all three risk types
const soilErosionData = generateRiskData(0.4, 0.2);
const fireRiskData = generateRiskData(0.3, 0.3);
const radiationRiskData = generateRiskData(0.5, 0.15);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-3 border border-gray-200 shadow-md rounded-md">
        <p className="font-semibold">{label}</p>
        <p className="text-sm">
          Risk Value: <span className="font-medium">{data.value}</span>
        </p>
        <p className="text-xs text-gray-500 mt-1">
          {data.predicted ? 'Predicted' : 'Historical'} data
        </p>
      </div>
    );
  }
  return null;
};

const RiskCharts = () => {
  const [activeTab, setActiveTab] = useState("soil");
  
  // Split data into historical and predicted
  const historicalSoilData = soilErosionData.filter(item => !item.predicted);
  const predictedSoilData = soilErosionData.filter(item => item.predicted);
  
  const historicalFireData = fireRiskData.filter(item => !item.predicted);
  const predictedFireData = fireRiskData.filter(item => item.predicted);
  
  const historicalRadiationData = radiationRiskData.filter(item => !item.predicted);
  const predictedRadiationData = radiationRiskData.filter(item => item.predicted);
  
  return (
    <div>
      <Tabs defaultValue="soil" onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="soil">Soil Erosion Risk</TabsTrigger>
          <TabsTrigger value="fire">Fire Risk</TabsTrigger>
          <TabsTrigger value="radiation">Radiation Risk</TabsTrigger>
        </TabsList>
        
        <TabsContent value="soil" className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="time" type="category" allowDuplicatedCategory={false} />
              <YAxis domain={[0, 1]} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="value" 
                name="Historical Data"
                stroke="#4f46e5" 
                strokeWidth={2}
                data={historicalSoilData}
                dot={{ r: 4 }}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                name="Predicted Data"
                stroke="#4f46e5" 
                strokeWidth={2}
                data={predictedSoilData}
                dot={{ r: 4 }}
                strokeDasharray="5 5"
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex justify-end mt-2">
            <div className="flex items-center text-sm mr-4">
              <div className="w-3 h-3 bg-blue-600 mr-1"></div>
              <span>Historical (2020-2024)</span>
            </div>
            <div className="flex items-center text-sm">
              <div className="w-3 h-0.5 bg-blue-600 mr-1 border-t border-dashed border-blue-600"></div>
              <span>Predicted (2025)</span>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="fire" className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="time" type="category" allowDuplicatedCategory={false} />
              <YAxis domain={[0, 1]} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="value" 
                name="Historical Data"
                stroke="#dc2626" 
                strokeWidth={2}
                data={historicalFireData}
                dot={{ r: 4 }}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                name="Predicted Data"
                stroke="#dc2626" 
                strokeWidth={2}
                data={predictedFireData}
                dot={{ r: 4 }}
                strokeDasharray="5 5"
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex justify-end mt-2">
            <div className="flex items-center text-sm mr-4">
              <div className="w-3 h-3 bg-red-600 mr-1"></div>
              <span>Historical (2020-2024)</span>
            </div>
            <div className="flex items-center text-sm">
              <div className="w-3 h-0.5 bg-red-600 mr-1 border-t border-dashed border-red-600"></div>
              <span>Predicted (2025)</span>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="radiation" className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="time" type="category" allowDuplicatedCategory={false} />
              <YAxis domain={[0, 1]} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="value" 
                name="Historical Data"
                stroke="#7c3aed" 
                strokeWidth={2}
                data={historicalRadiationData}
                dot={{ r: 4 }}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                name="Predicted Data"
                stroke="#7c3aed" 
                strokeWidth={2}
                data={predictedRadiationData}
                dot={{ r: 4 }}
                strokeDasharray="5 5"
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex justify-end mt-2">
            <div className="flex items-center text-sm mr-4">
              <div className="w-3 h-3 bg-purple-600 mr-1"></div>
              <span>Historical (2020-2024)</span>
            </div>
            <div className="flex items-center text-sm">
              <div className="w-3 h-0.5 bg-purple-600 mr-1 border-t border-dashed border-purple-600"></div>
              <span>Predicted (2025)</span>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default RiskCharts;
