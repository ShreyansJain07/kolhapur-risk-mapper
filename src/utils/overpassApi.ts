
import { LatLngBounds } from "leaflet";

// Default Kolhapur coordinates
export const DEFAULT_KOLHAPUR_BOUNDS = {
  minLat: 16.40,
  minLon: 73.70,
  maxLat: 16.80,
  maxLon: 74.50
};

// Interface for powerline data
export interface PowerLine {
  id: number;
  nodes: Array<[number, number]>; // [lon, lat]
  length: number;
  tags: {
    power?: string;
    voltage?: string;
    cables?: string;
    operator?: string;
    name?: string;
    start_date?: string;
    ref?: string;
    [key: string]: string | undefined;
  };
}

export interface AreaStats {
  bounds: LatLngBounds | null;
  area: number;
  powerlineLength: number;
  powerlines: PowerLine[];
}

// Function to fetch data from Overpass API
export const fetchOverpassData = async (minLat: number, minLon: number, maxLat: number, maxLon: number): Promise<AreaStats> => {
  try {
    // Create the Overpass query
    const query = `
      [out:json][timeout:60];
      (
        way["power"="line"](${minLat},${minLon},${maxLat},${maxLon});
        relation["power"="line"](${minLat},${minLon},${maxLat},${maxLon});
      );
      out body geom;
    `;

    // Make the API request
    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: `data=${encodeURIComponent(query)}`
    });

    if (!response.ok) {
      throw new Error(`Overpass API request failed: ${response.statusText}`);
    }

    const data = await response.json();
    
    // Extract power lines and calculate statistics
    const powerlines: PowerLine[] = [];
    let totalPowerlineLength = 0;

    // Process ways (power lines)
    data.elements.forEach((element: any) => {
      if (element.type === 'way' && element.tags && element.tags.power === 'line') {
        // Extract the coordinates from the nodes
        const nodes: Array<[number, number]> = element.geometry.map((node: any) => [node.lon, node.lat]);
        
        // Calculate the length of this power line (simplified calculation)
        const length = calculateLineLength(nodes);
        totalPowerlineLength += length;
        
        // Add to our collection
        powerlines.push({
          id: element.id,
          nodes,
          length,
          tags: element.tags
        });
      }
    });

    // Calculate the area of the bounding box (in km²)
    const area = calculateAreaFromBounds(minLat, minLon, maxLat, maxLon);

    // Create LatLngBounds object for Leaflet
    const bounds = new LatLngBounds(
      [minLat, minLon],
      [maxLat, maxLon]
    );

    return {
      bounds,
      area,
      powerlineLength: totalPowerlineLength,
      powerlines
    };
  } catch (error) {
    console.error("Error fetching data from Overpass API:", error);
    throw error;
  }
};

// Helper function to calculate line length in kilometers (simplified calculation)
const calculateLineLength = (nodes: Array<[number, number]>): number => {
  let length = 0;
  
  for (let i = 0; i < nodes.length - 1; i++) {
    const [lon1, lat1] = nodes[i];
    const [lon2, lat2] = nodes[i + 1];
    
    // Approximate calculation using the Haversine formula
    length += haversineDistance(lat1, lon1, lat2, lon2);
  }
  
  return length;
};

// Haversine formula to calculate distance between two lat/lon points in km
const haversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Convert degrees to radians
const toRad = (value: number): number => value * Math.PI / 180;

// Calculate area in square km from coordinate bounds
const calculateAreaFromBounds = (minLat: number, minLon: number, maxLat: number, maxLon: number): number => {
  // Approximate calculation
  const width = haversineDistance(minLat, minLon, minLat, maxLon);
  const height = haversineDistance(minLat, minLon, maxLat, minLon);
  return parseFloat((width * height).toFixed(2));
};

// Function to search for a city and return bounding box
export const searchCity = async (cityName: string): Promise<{
  bounds: {
    minLat: number;
    minLon: number;
    maxLat: number;
    maxLon: number;
  };
  displayName: string;
}> => {
  try {
    // Using Nominatim API to search for the city
    const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cityName)}&format=json&limit=1&addressdetails=1&countrycodes=in`);
    
    if (!response.ok) {
      throw new Error('City search failed');
    }
    
    const data = await response.json();
    
    if (!data || data.length === 0) {
      throw new Error('City not found');
    }
    
    const city = data[0];
    
    // Extract the bounding box
    let bounds = {
      minLat: parseFloat(city.boundingbox[0]),
      minLon: parseFloat(city.boundingbox[2]),
      maxLat: parseFloat(city.boundingbox[1]),
      maxLon: parseFloat(city.boundingbox[3])
    };
    
    // If the bounding box is too large, create a smaller one centered on the city
    const width = bounds.maxLon - bounds.minLon;
    const height = bounds.maxLat - bounds.minLat;
    
    // If area is too large (over ~50km²), create a reasonable bounds
    if (width * height > 0.5) {
      const lat = parseFloat(city.lat);
      const lon = parseFloat(city.lon);
      bounds = {
        minLat: lat - 0.2,
        minLon: lon - 0.4,
        maxLat: lat + 0.2,
        maxLon: lon + 0.4
      };
    }
    
    return {
      bounds,
      displayName: city.display_name
    };
  } catch (error) {
    console.error("Error searching for city:", error);
    throw error;
  }
};
