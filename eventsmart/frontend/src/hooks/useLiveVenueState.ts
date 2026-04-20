import { useEffect, useRef } from 'react';
import { useVenueStore, PredictiveAlert } from '@/store/useVenueStore';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/ws/stream';

export function useLiveVenueState() {
  const wsRef = useRef<WebSocket | null>(null);
  
  // Extract actions from Zustand without triggering re-renders in the hook itself
  const updateNode = useVenueStore((state) => state.updateNode);
  const updateEdgeDensity = useVenueStore((state) => state.updateEdgeDensity);
  const addAlert = useVenueStore((state) => state.addAlert);

  useEffect(() => {
    let reconnectTimeout: NodeJS.Timeout;

    const connect = () => {
      console.log('Attempting to connect to EventSmart core...');
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('Connected to Real-Time Venue State Engine.');
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          
          switch (payload.type) {
            case 'node_update':
              updateNode(payload.node_id, payload.occupancy);
              break;
            case 'edge_density_update':
              updateEdgeDensity(payload.edge_id, payload.density);
              break;
            case 'incident':
              const newAlert: PredictiveAlert = {
                id: crypto.randomUUID(), // Or provided by backend
                type: payload.type,
                severity: payload.severity,
                node_id: payload.node_id,
                edge_id: payload.edge_id,
                // Ensure cost_breakdown matches our explainability mandate
                cost_breakdown: payload.cost_breakdown,
                message: payload.message || `Alert level ${payload.severity} triggered!`,
                timestamp: new Date().toISOString()
              };
              addAlert(newAlert);
              break;
            default:
              console.warn('Unknown WebSocket payload type:', payload.type);
          }
        } catch (error) {
          console.error("Failed to parse WebSocket message:", error);
        }
      };

      ws.onclose = () => {
        console.warn('WebSocket disconnected. Reconnecting in 3s...');
        wsRef.current = null;
        reconnectTimeout = setTimeout(connect, 3000);
      };

      ws.onerror = (error) => {
        console.error('WebSocket Error:', error);
        ws.close();
      };
    };

    connect();

    return () => {
      clearTimeout(reconnectTimeout);
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [updateNode, updateEdgeDensity, addAlert]);

  return null; // Hook purely manages connection/store mapping, doesn't return DOM.
}
