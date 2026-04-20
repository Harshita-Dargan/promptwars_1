import { create } from 'zustand';

export interface AlertBreakdown {
  distance_cost: number;
  current_density_penalty: number;
  predicted_density_penalty: number;
}

export interface PredictiveAlert {
  id: string;
  type: 'incident' | 'bottleneck_warning';
  severity: 'low' | 'medium' | 'high' | 'critical';
  node_id?: string;
  edge_id?: string;
  message: string;
  cost_breakdown?: AlertBreakdown;
  timestamp: string;
}

interface NodeState {
  occupancy: number;
  status: 'open' | 'closed';
}

interface VenueStore {
  // Live State Hashmaps mapping IDs to values for O(1) reads by the Map rendering layer
  nodeDensities: Record<string, NodeState>;
  edgeDensities: Record<string, number>;
  activeAlerts: PredictiveAlert[];
  
  // Gamification Layer
  userPoints: number;
  
  // Actions
  updateNode: (nodeId: string, occupancy: number) => void;
  updateEdgeDensity: (edgeId: string, density: number) => void;
  addAlert: (alert: PredictiveAlert) => void;
  removeAlert: (alertId: string) => void;
  awardPoints: (amount: number) => void;
}

export const useVenueStore = create<VenueStore>((set) => ({
  nodeDensities: {},
  edgeDensities: {},
  activeAlerts: [],
  userPoints: 0,

  updateNode: (nodeId, occupancy) =>
    set((state) => ({
      nodeDensities: {
        ...state.nodeDensities,
        [nodeId]: { ...(state.nodeDensities[nodeId] || { status: 'open' }), occupancy },
      },
    })),

  updateEdgeDensity: (edgeId, density) =>
    set((state) => ({
      edgeDensities: {
        ...state.edgeDensities,
        [edgeId]: density,
      },
    })),

  addAlert: (alert) =>
    set((state) => {
      // Prevent duplicates if exact alert ID exists
      if (state.activeAlerts.find((a) => a.id === alert.id)) return state;
      return { activeAlerts: [alert, ...state.activeAlerts] };
    }),
    
  removeAlert: (alertId) =>
    set((state) => ({
      activeAlerts: state.activeAlerts.filter((a) => a.id !== alertId),
    })),
    
  awardPoints: (amount) =>
    set((state) => ({
        userPoints: state.userPoints + amount
    })),
}));
