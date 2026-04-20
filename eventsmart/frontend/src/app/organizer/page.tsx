'use client';

import { VenueMap } from '@/components/VenueMap';
import { PredictiveAlerts } from '@/components/PredictiveAlerts';
import { FlowControlPanel } from '@/components/FlowControlPanel';

export default function OrganizerDashboard() {
  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-200 overflow-hidden">
      {/* Map Content - 70% width */}
      <div className="flex-1 relative">
        <VenueMap />
      </div>

      {/* Sidebar - 30% width */}
      <div className="w-1/3 flex flex-col bg-slate-900 border-l border-slate-800 shadow-2xl z-10">
        <div className="p-6 border-b border-slate-800 bg-slate-950">
          <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            EventSmart Organizer
          </h1>
          <p className="text-xs text-slate-500 mt-1">Live Crowd Topography</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <PredictiveAlerts />
          <FlowControlPanel />
        </div>
      </div>
    </div>
  );
}
