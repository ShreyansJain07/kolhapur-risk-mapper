
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { MapPin, Ruler, Shield } from "lucide-react";

interface AreaStatsProps {
  selectedArea: {
    bounds: any;
    area: number;
    powerlineLength: number;
  };
}

const AreaStats = ({ selectedArea }: AreaStatsProps) => {
  const { area, powerlineLength } = selectedArea;
  
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Selected Area Details</h2>
      
      {area > 0 ? (
        <div className="space-y-4">
          <div className="flex items-center">
            <MapPin className="h-5 w-5 text-blue-500 mr-2" />
            <div>
              <p className="text-sm text-gray-500">Selected Area</p>
              <p className="font-medium">{area} km²</p>
            </div>
          </div>
          
          <div className="flex items-center">
            <Ruler className="h-5 w-5 text-green-500 mr-2" />
            <div>
              <p className="text-sm text-gray-500">Powerline Length</p>
              <p className="font-medium">{powerlineLength} km</p>
            </div>
          </div>
          
          <div className="flex items-center">
            <Shield className="h-5 w-5 text-amber-500 mr-2" />
            <div>
              <p className="text-sm text-gray-500">Buffer Zone</p>
              <p className="font-medium">50 meters</p>
            </div>
          </div>
          
          <div className="mt-4">
            <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200">Region: Kolhapur</Badge>
          </div>
          
          <div className="mt-6 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-sm text-yellow-700">
              Select an area on the map to view detailed risk analysis and predictions.
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center p-6">
          <p className="text-gray-500">No area selected</p>
          <p className="text-sm text-gray-400 mt-2">
            Use the drawing tools on the map to select an area
          </p>
        </div>
      )}
    </div>
  );
};

export default AreaStats;
