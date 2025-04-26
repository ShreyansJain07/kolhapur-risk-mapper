
import { useState, useEffect } from "react";
import RiskMap from "../components/RiskMap";
import AreaStats from "../components/AreaStats";
import RiskCharts from "../components/RiskCharts";
import PCACharts from "../components/PCACharts";
import Header from "../components/Header";
import IndexInputs from "../components/IndexInputs";
import { useRiskData } from "../hooks/useRiskData";
import 'leaflet/dist/leaflet.css';

const Index = () => {
  const [selectedArea, setSelectedArea] = useState({
    bounds: null,
    area: 0,
    powerlineLength: 0,
  });
  
  const [showAnalysis, setShowAnalysis] = useState(false);
  const { isGenerated } = useRiskData();
  
  useEffect(() => {
    if (selectedArea.area > 0) {
      const timer = setTimeout(() => {
        setShowAnalysis(true);
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [selectedArea]);

  const handleAnalyze = () => {
    if (selectedArea.area > 0) {
      setShowAnalysis(true);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="container mx-auto px-4 py-6">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Powerline Risk Mapper</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-white rounded-lg shadow-md overflow-hidden">
            <RiskMap onAreaSelect={setSelectedArea} />
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-4">
            <AreaStats selectedArea={selectedArea} />
          </div>
        </div>
        
        {selectedArea.area > 0 && (
          <IndexInputs onAnalyze={handleAnalyze} />
        )}
        
        {showAnalysis && isGenerated && (
          <>
            <div className="bg-white rounded-lg shadow-md p-6 mb-8" id="risk-analysis">
              <h2 className="text-2xl font-semibold mb-6 text-gray-800">Risk Analysis (2020-2025)</h2>
              <RiskCharts />
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-semibold mb-6 text-gray-800">Risk Factors Analysis (PCA)</h2>
              <PCACharts />
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Index;
