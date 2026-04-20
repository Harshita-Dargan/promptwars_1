import React from 'react';
import { useVenueStore, PredictiveAlert } from '@/store/useVenueStore';

export const PredictiveAlerts: React.FC = () => {
  const activeAlerts = useVenueStore((state) => state.activeAlerts);
  const removeAlert = useVenueStore((state) => state.removeAlert);

  if (activeAlerts.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-slate-500 font-mono text-sm bg-slate-900/40 rounded-xl border border-slate-800">
        Monitor: No Active Anomalies
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-y-auto space-y-4 font-sans p-2">
      {activeAlerts.map((alert: PredictiveAlert) => (
        <div 
          key={alert.id}
          className={`relative overflow-hidden rounded-lg border backdrop-blur p-4 shadow-xl transition-all ${
            alert.severity === 'critical' ? 'bg-red-950/40 border-red-500/50' :
            alert.severity === 'high' ? 'bg-orange-950/40 border-orange-500/50' :
            'bg-yellow-950/40 border-yellow-500/50'
          }`}
        >
          {/* Header */}
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-bold text-slate-100 flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full animate-pulse ${
                alert.severity === 'critical' ? 'bg-red-500' : 'bg-yellow-500'
              }`}></span>
              {alert.type === 'incident' ? 'Active Incident' : 'Bottleneck Warning'}
            </h3>
            <button 
              onClick={() => removeAlert(alert.id)}
              className="text-slate-400 hover:text-white transition"
            >
              Dismiss
            </button>
          </div>
          
          <p className="text-sm text-slate-300 mb-4">{alert.message}</p>

          {/* Glass-Box Explainability: Routing Math Breakdown */}
          {alert.cost_breakdown && (
            <div className="bg-black/40 rounded border border-white/5 p-3 font-mono text-xs text-slate-400 space-y-2">
              <div className="font-bold text-slate-200 mb-1 border-b border-slate-700 pb-1">AI Routing Explanation</div>
              <div className="flex justify-between">
                <span>Base Distance Cost:</span>
                <span>{alert.cost_breakdown.distance_cost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Live Density Penalty:</span>
                <span className="text-yellow-400">+{alert.cost_breakdown.current_density_penalty.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center font-bold">
                <span>Predicted Density Penalty:</span>
                <span className="text-red-400">+{alert.cost_breakdown.predicted_density_penalty.toFixed(2)}</span>
              </div>
              <div className="pt-2 mt-2 border-t border-slate-700 flex justify-between text-slate-200">
                <span>Total Computed Averse Weight:</span>
                <span>
                  {(
                    alert.cost_breakdown.distance_cost + 
                    alert.cost_breakdown.current_density_penalty + 
                    alert.cost_breakdown.predicted_density_penalty
                  ).toFixed(2)}
                </span>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
