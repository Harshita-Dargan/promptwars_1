import React, { useMemo } from 'react';
import Map, { Source, Layer, LayerProps, Marker } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useVenueStore } from '@/store/useVenueStore';

interface MobileVenueMapProps {
  basePathsGeoJSON: GeoJSON.FeatureCollection<GeoJSON.LineString>;
  activeRouteEdgeIds: string[]; // From FastAPI Routing Engine
  userLocation: { latitude: number; longitude: number };
}

export const MobileVenueMap: React.FC<MobileVenueMapProps> = ({ 
  basePathsGeoJSON, 
  activeRouteEdgeIds,
  userLocation 
}) => {
  const edgeDensities = useVenueStore((state) => state.edgeDensities);

  const activeGeoJSON = useMemo(() => {
    const features = basePathsGeoJSON.features.map((feature) => {
      const edgeId = feature.properties?.id;
      const isActiveRoute = activeRouteEdgeIds.includes(edgeId);
      
      // In Mobile, we simplify:
      // If it's the user's route, emphasize it (Blue).
      // If it's extremely dense (Red), still show it so they know *why* they were routed around it.
      // Otherwise, gray it out to reduce noise.
      
      const density = edgeDensities[edgeId] || 0;
      let color = '#334155'; // Default inactive gray
      let width = 2;
      let opacity = 0.4;
      
      if (isActiveRoute) {
          color = '#3b82f6'; // Bright Blue Navigation Line
          width = 6;
          opacity = 1.0;
      } else if (density > 50) {
          color = '#ef4444'; // Red Hazard
          width = 4;
          opacity = 0.8;
      }

      return {
        ...feature,
        properties: { ...feature.properties, lineColor: color, lineWidth: width, lineOpacity: opacity },
      };
    });

    return { ...basePathsGeoJSON, features } as GeoJSON.FeatureCollection;
  }, [basePathsGeoJSON, edgeDensities, activeRouteEdgeIds]);

  const pathLayer: LayerProps = {
    id: 'mobile-venue-paths',
    type: 'line',
    paint: {
      'line-color': ['get', 'lineColor'],
      'line-width': ['get', 'lineWidth'],
      'line-opacity': ['get', 'lineOpacity'],
    },
  };

  return (
    <div className="w-full h-full relative bg-slate-950">
      <Map
        mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
        initialViewState={{
          longitude: userLocation.longitude,
          latitude: userLocation.latitude,
          zoom: 17,
          pitch: 60, // Angled for navigation perspective
        }}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        antialias={true}
      >
        <Source id="mobile-paths" type="geojson" data={activeGeoJSON}>
          <Layer {...pathLayer} />
        </Source>

        {/* User Location Marker */}
        <Marker longitude={userLocation.longitude} latitude={userLocation.latitude}>
          <div className="relative flex items-center justify-center">
             <div className="absolute w-8 h-8 bg-blue-500 rounded-full opacity-30 animate-ping"></div>
             <div className="w-4 h-4 bg-blue-500 border-2 border-white rounded-full shadow-lg z-10"></div>
          </div>
        </Marker>
      </Map>
      
      {/* Viewfinder Gradient overlay for Mobile */}
      <div className="absolute pointer-events-none inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/20"></div>
    </div>
  );
};
