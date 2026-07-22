import { create } from 'zustand';

export type ConnectionState = {
  connected: boolean;
  connectedAt?: string;
};

type IntegrationsStore = {
  connections: Record<string, ConnectionState>;
  connect: (id: string) => void;
  disconnect: (id: string) => void;
};

// ponytail: pre-seeded demo state, no persistence layer — add localStorage only if the demo needs it to survive reloads
export const useIntegrationsStore = create<IntegrationsStore>((set) => ({
  connections: {
    whatsapp: { connected: true, connectedAt: '2026-06-14T09:20:00.000Z' },
    gemini: { connected: true, connectedAt: '2026-07-02T14:05:00.000Z' },
    midtrans: { connected: true, connectedAt: '2026-05-28T11:40:00.000Z' }
  },
  connect: (id) =>
    set((s) => ({
      connections: {
        ...s.connections,
        [id]: { connected: true, connectedAt: new Date().toISOString() }
      }
    })),
  disconnect: (id) =>
    set((s) => ({
      connections: { ...s.connections, [id]: { connected: false } }
    }))
}));
