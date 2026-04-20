import React, { useState } from 'react';

interface NavigationSheetProps {
    onSearch: (destination: string) => void;
    currentRouteCost: number | null;
}

export const NavigationBottomSheet: React.FC<NavigationSheetProps> = ({ onSearch, currentRouteCost }) => {
  const [destination, setDestination] = useState('');

  const handleGo = (e: React.FormEvent) => {
      e.preventDefault();
      onSearch(destination);
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-700 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.5)] p-5 z-20 transition-transform">
      <div className="w-12 h-1.5 bg-slate-700 rounded-full mx-auto mb-6"></div>
      
      <form onSubmit={handleGo} className="relative mb-4">
          <input 
              type="text"
              className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-2xl py-4 pl-5 pr-14 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-inner"
              placeholder="Where do you want to go?"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
          />
          <button 
              type="submit"
              className="absolute right-2 top-2 bottom-2 bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-xl aspect-square flex items-center justify-center transition"
          >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
          </button>
      </form>

      {/* Dynamic Routing Output */}
      {currentRouteCost && (
          <div className="relative flex bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 mt-4 items-center justify-between overflow-hidden shadow-lg shadow-black/30">
              {/* Gamification Badge */}
              <div className="absolute top-0 right-0 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-[10px] font-black px-3 py-1 rounded-bl-xl shadow-md">
                  +50 FLOW POINTS
              </div>
              
              <div className="pr-16">
                  <h4 className="text-slate-300 font-bold text-sm flex items-center gap-1">Optimal Route Found</h4>
                  <p className="text-slate-500 text-xs mt-1">Diverting around high-density path to help balance crowd flow.</p>
              </div>
              <div className="text-right shrink-0">
                  <div className="text-3xl font-black text-blue-400">
                      {/* Assuming cost is roughly correlated to seconds for this mockup */}
                      {~~(currentRouteCost / 60)} <span className="text-sm">min</span>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
