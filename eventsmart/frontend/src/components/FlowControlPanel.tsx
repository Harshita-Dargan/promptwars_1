import React, { useState } from 'react';

export const FlowControlPanel: React.FC = () => {
  const [edgeId, setEdgeId] = useState('');
  const [status, setStatus] = useState('');

  const handleOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!edgeId) return;

    setStatus('Processing override...');
    try {
        // Send override to FastAPI backend
        // e.g. await fetch(`/api/v1/edges/${edgeId}/override`, { method: 'POST', body: JSON.stringify({ is_open: false, capacity: 0 }) })
        
        // Simulating network delay
        setTimeout(() => {
            setStatus(`Path ${edgeId} successfully closed. Rerouting active users.`);
            setEdgeId('');
        }, 1000);
    } catch {
        setStatus('Failed to execute command.');
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 shadow-2xl space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-wide text-slate-100 flex items-center gap-2">
          <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
          Command & Control
        </h2>
        <p className="text-sm text-slate-400 mt-1">Force traffic diversions and assign field staff.</p>
      </div>

      <form onSubmit={handleOverride} className="space-y-4 font-mono">
        <div>
          <label className="block text-xs uppercase tracking-wider text-slate-500 mb-2">Target Edge/Path ID</label>
          <input 
            type="text" 
            value={edgeId}
            onChange={(e) => setEdgeId(e.target.value)}
            placeholder="e.g. edge-gate3-to-food1"
            className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-200 outline-none focus:border-blue-500 transition focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
            <button 
                type="submit"
                className="bg-red-600/20 hover:bg-red-600/40 text-red-400 border border-red-600/50 py-2 rounded font-bold tracking-wide transition shadow-lg shadow-red-900/20"
            >
                FORCE CLOSE PATH
            </button>
            <button 
                type="button"
                className="bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 border border-blue-600/50 py-2 rounded font-bold tracking-wide transition shadow-lg shadow-blue-900/20"
            >
                DISPATCH STAFF
            </button>
        </div>
      </form>

      {status && (
          <div className="p-3 bg-slate-950 border border-slate-800 text-slate-300 text-xs mt-4 rounded border-l-2 border-l-blue-500">
              > {status}
          </div>
      )}
    </div>
  );
};
