'use client';

import { MobileVenueMap } from '@/components/MobileVenueMap';
import { NavigationBottomSheet } from '@/components/NavigationBottomSheet';
import { LiveQueues } from '@/components/LiveQueues';
import { RewardWallet } from '@/components/RewardWallet';
import { ActiveNudgeModal } from '@/components/ActiveNudgeModal';

export default function AttendeeMobileApp() {
  return (
    <div className="relative h-screen w-full bg-black text-slate-200 overflow-hidden flex flex-col">
      {/* App Header */}
      <div className="absolute top-0 w-full z-10 bg-gradient-to-b from-black/80 to-transparent pt-4 pb-6 px-4 flex justify-between items-start pointer-events-none">
        <h1 className="text-xl font-black text-white pointer-events-auto shadow-sm">
          EventSmart
        </h1>
        <div className="pointer-events-auto">
          <RewardWallet />
        </div>
      </div>

      {/* Map spanning most of the height */}
      <div className="flex-1 relative">
        <MobileVenueMap />
      </div>

      {/* Persistent POI Queue Snapper OVER the map bottom */}
      <div className="absolute bottom-24 w-full z-10 pb-4">
        <LiveQueues />
      </div>

      {/* Expanding Bottom Sheet */}
      <NavigationBottomSheet />

      {/* Emergency Modal Layer Overlay */}
      {/* Passing empty route array for demo, in real life this hooks up to user's calculated path */}
      <ActiveNudgeModal userActiveRouteEdgeIds={['edge123', 'edge456']} />
    </div>
  );
}
