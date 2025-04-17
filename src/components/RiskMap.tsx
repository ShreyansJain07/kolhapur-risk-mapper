
import { useRef, useEffect, useState } from 'react';
import { MapContainer, TileLayer, Rectangle, FeatureGroup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';

// Since react-leaflet-draw doesn't have proper TypeScript support, we're using this import approach
// @ts-ignore
import { EditControl } from "react-leaflet-draw";

// Fix Leaflet icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// Center coordinates for Kolhapur, Maharashtra
const KOLHAPUR_CENTER: [number, number] = [16.7050, 74.2433];
const DEFAULT_ZOOM = 11;

interface RiskMapProps {
  onAreaSelect: (data: {
    bounds: L.LatLngBounds | null;
    area: number;
    powerlineLength: number;
  }) => void;
}

const RiskMap = ({ onAreaSelect }: RiskMapProps) => {
  const featureGroupRef = useRef<L.FeatureGroup>(null);
  const [selectedBounds, setSelectedBounds] = useState<L.LatLngBounds | null>(null);
  
  // Calculate a random length of powerlines based on the selected area
  const calculatePowerlineLength = (bounds: L.LatLngBounds | null): number => {
    if (!bounds) return 0;
    
    // Calculate the diagonal distance of the rectangle in km
    const sw = bounds.getSouthWest();
    const ne = bounds.getNorthEast();
    
    const latDiff = Math.abs(ne.lat - sw.lat);
    const lngDiff = Math.abs(ne.lng - sw.lng);
    
    // Approximate the distance in km (this is a simplification)
    const diagonalKm = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff) * 111;
    
    // Return a value that's based on the diagonal but with some randomness
    return parseFloat((diagonalKm * (0.5 + Math.random() * 0.5)).toFixed(2));
  };

  // Calculate area in square km
  const calculateArea = (bounds: L.LatLngBounds | null): number => {
    if (!bounds) return 0;
    
    const sw = bounds.getSouthWest();
    const ne = bounds.getNorthEast();
    
    const latDiff = Math.abs(ne.lat - sw.lat);
    const lngDiff = Math.abs(ne.lng - sw.lng);
    
    // Approximate the area in sq km (this is a simplification)
    const areaKm2 = latDiff * lngDiff * 111 * 111;
    
    return parseFloat(areaKm2.toFixed(2));
  };
  
  const handleCreated = (e: any) => {
    const layer = e.layer;
    if (layer instanceof L.Rectangle) {
      const bounds = layer.getBounds();
      setSelectedBounds(bounds);
      
      const area = calculateArea(bounds);
      const powerlineLength = calculatePowerlineLength(bounds);
      
      onAreaSelect({
        bounds,
        area,
        powerlineLength,
      });
    }
  };

  return (
    <div className="h-[500px] w-full">
      <div className="p-2 bg-blue-50 rounded-t-lg border-b border-blue-200">
        <p className="text-sm text-blue-700 font-medium">Select Mode: Click the rectangle tool and draw on the map to select an area</p>
      </div>
      <MapContainer
        center={KOLHAPUR_CENTER}
        zoom={DEFAULT_ZOOM}
        style={{ height: 'calc(100% - 40px)', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <FeatureGroup ref={featureGroupRef}>
          <EditControl
            position="topright"
            onCreated={handleCreated}
            draw={{
              rectangle: true,
              circle: false,
              circlemarker: false,
              marker: false,
              polyline: false,
              polygon: false,
            }}
          />
        </FeatureGroup>
      </MapContainer>
    </div>
  );
};

export default RiskMap;
