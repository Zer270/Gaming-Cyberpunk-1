import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { db, delay, type Pack, type Player, type Settings, type ChatMessage } from "@/lib/local-db";

// --- Packs ---
export function usePacks(type?: Pack["type"]) {
  return useQuery({
    queryKey: ["packs", type],
    queryFn: async () => {
      await delay(300);
      const all = db.get<Pack[]>("zg_packs", []);
      return type ? all.filter(p => p.type === type) : all;
    }
  });
}

export function useMutationPack() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (pack: Partial<Pack> & { id?: string }) => {
      await delay();
      let packs = db.get<Pack[]>("zg_packs", []);
      if (pack.id) {
        packs = packs.map(p => p.id === pack.id ? { ...p, ...pack } as Pack : p);
      } else {
        const newPack = { ...pack, id: Date.now().toString(), downloads: 0 } as Pack;
        packs.push(newPack);
      }
      db.set("zg_packs", packs);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["packs"] })
  });
}

export function useDeletePack() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await delay();
      const packs = db.get<Pack[]>("zg_packs", []).filter(p => p.id !== id);
      db.set("zg_packs", packs);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["packs"] })
  });
}

// --- Box PvP ---
export function usePlayers(mode: "sword" | "crystal") {
  return useQuery({
    queryKey: ["players", mode],
    queryFn: async () => {
      await delay(200);
      return db.get<Player[]>("zg_players", [])
        .filter(p => p.mode === mode)
        .sort((a, b) => b.points - a.points);
    }
  });
}

export function useMutationPlayer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (player: Partial<Player> & { id: string, mode: "sword"|"crystal" }) => {
      await delay();
      let players = db.get<Player[]>("zg_players", []);
      const exists = players.find(p => p.id === player.id && p.mode === player.mode);
      if (exists) {
        players = players.map(p => (p.id === player.id && p.mode === player.mode) ? { ...p, ...player } as Player : p);
      } else {
        players.push(player as Player);
      }
      db.set("zg_players", players);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["players"] })
  });
}

// --- Chat (Polling) ---
export function useChat() {
  return useQuery({
    queryKey: ["chat"],
    queryFn: async () => {
      return db.get<ChatMessage[]>("zg_chat", []).slice(-50); // Last 50 msgs
    },
    refetchInterval: 2000, // Poll every 2s
  });
}

export function useSendChat() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (msg: Omit<ChatMessage, "id" | "timestamp">) => {
      const chats = db.get<ChatMessage[]>("zg_chat", []);
      chats.push({ ...msg, id: Date.now().toString(), timestamp: Date.now() });
      if (chats.length > 100) chats.shift();
      db.set("zg_chat", chats);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["chat"] })
  });
}

// --- Settings & Global ---
export function useSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      await delay(100);
      return db.get<Settings>("zg_settings", {} as Settings);
    }
  });
}

export function useMutationSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (updates: Partial<Settings>) => {
      const current = db.get<Settings>("zg_settings", {} as Settings);
      db.set("zg_settings", { ...current, ...updates });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings"] })
  });
}

export function useAnnouncement() {
  return useQuery({
    queryKey: ["announcement"],
    queryFn: () => db.get("zg_announcement", { text: "", active: false })
  });
}
