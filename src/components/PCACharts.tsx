
import { useState } from 'react';
import { 
  PieChart, Pie, Cell, Tooltip, Legend, 
  ResponsiveContainer, Sector 
} from 'recharts';
import { Card } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";

// PCA data provided by the user
const soilRiskData = [
  { name: 'NDWI', value: 0.559093 },
  { name: 'CVI', value: 0.594197 },
  { name: 'mean_ndvi', value: 0.350142 },
  { name: 'mean_lst', value: 0.458223 },
  { name: 'agbd', value: 0.042153 }
];

const fireRiskData = [
  { name: 'mean_ndvi', value: 0.569540 },
  { name: 'mean_evi', value: 0.584794 },
  { name: 'mean_lst', value: 0.428187 },
  { name: 'NDWI', value: 0.371911 },
  { name: 'agbd', value: 0.109443 }
];

const radiationRiskData = [
  { name: 'mean_ndvi', value: 0.531194 },
  { name: 'landsat_treecover', value: 0.122749 },
  { name: 'agbd', value: 0.182593 },
  { name: 'mean_lst', value: 0.549748 },
  { name: 'CVI', value: 0.605973 }
];

// Colors for pie chart sections
const COLORS = ['#4f46e5', '#10b981', '#ef4444', '#f59e0b', '#8b5cf6'];

const renderActiveShape = (props: any) => {
  const { 
    cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle,
    fill, payload, percent, value 
  } = props;
  
  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 10}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <text x={cx} y={cy - 18} textAnchor="middle" fill="#888">
        {payload.name}
      </text>
      <text x={cx} y={cy + 5} textAnchor="middle" fill="#333" fontSize={14}>
        {`${(value * 100).toFixed(1)}%`}
      </text>
      <text x={cx} y={cy + 25} textAnchor="middle" fill="#999" fontSize={12}>
        (Weight: {payload.value.toFixed(2)})
      </text>
    </g>
  );
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-gray-200 shadow-md rounded-md">
        <p className="font-semibold">{payload[0].name}</p>
        <p className="text-sm">
          Loading: <span className="font-medium">{payload[0].value.toFixed(4)}</span>
        </p>
        <p className="text-sm">
          Weight: <span className="font-medium">{(payload[0].value * 100).toFixed(1)}%</span>
        </p>
      </div>
    );
  }
  return null;
};

const PCACharts = () => {
  const [activeTab, setActiveTab] = useState("soil");
  const [activeIndex, setActiveIndex] = useState(0);
  
  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index);
  };
  
  // Normalize the data for pie charts
  const normalizeData = (data: any[]) => {
    const total = data.reduce((sum, item) => sum + Math.abs(item.value), 0);
    return data.map(item => ({
      ...item,
      value: Math.abs(item.value) / total
    }));
  };
  
  const normalizedSoilData = normalizeData(soilRiskData);
  const normalizedFireData = normalizeData(fireRiskData);
  const normalizedRadiationData = normalizeData(radiationRiskData);
  
  return (
    <div>
      <Tabs defaultValue="soil" onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="soil">Soil Erosion Factors</TabsTrigger>
          <TabsTrigger value="fire">Fire Risk Factors</TabsTrigger>
          <TabsTrigger value="radiation">Radiation Risk Factors</TabsTrigger>
        </TabsList>
        
        <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
          <TabsContent value="soil" className="h-[400px]">
            <h3 className="text-lg font-medium mb-4 text-center">Soil Erosion Risk Factors</h3>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={normalizedSoilData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  activeIndex={activeIndex}
                  activeShape={renderActiveShape}
                  innerRadius={70}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                  onMouseEnter={onPieEnter}
                >
                  {normalizedSoilData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend layout="vertical" verticalAlign="middle" align="right" />
              </PieChart>
            </ResponsiveContainer>
          </TabsContent>
          
          <TabsContent value="fire" className="h-[400px]">
            <h3 className="text-lg font-medium mb-4 text-center">Fire Risk Factors</h3>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={normalizedFireData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  activeIndex={activeIndex}
                  activeShape={renderActiveShape}
                  innerRadius={70}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                  onMouseEnter={onPieEnter}
                >
                  {normalizedFireData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend layout="vertical" verticalAlign="middle" align="right" />
              </PieChart>
            </ResponsiveContainer>
          </TabsContent>
          
          <TabsContent value="radiation" className="h-[400px]">
            <h3 className="text-lg font-medium mb-4 text-center">Radiation Risk Factors</h3>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={normalizedRadiationData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  activeIndex={activeIndex}
                  activeShape={renderActiveShape}
                  innerRadius={70}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                  onMouseEnter={onPieEnter}
                >
                  {normalizedRadiationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend layout="vertical" verticalAlign="middle" align="right" />
              </PieChart>
            </ResponsiveContainer>
          </TabsContent>
        </div>
      </Tabs>
      
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium mb-1">How to read this chart:</h4>
        <p className="text-sm text-gray-600">
          These pie charts display the relative weights of different factors affecting each risk category based on Principal Component Analysis (PCA).
          Hover over a segment to see detailed information about each factor's influence.
        </p>
      </div>
    </div>
  );
};

export default PCACharts;
