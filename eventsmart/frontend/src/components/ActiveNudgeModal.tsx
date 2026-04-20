import React, { useEffect, useState } from 'react';
import { useVenueStore, PredictiveAlert } from '@/store/useVenueStore';

interface ActiveNudgeModalProps {
    userActiveRouteEdgeIds: string[]; // Edges the user is currently traversing
}

export const ActiveNudgeModal: React.FC<ActiveNudgeModalProps> = ({ userActiveRouteEdgeIds }) => {
    const activeAlerts = useVenueStore(state => state.activeAlerts);
    const removeAlert = useVenueStore(state => state.removeAlert);
    const awardPoints = useVenueStore(state => state.awardPoints);
    
    // We only display the HIGHEST priority alert that directly affects the user's current path
    const [relevantAlert, setRelevantAlert] = useState<PredictiveAlert | null>(null);
    const [accepted, setAccepted] = useState(false);

    useEffect(() => {
        const intersectingAlerts = activeAlerts.filter(a => 
            (!a.edge_id && !a.node_id) || 
            (a.edge_id && userActiveRouteEdgeIds.includes(a.edge_id))
        );

        if (intersectingAlerts.length > 0) {
            const sorted = intersectingAlerts.sort((a, b) => {
                const weight = { critical: 3, high: 2, medium: 1, low: 0 };
                return weight[b.severity as keyof typeof weight] - weight[a.severity as keyof typeof weight];
            });
            // Reset accepted state if a fundamentally new alert pops up
            if (relevantAlert?.id !== sorted[0].id) {
                 setAccepted(false);
            }
            setRelevantAlert(sorted[0]);
        } else {
            setRelevantAlert(null);
            setAccepted(false);
        }
    }, [activeAlerts, userActiveRouteEdgeIds]);

    const handleAccept = () => {
        setAccepted(true);
        awardPoints(100);
        // Provide enough time to view the reward bounce animation before removing
        setTimeout(() => { if (relevantAlert) removeAlert(relevantAlert.id); }, 2000);
    };

    if (!relevantAlert) return null;

    const isCritical = relevantAlert.severity === 'critical';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className={`w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-fade-in-up border ${
                isCritical ? 'bg-red-600 border-red-500 shadow-red-900/50' : 'bg-yellow-500 border-yellow-400 shadow-yellow-900/50'
            }`}>
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-white/20 mb-6 mx-auto">
                    {isCritical ? (
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                    ) : (
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
                    )}
                </div>
                
                <h2 className="text-center text-white font-black text-2xl tracking-tight mb-2 uppercase">
                    {isCritical ? 'Emergency Reroute' : 'Path Closing'}
                </h2>
                
                <p className={`text-center mb-8 ${isCritical ? 'text-red-100' : 'text-yellow-900 font-medium'}`}>
                    {relevantAlert.message}
                </p>

                {!accepted ? (
                    <button 
                        onClick={handleAccept}
                        className="w-full flex items-center justify-center gap-3 bg-black/20 hover:bg-black/30 text-white font-bold py-4 rounded-xl transition active:scale-95"
                    >
                        TAP TO REROUTE
                        <span className="bg-gradient-to-r from-indigo-500 to-purple-600 text-xs px-2 py-1 rounded-full shadow">+100 PTS</span>
                    </button>
                ) : (
                    <div className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 font-black tracking-wide text-white py-4 rounded-xl text-center shadow-[0_0_20px_rgba(79,70,229,0.8)] border border-indigo-400">
                        +100 Points Awarded!
                    </div>
                )}
            </div>
        </div>
    );
};
