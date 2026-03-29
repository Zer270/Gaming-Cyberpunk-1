// LocalStorage Database Wrapper & Initializer
import { z } from "zod";

// --- Schemas ---
export const UserSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: z.string().email(),
  password: z.string(),
  level: z.enum(["Member", "VIP", "Pro", "Admin"]),
  avatar: z.string().optional(),
  createdAt: z.string(),
});
export type User = z.infer<typeof UserSchema>;

export const PackSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(["bedrock", "java", "patch", "nopatch"]),
  description: z.string(),
  tags: z.array(z.string()),
  previewUrl: z.string(),
  downloadUrl: z.string(),
  downloads: z.number().default(0),
  // Specific fields
  resolution: z.string().optional(), // For Java
  fpsInfo: z.string().optional(),
  version: z.string().optional(),
});
export type Pack = z.infer<typeof PackSchema>;

export const PlayerSchema = z.object({
  id: z.string(), // Links to User.id
  username: z.string(),
  avatar: z.string().optional(),
  mode: z.enum(["sword", "crystal"]),
  points: z.number(),
  wins: z.number(),
  losses: z.number(),
  rank: z.enum(["Đồng", "Bạc", "Bạch Kim", "Kim Cương", "Pro"]),
});
export type Player = z.infer<typeof PlayerSchema>;

export const ChatMessageSchema = z.object({
  id: z.string(),
  userId: z.string(),
  username: z.string(),
  avatar: z.string().optional(),
  text: z.string(),
  timestamp: z.number(),
  channel: z.string().default("general"),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const SettingsSchema = z.object({
  siteName: z.string(),
  logoText: z.string(),
  discordUrl: z.string(),
  youtubeUrl: z.string(),
  tiktokUrl: z.string(),
  aboutBio: z.string(),
  adminAvatar: z.string(),
  themeColors: z.record(z.string()),
});
export type Settings = z.infer<typeof SettingsSchema>;

// --- Initial Data ---
const DEFAULT_SETTINGS: Settings = {
  siteName: "ZeroxGaming",
  logoText: "ZeroxGaming",
  discordUrl: "https://discord.gg/",
  youtubeUrl: "https://youtube.com/",
  tiktokUrl: "https://tiktok.com/",
  aboutBio: "Game thủ chuyên nghiệp | Minecraft PvP Specialist. Chào mừng đến với website cá nhân của tôi!",
  adminAvatar: "/images/hero-avatar.png",
  themeColors: {},
};

const INITIAL_PACKS: Pack[] = [
  { id: "1", name: "Zerox PvP 32x", type: "java", description: "Tối ưu FPS, kiếm ngắn, block rõ nét", tags: ["PvP", "32x", "FPS Boost"], previewUrl: "/images/pack-java.png", downloadUrl: "#", downloads: 1420, resolution: "32x", fpsInfo: "+40 FPS" },
  { id: "2", name: "Cyber Night 16x", type: "java", description: "Bầu trời đêm đẹp, phù hợp Bedwars", tags: ["Bedwars", "Night Sky"], previewUrl: "/images/pack-java.png", downloadUrl: "#", downloads: 890, resolution: "16x" },
  { id: "3", name: "Bedrock Swift", type: "bedrock", description: "UI gọn gàng, giảm lag cực tốt", tags: ["FPS Boost", "UI", "No Lag"], previewUrl: "/images/pack-bedrock.png", downloadUrl: "#", downloads: 2100 },
  { id: "4", name: "Bedrock Crystal", type: "bedrock", description: "Tối ưu cho Crystal PvP", tags: ["Crystal PvP", "Clear UI"], previewUrl: "/images/pack-bedrock.png", downloadUrl: "#", downloads: 1150 },
  { id: "5", name: "Max FPS Patch", type: "patch", description: "Patch client giúp tăng FPS tối đa", tags: ["Performance", "Client"], previewUrl: "/images/patch-bg.png", downloadUrl: "#", downloads: 3400, version: "1.20.4" },
  { id: "6", name: "Vanilla Optimized", type: "nopatch", description: "Minecraft gốc được tinh chỉnh nhẹ", tags: ["Vanilla", "Clean"], previewUrl: "/images/patch-bg.png", downloadUrl: "#", downloads: 500, version: "1.20.4" },
];

const INITIAL_PLAYERS: Player[] = [
  { id: "admin", username: "ZeroxGaming", mode: "sword", points: 2500, wins: 450, losses: 12, rank: "Pro" },
  { id: "admin2", username: "ZeroxGaming", mode: "crystal", points: 2100, wins: 380, losses: 40, rank: "Pro" },
  { id: "p1", username: "NoobMaster", mode: "sword", points: 150, wins: 12, losses: 45, rank: "Đồng" },
  { id: "p2", username: "DiamondGod", mode: "sword", points: 1800, wins: 210, losses: 90, rank: "Kim Cương" },
];

// --- Core Helper ---
export const db = {
  get: <T>(key: string, defaultValue: T): T => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },
  set: <T>(key: string, value: T): void => {
    localStorage.setItem(key, JSON.stringify(value));
  },
  init: () => {
    // Force admin account
    const users = db.get<User[]>("zg_users", []);
    const adminExists = users.some(u => u.username === "ZeroxGaming");
    
    if (!adminExists) {
      users.push({
        id: "admin",
        username: "ZeroxGaming",
        email: "admin@zeroxgaming.com",
        password: "19032010",
        level: "Admin",
        avatar: "/images/hero-avatar.png",
        createdAt: new Date().toISOString()
      });
      db.set("zg_users", users);
    }

    // Init Defaults if empty
    if (!localStorage.getItem("zg_settings")) db.set("zg_settings", DEFAULT_SETTINGS);
    if (!localStorage.getItem("zg_packs")) db.set("zg_packs", INITIAL_PACKS);
    if (!localStorage.getItem("zg_players")) db.set("zg_players", INITIAL_PLAYERS);
    if (!localStorage.getItem("zg_music")) db.set("zg_music", ["jfKfPfyJRdk", "dQw4w9WgXcQ"]); // Sample YT IDs
    if (!localStorage.getItem("zg_announcement")) db.set("zg_announcement", { text: "Chào mừng đến với website của ZeroxGaming!", active: true });
    if (!localStorage.getItem("zg_chat")) db.set("zg_chat", []);
  }
};

// Delay simulator for realism
export const delay = (ms: number = 200) => new Promise(res => setTimeout(res, ms));
