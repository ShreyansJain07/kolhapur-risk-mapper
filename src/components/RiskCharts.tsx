import { useState } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { Card } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { RiskAnalysisData, RiskDataPoint } from '../types/riskData';

interface RiskChartsProps {
  data: RiskAnalysisData | null;
  isLoading: boolean;
}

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

const RiskCharts = ({ data, isLoading }: RiskChartsProps) => {
  const [activeTab, setActiveTab] = useState("soil");

  if (isLoading) {
    return <div className="flex justify-center items-center h-64">Loading risk analysis data...</div>;
  }

  if (!data) {
    return null;
  }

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
            <LineChart data={data.soil_risk}>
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
                data={data.soil_risk.filter(item => !item.predicted)}
                dot={{ r: 4 }}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                name="Predicted Data"
                stroke="#4f46e5" 
                strokeWidth={2}
                data={data.soil_risk.filter(item => item.predicted)}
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
            <LineChart data={data.fire_risk}>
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
                data={data.fire_risk.filter(item => !item.predicted)}
                dot={{ r: 4 }}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                name="Predicted Data"
                stroke="#dc2626" 
                strokeWidth={2}
                data={data.fire_risk.filter(item => item.predicted)}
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
            <LineChart data={data.radiation_risk}>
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
                data={data.radiation_risk.filter(item => !item.predicted)}
                dot={{ r: 4 }}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                name="Predicted Data"
                stroke="#7c3aed" 
                strokeWidth={2}
                data={data.radiation_risk.filter(item => item.predicted)}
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
