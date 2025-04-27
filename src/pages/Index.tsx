import { useState, useEffect, useRef } from "react";
import RiskMap from "../components/RiskMap";
import AreaStats from "../components/AreaStats";
import RiskCharts from "../components/RiskCharts";
import PCACharts from "../components/PCACharts";
import Header from "../components/Header";
import IndexInputs from "../components/IndexInputs";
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
  
  useEffect(() => {
    if (selectedArea.area > 0) {
      const timer = setTimeout(() => {
        setShowAnalysis(true);
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [selectedArea]);

  // const handleAnalyze = (ndwi: any, cvi: any, ndvi: any, lst: any, agbd: any, evi: any, treecover: any) => {
  //   if (selectedArea.area > 0) {
  //     setIsLoading(true);
  //     setShowAnalysis(true);

  //     // Simulate API call with timeout
  //     setTimeout(() => {
  //       // Mock API response data
  //       const mockApiResponse: RiskAnalysisData = {
  //         fire_risk: [
  //           { predicted: false, quarter: 1, time: "2020 Q1", value: 0.29, year: 2020 },
  //           { predicted: false, quarter: 2, time: "2020 Q2", value: 0.35, year: 2020 },
  //           { predicted: false, quarter: 3, time: "2020 Q3", value: 0.52, year: 2020 },
  //           { predicted: false, quarter: 4, time: "2020 Q4", value: 0.51, year: 2020 },
  //           { predicted: false, quarter: 1, time: "2021 Q1", value: 0.26, year: 2021 },
  //           { predicted: false, quarter: 2, time: "2021 Q2", value: 0.45, year: 2021 },
  //           { predicted: false, quarter: 3, time: "2021 Q3", value: 0.62, year: 2021 },
  //           { predicted: false, quarter: 4, time: "2021 Q4", value: 0.57, year: 2021 },
  //           { predicted: false, quarter: 1, time: "2022 Q1", value: 0.27, year: 2022 },
  //           { predicted: false, quarter: 2, time: "2022 Q2", value: 0.37, year: 2022 },
  //           { predicted: false, quarter: 3, time: "2022 Q3", value: 0.61, year: 2022 },
  //           { predicted: false, quarter: 4, time: "2022 Q4", value: 0.5, year: 2022 },
  //           { predicted: false, quarter: 1, time: "2023 Q1", value: 0.23, year: 2023 },
  //           { predicted: false, quarter: 2, time: "2023 Q2", value: 0.39, year: 2023 },
  //           { predicted: false, quarter: 3, time: "2023 Q3", value: 0.62, year: 2023 },
  //           { predicted: false, quarter: 4, time: "2023 Q4", value: 0.56, year: 2023 },
  //           { predicted: false, quarter: 1, time: "2024 Q1", value: 0.27, year: 2024 },
  //           { predicted: false, quarter: 2, time: "2024 Q2", value: 0.3, year: 2024 },
  //           { predicted: false, quarter: 3, time: "2024 Q3", value: 0.53, year: 2024 },
  //           { predicted: false, quarter: 4, time: "2024 Q4", value: 0.55, year: 2024 },
  //           { predicted: true, quarter: 1, time: "2025 Q1", value: 0.47, year: 2025 },
  //           { predicted: true, quarter: 2, time: "2025 Q2", value: 0.48, year: 2025 }
  //         ],
  //         radiation_risk: [
  //           { predicted: false, quarter: 1, time: "2020 Q1", value: 0.35, year: 2020 },
  //           { predicted: false, quarter: 2, time: "2020 Q2", value: 0.36, year: 2020 },
  //           { predicted: false, quarter: 3, time: "2020 Q3", value: 0.53, year: 2020 },
  //           { predicted: false, quarter: 4, time: "2020 Q4", value: 0.53, year: 2020 },
  //           { predicted: false, quarter: 1, time: "2021 Q1", value: 0.27, year: 2021 },
  //           { predicted: false, quarter: 2, time: "2021 Q2", value: 0.43, year: 2021 },
  //           { predicted: false, quarter: 3, time: "2021 Q3", value: 0.63, year: 2021 },
  //           { predicted: false, quarter: 4, time: "2021 Q4", value: 0.59, year: 2021 },
  //           { predicted: false, quarter: 1, time: "2022 Q1", value: 0.3, year: 2022 },
  //           { predicted: false, quarter: 2, time: "2022 Q2", value: 0.37, year: 2022 },
  //           { predicted: false, quarter: 3, time: "2022 Q3", value: 0.63, year: 2022 },
  //           { predicted: false, quarter: 4, time: "2022 Q4", value: 0.54, year: 2022 },
  //           { predicted: false, quarter: 1, time: "2023 Q1", value: 0.26, year: 2023 },
  //           { predicted: false, quarter: 2, time: "2023 Q2", value: 0.37, year: 2023 },
  //           { predicted: false, quarter: 3, time: "2023 Q3", value: 0.58, year: 2023 },
  //           { predicted: false, quarter: 4, time: "2023 Q4", value: 0.57, year: 2023 },
  //           { predicted: false, quarter: 1, time: "2024 Q1", value: 0.3, year: 2024 },
  //           { predicted: false, quarter: 2, time: "2024 Q2", value: 0.3, year: 2024 },
  //           { predicted: false, quarter: 3, time: "2024 Q3", value: 0.53, year: 2024 },
  //           { predicted: false, quarter: 4, time: "2024 Q4", value: 0.55, year: 2024 },
  //           { predicted: true, quarter: 1, time: "2025 Q1", value: 0.47, year: 2025 },
  //           { predicted: true, quarter: 2, time: "2025 Q2", value: 0.47, year: 2025 }
  //         ],
  //         soil_risk: [
  //           { predicted: false, quarter: 1, time: "2020 Q1", value: 0.64, year: 2020 },
  //           { predicted: false, quarter: 2, time: "2020 Q2", value: 0.6, year: 2020 },
  //           { predicted: false, quarter: 3, time: "2020 Q3", value: 0.48, year: 2020 },
  //           { predicted: false, quarter: 4, time: "2020 Q4", value: 0.46, year: 2020 },
  //           { predicted: false, quarter: 1, time: "2021 Q1", value: 0.71, year: 2021 },
  //           { predicted: false, quarter: 2, time: "2021 Q2", value: 0.55, year: 2021 },
  //           { predicted: false, quarter: 3, time: "2021 Q3", value: 0.38, year: 2021 },
  //           { predicted: false, quarter: 4, time: "2021 Q4", value: 0.41, year: 2021 },
  //           { predicted: false, quarter: 1, time: "2022 Q1", value: 0.69, year: 2022 },
  //           { predicted: false, quarter: 2, time: "2022 Q2", value: 0.61, year: 2022 },
  //           { predicted: false, quarter: 3, time: "2022 Q3", value: 0.38, year: 2022 },
  //           { predicted: false, quarter: 4, time: "2022 Q4", value: 0.46, year: 2022 },
  //           { predicted: false, quarter: 1, time: "2023 Q1", value: 0.73, year: 2023 },
  //           { predicted: false, quarter: 2, time: "2023 Q2", value: 0.59, year: 2023 },
  //           { predicted: false, quarter: 3, time: "2023 Q3", value: 0.42, year: 2023 },
  //           { predicted: false, quarter: 4, time: "2023 Q4", value: 0.42, year: 2023 },
  //           { predicted: false, quarter: 1, time: "2024 Q1", value: 0.69, year: 2024 },
  //           { predicted: false, quarter: 2, time: "2024 Q2", value: 0.67, year: 2024 },
  //           { predicted: false, quarter: 3, time: "2024 Q3", value: 0.48, year: 2024 },
  //           { predicted: false, quarter: 4, time: "2024 Q4", value: 0.45, year: 2024 },
  //           { predicted: true, quarter: 1, time: "2025 Q1", value: 0.52, year: 2025 },
  //           { predicted: true, quarter: 2, time: "2025 Q2", value: 0.52, year: 2025 }
  //         ]
  //       };

  //       setRiskData(mockApiResponse);
  //       setIsLoading(false);
        
  //       // Scroll to analysis section
  //       if (analysisRef.current) {
  //         analysisRef.current.scrollIntoView({ behavior: 'smooth' });
  //       }
  //     }, 5000);
  //   }
  // };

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
                isodate: "2025-04-01", // You can use a dynamic date if needed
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
  
        const apiData = await response.json();
        console.log(apiData);

        const responseData = await fetch("https://sldfxmm2-5000.inc1.devtunnels.ms/data", {method:"GET"})
        const responseJson = await responseData.json();

        // TODO: Adapt this to your actual API response structure
        const mockApiResponse: RiskAnalysisData = {
          fire_risk: [
            { predicted: false, quarter: 1, time: "2020 Q1", value: 0.29, year: 2020 },
            { predicted: false, quarter: 2, time: "2020 Q2", value: 0.35, year: 2020 },
            { predicted: false, quarter: 3, time: "2020 Q3", value: 0.52, year: 2020 },
            { predicted: false, quarter: 4, time: "2020 Q4", value: 0.51, year: 2020 },
            { predicted: false, quarter: 1, time: "2021 Q1", value: 0.26, year: 2021 },
            { predicted: false, quarter: 2, time: "2021 Q2", value: 0.45, year: 2021 },
            { predicted: false, quarter: 3, time: "2021 Q3", value: 0.62, year: 2021 },
            { predicted: false, quarter: 4, time: "2021 Q4", value: 0.57, year: 2021 },
            { predicted: false, quarter: 1, time: "2022 Q1", value: 0.27, year: 2022 },
            { predicted: false, quarter: 2, time: "2022 Q2", value: 0.37, year: 2022 },
            { predicted: false, quarter: 3, time: "2022 Q3", value: 0.61, year: 2022 },
            { predicted: false, quarter: 4, time: "2022 Q4", value: 0.5, year: 2022 },
            { predicted: false, quarter: 1, time: "2023 Q1", value: 0.23, year: 2023 },
            { predicted: false, quarter: 2, time: "2023 Q2", value: 0.39, year: 2023 },
            { predicted: false, quarter: 3, time: "2023 Q3", value: 0.62, year: 2023 },
            { predicted: false, quarter: 4, time: "2023 Q4", value: 0.56, year: 2023 },
            { predicted: false, quarter: 1, time: "2024 Q1", value: 0.27, year: 2024 },
            { predicted: false, quarter: 2, time: "2024 Q2", value: 0.3, year: 2024 },
            { predicted: false, quarter: 3, time: "2024 Q3", value: 0.53, year: 2024 },
            { predicted: false, quarter: 4, time: "2024 Q4", value: 0.55, year: 2024 },
            { predicted: true, quarter: 1, time: "2025 Q1", value: 0.47, year: 2025 },
            { predicted: true, quarter: 2, time: "2025 Q2", value: 0.48, year: 2025 }
          ],
          radiation_risk: [
            { predicted: false, quarter: 1, time: "2020 Q1", value: 0.35, year: 2020 },
            { predicted: false, quarter: 2, time: "2020 Q2", value: 0.36, year: 2020 },
            { predicted: false, quarter: 3, time: "2020 Q3", value: 0.53, year: 2020 },
            { predicted: false, quarter: 4, time: "2020 Q4", value: 0.53, year: 2020 },
            { predicted: false, quarter: 1, time: "2021 Q1", value: 0.27, year: 2021 },
            { predicted: false, quarter: 2, time: "2021 Q2", value: 0.43, year: 2021 },
            { predicted: false, quarter: 3, time: "2021 Q3", value: 0.63, year: 2021 },
            { predicted: false, quarter: 4, time: "2021 Q4", value: 0.59, year: 2021 },
            { predicted: false, quarter: 1, time: "2022 Q1", value: 0.3, year: 2022 },
            { predicted: false, quarter: 2, time: "2022 Q2", value: 0.37, year: 2022 },
            { predicted: false, quarter: 3, time: "2022 Q3", value: 0.63, year: 2022 },
            { predicted: false, quarter: 4, time: "2022 Q4", value: 0.54, year: 2022 },
            { predicted: false, quarter: 1, time: "2023 Q1", value: 0.26, year: 2023 },
            { predicted: false, quarter: 2, time: "2023 Q2", value: 0.37, year: 2023 },
            { predicted: false, quarter: 3, time: "2023 Q3", value: 0.58, year: 2023 },
            { predicted: false, quarter: 4, time: "2023 Q4", value: 0.57, year: 2023 },
            { predicted: false, quarter: 1, time: "2024 Q1", value: 0.3, year: 2024 },
            { predicted: false, quarter: 2, time: "2024 Q2", value: 0.3, year: 2024 },
            { predicted: false, quarter: 3, time: "2024 Q3", value: 0.53, year: 2024 },
            { predicted: false, quarter: 4, time: "2024 Q4", value: 0.55, year: 2024 },
            { predicted: true, quarter: 1, time: "2025 Q1", value: 0.47, year: 2025 },
            { predicted: true, quarter: 2, time: "2025 Q2", value: 0.47, year: 2025 }
          ],
          soil_risk: [
            { predicted: false, quarter: 1, time: "2020 Q1", value: 0.64, year: 2020 },
            { predicted: false, quarter: 2, time: "2020 Q2", value: 0.6, year: 2020 },
            { predicted: false, quarter: 3, time: "2020 Q3", value: 0.48, year: 2020 },
            { predicted: false, quarter: 4, time: "2020 Q4", value: 0.46, year: 2020 },
            { predicted: false, quarter: 1, time: "2021 Q1", value: 0.71, year: 2021 },
            { predicted: false, quarter: 2, time: "2021 Q2", value: 0.55, year: 2021 },
            { predicted: false, quarter: 3, time: "2021 Q3", value: 0.38, year: 2021 },
            { predicted: false, quarter: 4, time: "2021 Q4", value: 0.41, year: 2021 },
            { predicted: false, quarter: 1, time: "2022 Q1", value: 0.69, year: 2022 },
            { predicted: false, quarter: 2, time: "2022 Q2", value: 0.61, year: 2022 },
            { predicted: false, quarter: 3, time: "2022 Q3", value: 0.38, year: 2022 },
            { predicted: false, quarter: 4, time: "2022 Q4", value: 0.46, year: 2022 },
            { predicted: false, quarter: 1, time: "2023 Q1", value: 0.73, year: 2023 },
            { predicted: false, quarter: 2, time: "2023 Q2", value: 0.59, year: 2023 },
            { predicted: false, quarter: 3, time: "2023 Q3", value: 0.42, year: 2023 },
            { predicted: false, quarter: 4, time: "2023 Q4", value: 0.42, year: 2023 },
            { predicted: false, quarter: 1, time: "2024 Q1", value: 0.69, year: 2024 },
            { predicted: false, quarter: 2, time: "2024 Q2", value: 0.67, year: 2024 },
            { predicted: false, quarter: 3, time: "2024 Q3", value: 0.48, year: 2024 },
            { predicted: false, quarter: 4, time: "2024 Q4", value: 0.45, year: 2024 },
            { predicted: true, quarter: 1, time: "2025 Q1", value: 0.52, year: 2025 },
            { predicted: true, quarter: 2, time: "2025 Q2", value: 0.52, year: 2025 }
          ]
        };
        setRiskData(responseJson);
      } catch (error) {
        console.error("Error fetching risk data:", error);
        setRiskData(null);
      } finally {
        setIsLoading(false);
        if (analysisRef.current) {
          analysisRef.current.scrollIntoView({ behavior: "smooth" });
        }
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
