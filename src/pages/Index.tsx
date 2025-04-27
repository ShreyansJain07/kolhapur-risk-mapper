import { useState, useEffect, useRef } from "react";
import RiskMap from "../components/RiskMap";
import AreaStats from "../components/AreaStats";
import RiskCharts from "../components/RiskCharts";
import PCACharts from "../components/PCACharts";
import Header from "../components/Header";
import IndexInputs from "../components/IndexInputs";
import CurrentRiskDisplay from "../components/CurrentRiskDisplay";
import { RiskAnalysisData } from "../types/riskData";
import 'leaflet/dist/leaflet.css';

const Index = () => {
  const [selectedArea, setSelectedArea] = useState({
    bounds: null,
    area: 0,
    powerlineLength: 0,
  });
  
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [riskData, setRiskData] = useState<RiskAnalysisData | null>(null);
  const analysisRef = useRef<HTMLDivElement>(null);
  const [apiData, setApiData] = useState<any>(null);
  
  useEffect(() => {
    if (selectedArea.area > 0) {
      const timer = setTimeout(() => {
        setShowAnalysis(true);
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [selectedArea]);

  const handleAnalyze = async (
    ndwi: number,
    cvi: number,
    ndvi: number,
    lst: number,
    agbd: number,
    evi: number,
    treecover: number
  ) => {
    if (selectedArea.area > 0) {
      setIsLoading(true);
      setShowAnalysis(true);
  
      try {
        const response = await fetch("https://sldfxmm2-5000.inc1.devtunnels.ms/predict", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            data: [
              {
                isodate: "2025-04-01",
                NDWI: ndwi,
                CVI: cvi,
                NDVI: ndvi,
                LST: lst,
                agb: agbd,
                EVI: evi,
                Percent_Tree_Cover: treecover,
              },
            ],
          }),
        });
  
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
  
        const predictData = await response.json();
        setApiData(predictData);

        setTimeout(async () => {
          const responseData = await fetch("https://sldfxmm2-5000.inc1.devtunnels.ms/data", {
            method: "GET"
          });
          const responseJson = await responseData.json();
          setRiskData(responseJson);
          setIsLoading(false);
          if (analysisRef.current) {
            analysisRef.current.scrollIntoView({ behavior: "smooth" });
          }
        }, 5000);
      } catch (error) {
        console.error("Error fetching risk data:", error);
        setRiskData(null);
        setIsLoading(false);
      }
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
          <IndexInputs onAnalyze={handleAnalyze} isLoading={isLoading} />
        )}
        
        {showAnalysis && (
          <div ref={analysisRef}>
            {apiData && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <CurrentRiskDisplay 
                  fireRisk={apiData.fire_risk}
                  radiationRisk={apiData.radiation_risk}
                  soilRisk={apiData.soil_risk}
                />
              </div>
            )}
            
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
              <h2 className="text-2xl font-semibold mb-6 text-gray-800">Risk Analysis (2020-2025)</h2>
              <RiskCharts data={riskData} isLoading={isLoading} />
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-semibold mb-6 text-gray-800">Risk Factors Analysis (PCA)</h2>
              <PCACharts />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
