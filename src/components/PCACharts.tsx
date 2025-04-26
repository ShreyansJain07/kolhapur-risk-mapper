
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { RiskPieChart } from './pca/RiskPieChart';
import { soilRiskData, fireRiskData, radiationRiskData } from '../utils/pcaData';

const PCACharts = () => {
  const [activeTab, setActiveTab] = useState("soil");
  const [activeIndex, setActiveIndex] = useState(0);
  
  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index);
  };
  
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
            <RiskPieChart 
              data={soilRiskData}
              title="Soil Erosion Risk Factors"
              activeIndex={activeIndex}
              onPieEnter={onPieEnter}
            />
          </TabsContent>
          
          <TabsContent value="fire" className="h-[400px]">
            <RiskPieChart 
              data={fireRiskData}
              title="Fire Risk Factors"
              activeIndex={activeIndex}
              onPieEnter={onPieEnter}
            />
          </TabsContent>
          
          <TabsContent value="radiation" className="h-[400px]">
            <RiskPieChart 
              data={radiationRiskData}
              title="Radiation Risk Factors"
              activeIndex={activeIndex}
              onPieEnter={onPieEnter}
            />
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
