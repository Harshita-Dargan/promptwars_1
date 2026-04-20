import React from 'react';
import { useVenueStore } from '@/store/useVenueStore';

interface POI {
    id: string;
    name: string;
    icon: string;
}

const POPULAR_POIS: POI[] = [
    { id: 'restroom-a', name: 'Zone A Restrooms', icon: '🚻' },
    { id: 'food-central', name: 'Central Food Court', icon: '🍔' },
    { id: 'gate-3', name: 'Exit Gate 3', icon: '🚪' }
];

export const LiveQueues: React.FC = () => {
  const nodeDensities = useVenueStore((state) => state.nodeDensities);

  return (
    <div className="absolute top-4 left-0 right-0 z-10 overflow-x-auto pb-4 px-4 flex gap-3 snap-x hide-scrollbar">
      {POPULAR_POIS.map(poi => {
          const liveState = nodeDensities[poi.id];
          const occupancy = liveState?.occupancy || 0;
          const isClosed = liveState?.status === 'closed';
          
          let waitTime = '0 min';
          let textColor = 'text-green-400';
          
          if (isClosed) {
              waitTime = 'CLOSED';
              textColor = 'text-slate-500';
          } else if (occupancy > 150) {
              waitTime = '20+ min';
              textColor = 'text-red-400';
          } else if (occupancy > 50) {
              waitTime = '5-10 min';
              textColor = 'text-yellow-400';
          }

          return (
              <div 
                  key={poi.id}
                  className="snap-start shrink-0 bg-slate-900/80 backdrop-blur border border-slate-700 shadow-xl rounded-2xl flex items-center p-3 w-48"
              >
                  <div className="text-2xl mr-3">{poi.icon}</div>
                  <div className="truncate">
                      <div className="text-slate-300 text-xs font-bold truncate">{poi.name}</div>
                      <div className={`text-lg font-black tracking-tight ${textColor}`}>
                          {waitTime}
                      </div>
                  </div>
              </div>
          );
      })}
    </div>
  );
};
