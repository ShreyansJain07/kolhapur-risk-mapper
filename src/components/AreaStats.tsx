
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { MapPin, Ruler, Shield, Zap } from "lucide-react";
import { useState } from "react";

interface AreaStatsProps {
  selectedArea: {
    bounds: any;
    area: number;
    powerlineLength: number;
  };
}

const AreaStats = ({ selectedArea }: AreaStatsProps) => {
  const { area, powerlineLength } = selectedArea;
  const [showDetails, setShowDetails] = useState(false);
  
  // Sample power line details (in a real app, you'd get this from the API)
  const powerlineDetails = [
    { voltage: "110kV", operator: "Maharashtra State Electricity", length: +(powerlineLength * 0.4).toFixed(1) },
    { voltage: "220kV", operator: "Power Grid Corporation", length: +(powerlineLength * 0.6).toFixed(1) }
  ];
  
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Selected Area Details</h2>
      
      {area > 0 ? (
        <div className="space-y-4">
          <div className="flex items-center">
            <MapPin className="h-5 w-5 text-blue-500 mr-2" />
            <div>
              <p className="text-sm text-gray-500">Selected Area</p>
              <p className="font-medium">{area.toFixed(2)} km²</p>
            </div>
          </div>
          
          <div className="flex items-center">
            <Ruler className="h-5 w-5 text-green-500 mr-2" />
            <div>
              <p className="text-sm text-gray-500">Powerline Length</p>
              <p className="font-medium">{powerlineLength.toFixed(2)} km</p>
            </div>
          </div>
          
          <div className="flex items-center">
            <Shield className="h-5 w-5 text-amber-500 mr-2" />
            <div>
              <p className="text-sm text-gray-500">Buffer Zone</p>
              <p className="font-medium">50 meters</p>
            </div>
          </div>
          
          <div className="mt-2">
            <button 
              onClick={() => setShowDetails(!showDetails)}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              {showDetails ? "Hide Details" : "Show Powerline Details"}
            </button>
            
            {showDetails && (
              <div className="mt-3 space-y-2 bg-gray-50 p-3 rounded-md">
                <h3 className="text-sm font-medium flex items-center">
                  <Zap className="h-4 w-4 text-amber-500 mr-1" /> 
                  Powerline Types
                </h3>
                
                {powerlineDetails.map((line, index) => (
                  <div key={index} className="text-xs bg-white p-2 rounded border border-gray-200">
                    <div className="flex justify-between">
                      <span className="font-medium">{line.voltage}</span>
                      <span>{line.length} km</span>
                    </div>
                    <div className="text-gray-500 mt-1">{line.operator}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="mt-2">
            <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200">Region: Kolhapur</Badge>
          </div>
          
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-sm text-yellow-700">
              Viewing power lines in the selected area. Scroll down to see risk analysis.
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center p-6">
          <p className="text-gray-500">Loading area data...</p>
          <p className="text-sm text-gray-400 mt-2">
            Please wait while we fetch the power line information
          </p>
        </div>
      )}
    </div>
  );
};

export default AreaStats;
