
import { useRef, useEffect, useState } from 'react';
import { MapContainer, TileLayer, Rectangle, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Search } from "lucide-react";
import { PowerLine, fetchOverpassData, searchCity, DEFAULT_KOLHAPUR_BOUNDS } from '../utils/overpassApi';
import { toast } from "@/components/ui/use-toast";

// Fix Leaflet icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

interface RiskMapProps {
  onAreaSelect: (data: {
    bounds: L.LatLngBounds | null;
    area: number;
    powerlineLength: number;
  }) => void;
}

// Component to update the map view when bounds change
const MapUpdater = ({ bounds }: { bounds: L.LatLngBounds | null }) => {
  const map = useMap();
  
  useEffect(() => {
    if (bounds) {
      map.fitBounds(bounds);
    }
  }, [bounds, map]);
  
  return null;
};

const RiskMap = ({ onAreaSelect }: RiskMapProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedBounds, setSelectedBounds] = useState<L.LatLngBounds | null>(null);
  const [mapBounds, setMapBounds] = useState({
    minLat: DEFAULT_KOLHAPUR_BOUNDS.minLat,
    minLon: DEFAULT_KOLHAPUR_BOUNDS.minLon,
    maxLat: DEFAULT_KOLHAPUR_BOUNDS.maxLat, 
    maxLon: DEFAULT_KOLHAPUR_BOUNDS.maxLon
  });
  const [powerlines, setPowerlines] = useState<PowerLine[]>([]);
  const [cityName, setCityName] = useState('Kolhapur');

  // Load initial data for Kolhapur
  useEffect(() => {
    loadCityData(
      DEFAULT_KOLHAPUR_BOUNDS.minLat,
      DEFAULT_KOLHAPUR_BOUNDS.minLon,
      DEFAULT_KOLHAPUR_BOUNDS.maxLat,
      DEFAULT_KOLHAPUR_BOUNDS.maxLon
    );
  }, []);

  const loadCityData = async (minLat: number, minLon: number, maxLat: number, maxLon: number) => {
    setIsLoading(true);
    try {
      const data = await fetchOverpassData(minLat, minLon, maxLat, maxLon);
      setPowerlines(data.powerlines);
      setSelectedBounds(data.bounds);
      
      // Update the area stats in the parent component
      onAreaSelect({
        bounds: data.bounds,
        area: data.area,
        powerlineLength: data.powerlineLength
      });

      toast({
        title: "Data loaded successfully",
        description: `Found ${data.powerlines.length} power lines in the selected area.`,
        duration: 3000
      });
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Error loading data",
        description: "Failed to load power line data. Please try again.",
        variant: "destructive",
        duration: 3000
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setIsLoading(true);
    try {
      const result = await searchCity(searchQuery);
      setCityName(searchQuery);
      setMapBounds(result.bounds);
      
      // Load data for the searched city
      await loadCityData(
        result.bounds.minLat,
        result.bounds.minLon,
        result.bounds.maxLat,
        result.bounds.maxLon
      );
      
      toast({
        title: "City found",
        description: `Showing power lines in ${result.displayName}`,
        duration: 3000
      });
    } catch (error) {
      toast({
        title: "City not found",
        description: "Could not find the specified city. Please try another search.",
        variant: "destructive",
        duration: 3000
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-[500px] w-full">
      <div className="p-3 bg-blue-50 rounded-t-lg border-b border-blue-200">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search for a city in India..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
              disabled={isLoading}
            />
          </div>
          <Button type="submit" disabled={isLoading || !searchQuery.trim()}>
            {isLoading ? "Searching..." : "Search"}
          </Button>
        </form>
        <p className="text-sm text-blue-700 font-medium mt-2">
          Showing power lines in {cityName} region
        </p>
      </div>
      <MapContainer
        center={[16.7050, 74.2433]}
        zoom={11}
        style={{ height: 'calc(100% - 80px)', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {selectedBounds && (
          <Rectangle
            bounds={selectedBounds}
            pathOptions={{ color: 'blue', weight: 2, fillOpacity: 0.1 }}
          />
        )}
        
        {/* Render power lines */}
        {powerlines.map(line => (
          <Polyline
            key={line.id}
            positions={line.nodes.map(([lon, lat]) => [lat, lon])}
            pathOptions={{
              color: 'red',
              weight: 3,
              opacity: 0.7
            }}
          >
          </Polyline>
        ))}
        
        <MapUpdater bounds={selectedBounds} />
      </MapContainer>
    </div>
  );
};

export default RiskMap;
