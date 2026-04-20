import React, { useMemo } from 'react';
import Map, { Source, Layer, LayerProps } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useVenueStore } from '@/store/useVenueStore';

interface VenueMapProps {
  // In a real app, we'd fetch the static GeoJSON from the FastAPI backend on mount
  basePathsGeoJSON: GeoJSON.FeatureCollection<GeoJSON.LineString>;
}

export const VenueMap: React.FC<VenueMapProps> = ({ basePathsGeoJSON }) => {
  const edgeDensities = useVenueStore((state) => state.edgeDensities);

  // Dynamically map properties to colors/widths without triggering full React re-renders on the base map
  const activeGeoJSON = useMemo(() => {
    const features = basePathsGeoJSON.features.map((feature) => {
      const edgeId = feature.properties?.id;
      // Get live density score (normalized or raw penalty)
      const density = edgeDensities[edgeId] || 0;
      
      // Calculate color: 0 = Green, >20 = Yellow, >50 = Red
      let color = '#22c55e'; // Green
      if (density > 50) color = '#ef4444'; // Red
      else if (density > 20) color = '#eab308'; // Yellow

      return {
        ...feature,
        properties: {
          ...feature.properties,
          lineColor: color,
          lineWidth: density > 20 ? 6 : 4,
        },
      };
    });

    return { ...basePathsGeoJSON, features } as GeoJSON.FeatureCollection;
  }, [basePathsGeoJSON, edgeDensities]);

  const pathLayer: LayerProps = {
    id: 'venue-paths',
    type: 'line',
    paint: {
      'line-color': ['get', 'lineColor'],
      'line-width': ['get', 'lineWidth'],
      'line-opacity': 0.8,
    },
  };

  return (
    <div className="w-full h-full relative overflow-hidden rounded-xl border border-slate-700 shadow-2xl">
      <Map
        mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
        initialViewState={{
          longitude: -122.4194, // Venue Center Long
          latitude: 37.7749,    // Venue Center Lat
          zoom: 16,
          pitch: 45
        }}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        antialias={true}
      >
        <Source id="live-paths" type="geojson" data={activeGeoJSON}>
          <Layer {...pathLayer} />
        </Source>
      </Map>
      
      {/* HUD Overlay */}
      <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur border border-slate-700 px-4 py-2 rounded-lg text-slate-100 font-mono text-sm shadow-black/50 shadow-lg pointer-events-none">
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-green-500"></span> Optimal Flow</div>
        <div className="flex items-center gap-2 mt-1"><span className="w-3 h-3 rounded-full bg-yellow-500"></span> Congesting</div>
        <div className="flex items-center gap-2 mt-1"><span className="w-3 h-3 rounded-full bg-red-500"></span> Critical Bottleneck</div>
      </div>
    </div>
  );
};
