export type UserLevel = 'member' | 'vip' | 'pro' | 'admin';
export type PvpMode = 'sword' | 'crystal';
export type PvpRank = 'bronze' | 'silver' | 'platinum' | 'diamond' | 'pro';

export interface PvpData {
  mode: PvpMode;
  rank: PvpRank;
  points: number;
  wins: number;
  losses: number;
  avatar?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  level: UserLevel;
  avatar?: string;
  createdAt: string;
  pvpData?: PvpData;
}

export interface Pack {
  id: string;
  name: string;
  description: string;
  type: string;
  version?: string;
  resolution?: string;
  fps?: string;
  previewImage?: string;
  downloadUrl?: string;
  tags?: string[];
  downloads: number;
  createdAt: string;
}

export interface Patch {
  id: string;
  name: string;
  description: string;
  mcVersion: string;
  previewImage?: string;
  downloadUrl?: string;
  downloads: number;
  patchType: 'patch' | 'nopatch';
  createdAt: string;
}

export interface PvpPlayer {
  id: string;
  userId?: string;
  username: string;
  avatar?: string;
  mode: PvpMode;
  rank: PvpRank;
  points: number;
  wins: number;
  losses: number;
}

export interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  avatar?: string;
  text: string;
  timestamp: string;
}

export interface SiteSettings {
  logoText: string;
  siteName: string;
  heroAvatar?: string;
  heroBio: string;
  heroTitle?: string;
  sectionDescs?: Record<string, string>;
  discord?: string;
  youtube?: string;
  tiktok?: string;
  sectionColors: {
    bedrock: string;
    java: string;
    boxpvp: string;
    patch: string;
    nopatch: string;
    shader: string;
  };
  aboutContent: {
    bio: string;
    achievements: Array<{ icon: string; title: string; desc: string }>;
  };
}

const DEFAULT_SETTINGS: SiteSettings = {
  logoText: 'ZeroxGaming',
  siteName: 'ZeroxGaming',
  heroAvatar: '/images/hero-avatar.png',
  heroBio: 'Game thủ chuyên nghiệp | Minecraft PvP Specialist',
  discord: 'https://discord.gg/',
  youtube: 'https://youtube.com/@ZeroxGaming',
  tiktok: 'https://tiktok.com/@zeroxgaming',
  sectionColors: {
    bedrock: '#00ffff',
    java: '#8b5cf6',
    boxpvp: '#ff6b00',
    patch: '#00ff88',
    nopatch: '#ffd700',
    shader: '#ff00ff',
  },
  aboutContent: {
    bio: 'ZeroxGaming là một game thủ Minecraft chuyên nghiệp với hơn 5 năm kinh nghiệm. Chuyên về PvP, Resource Pack và tối ưu hiệu suất game.',
    achievements: [
      { icon: '🏆', title: 'Top PvP Player', desc: 'Đạt hạng Pro trong Box PvP Minecraft' },
      { icon: '📦', title: 'Pack Creator', desc: 'Tạo hơn 20+ Resource Pack chất lượng cao' },
      { icon: '🎮', title: 'Veteran Gamer', desc: '5+ năm kinh nghiệm chơi Minecraft PvP' },
      { icon: '👥', title: 'Community Builder', desc: 'Xây dựng cộng đồng game thủ Việt Nam' },
    ],
  },
};

const ADMIN_USER: User = {
  id: 'admin-zerox',
  username: 'ZeroxGaming',
  email: 'admin@zeroxgaming.com',
  password: '19032010',
  level: 'admin',
  avatar: '/images/hero-avatar.png',
  createdAt: new Date().toISOString(),
};

// Initialize storage
export function initStorage() {
  // Always force-replace admin
  const users = getUsers();
  const adminIdx = users.findIndex(u => u.username === 'ZeroxGaming' || u.level === 'admin');
  if (adminIdx >= 0) {
    users[adminIdx] = { ...users[adminIdx], password: '19032010', level: 'admin', username: 'ZeroxGaming' };
  } else {
    users.unshift(ADMIN_USER);
  }
  localStorage.setItem('zg_users', JSON.stringify(users));

  if (!localStorage.getItem('zg_settings')) {
    localStorage.setItem('zg_settings', JSON.stringify(DEFAULT_SETTINGS));
  }
  if (!localStorage.getItem('zg_packs_bedrock')) {
    localStorage.setItem('zg_packs_bedrock', JSON.stringify(getDefaultBedrockPacks()));
  }
  if (!localStorage.getItem('zg_packs_java')) {
    localStorage.setItem('zg_packs_java', JSON.stringify(getDefaultJavaPacks()));
  }
  if (!localStorage.getItem('zg_patches')) {
    localStorage.setItem('zg_patches', JSON.stringify(getDefaultPatches()));
  }
  if (!localStorage.getItem('zg_nopatches')) {
    localStorage.setItem('zg_nopatches', JSON.stringify(getDefaultNoPatches()));
  }
  if (!localStorage.getItem('zg_pvp_players')) {
    localStorage.setItem('zg_pvp_players', JSON.stringify(getDefaultPlayers()));
  }
  if (!localStorage.getItem('zg_chat')) {
    localStorage.setItem('zg_chat', JSON.stringify([]));
  }
  if (!localStorage.getItem('zg_music')) {
    localStorage.setItem('zg_music', JSON.stringify({ playlist: ['dQw4w9WgXcQ'], currentIndex: 0, playing: true }));
  }
  if (!localStorage.getItem('zg_announcement')) {
    localStorage.setItem('zg_announcement', JSON.stringify({ text: '', active: false }));
  }
}

export function getUsers(): User[] {
  try { return JSON.parse(localStorage.getItem('zg_users') || '[]'); }
  catch { return []; }
}
export function saveUsers(users: User[]) {
  localStorage.setItem('zg_users', JSON.stringify(users));
}
export function getCurrentUser(): User | null {
  try {
    const stored = localStorage.getItem('zg_current_user');
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    if (typeof parsed === 'string') {
      return getUsers().find(u => u.id === parsed) || null;
    }
    if (parsed && typeof parsed === 'object' && parsed.id) {
      return getUsers().find(u => u.id === parsed.id) || parsed;
    }
    return null;
  }
  catch { return null; }
}
export function setCurrentUser(user: User | null) {
  if (user) localStorage.setItem('zg_current_user', JSON.stringify(user));
  else localStorage.removeItem('zg_current_user');
}

export function getSettings(): SiteSettings {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem('zg_settings') || '{}') }; }
  catch { return DEFAULT_SETTINGS; }
}
export function saveSettings(s: SiteSettings) {
  localStorage.setItem('zg_settings', JSON.stringify(s));
}

export function getBedrockPacks(): Pack[] {
  try { return JSON.parse(localStorage.getItem('zg_packs_bedrock') || '[]'); }
  catch { return []; }
}
export function saveBedrockPacks(p: Pack[]) { localStorage.setItem('zg_packs_bedrock', JSON.stringify(p)); }

export function getJavaPacks(): Pack[] {
  try { return JSON.parse(localStorage.getItem('zg_packs_java') || '[]'); }
  catch { return []; }
}
export function saveJavaPacks(p: Pack[]) { localStorage.setItem('zg_packs_java', JSON.stringify(p)); }

export function getPatches(): Patch[] {
  try { return JSON.parse(localStorage.getItem('zg_patches') || '[]'); }
  catch { return []; }
}
export function savePatches(p: Patch[]) { localStorage.setItem('zg_patches', JSON.stringify(p)); }

export function getNoPatches(): Patch[] {
  try { return JSON.parse(localStorage.getItem('zg_nopatches') || '[]'); }
  catch { return []; }
}
export function saveNoPatches(p: Patch[]) { localStorage.setItem('zg_nopatches', JSON.stringify(p)); }

export function getPvpPlayers(): PvpPlayer[] {
  try { return JSON.parse(localStorage.getItem('zg_pvp_players') || '[]'); }
  catch { return []; }
}
export function savePvpPlayers(p: PvpPlayer[]) { localStorage.setItem('zg_pvp_players', JSON.stringify(p)); }

export function getChatMessages(): ChatMessage[] {
  try { return JSON.parse(localStorage.getItem('zg_chat') || '[]'); }
  catch { return []; }
}
export function saveChatMessages(m: ChatMessage[]) { localStorage.setItem('zg_chat', JSON.stringify(m)); }

export function getMusic() {
  try { return JSON.parse(localStorage.getItem('zg_music') || '{"playlist":[],"currentIndex":0,"playing":false}'); }
  catch { return { playlist: [], currentIndex: 0, playing: false }; }
}
export function saveMusic(m: any) { localStorage.setItem('zg_music', JSON.stringify(m)); }

export function getAnnouncement() {
  try { return JSON.parse(localStorage.getItem('zg_announcement') || '{"text":"","active":false}'); }
  catch { return { text: '', active: false }; }
}
export function saveAnnouncement(a: any) { localStorage.setItem('zg_announcement', JSON.stringify(a)); }

export function incrementDownload(type: 'bedrock' | 'java' | 'patch' | 'nopatch', id: string) {
  if (type === 'bedrock') {
    const packs = getBedrockPacks();
    const idx = packs.findIndex(p => p.id === id);
    if (idx >= 0) { packs[idx].downloads = (packs[idx].downloads || 0) + 1; saveBedrockPacks(packs); }
  } else if (type === 'java') {
    const packs = getJavaPacks();
    const idx = packs.findIndex(p => p.id === id);
    if (idx >= 0) { packs[idx].downloads = (packs[idx].downloads || 0) + 1; saveJavaPacks(packs); }
  } else if (type === 'patch') {
    const patches = getPatches();
    const idx = patches.findIndex(p => p.id === id);
    if (idx >= 0) { patches[idx].downloads = (patches[idx].downloads || 0) + 1; savePatches(patches); }
  } else if (type === 'nopatch') {
    const nopatches = getNoPatches();
    const idx = nopatches.findIndex(p => p.id === id);
    if (idx >= 0) { nopatches[idx].downloads = (nopatches[idx].downloads || 0) + 1; saveNoPatches(nopatches); }
  }
}

function uid() { return Math.random().toString(36).substr(2, 9) + Date.now().toString(36); }

function getDefaultBedrockPacks(): Pack[] {
  return [
    { id: uid(), name: 'ZeroxPvP Bedrock', description: 'Pack PvP tối ưu cho Bedrock Edition', type: 'PvP', tags: ['FPS Boost', 'PvP', 'Low Fire'], previewImage: '/images/pack-bedrock.png', downloadUrl: '#', downloads: 1284, createdAt: new Date().toISOString() },
    { id: uid(), name: 'FPS Master Bedrock', description: 'Tăng tối đa FPS cho Bedrock', type: 'FPS', tags: ['FPS Boost', 'Performance'], previewImage: '/images/pack-bedrock.png', downloadUrl: '#', downloads: 956, createdAt: new Date().toISOString() },
    { id: uid(), name: 'Cyber UI Pack', description: 'Giao diện UI phong cách cyber', type: 'UI', tags: ['UI', 'Dark Theme'], previewImage: '/images/pack-bedrock.png', downloadUrl: '#', downloads: 743, createdAt: new Date().toISOString() },
    { id: uid(), name: 'Crystal PvP Bedrock', description: 'Chuyên cho Crystal PvP', type: 'PvP', tags: ['PvP', 'Crystal', 'FPS Boost'], previewImage: '/images/pack-bedrock.png', downloadUrl: '#', downloads: 612, createdAt: new Date().toISOString() },
    { id: uid(), name: 'Icon Pack Pro', description: 'Icon item sắc nét chuyên nghiệp', type: 'Icon', tags: ['Icon', 'Clear Items'], previewImage: '/images/pack-bedrock.png', downloadUrl: '#', downloads: 489, createdAt: new Date().toISOString() },
    { id: uid(), name: 'Vanilla+ Bedrock', description: 'Vanilla với một số cải tiến nhỏ', type: 'Vanilla', tags: ['Vanilla', 'Clean'], previewImage: '/images/pack-bedrock.png', downloadUrl: '#', downloads: 321, createdAt: new Date().toISOString() },
  ];
}

function getDefaultJavaPacks(): Pack[] {
  return [
    { id: uid(), name: 'ZeroxPvP 16x Java', description: 'Pack PvP 16x tối ưu cho Java', type: 'PvP', resolution: '16x', fps: 'High FPS', tags: ['PvP', '16x', 'Sword PvP'], previewImage: '/images/pack-java.png', downloadUrl: '#', downloads: 2156, createdAt: new Date().toISOString() },
    { id: uid(), name: 'Clarity 32x Java', description: 'Texture sắc nét 32x cho Java', type: 'PvP', resolution: '32x', fps: 'Medium FPS', tags: ['PvP', '32x', 'Clear'], previewImage: '/images/pack-java.png', downloadUrl: '#', downloads: 1847, createdAt: new Date().toISOString() },
    { id: uid(), name: 'FPS Boost Java 16x', description: 'Tối ưu FPS tối đa cho Java 16x', type: 'FPS', resolution: '16x', fps: 'Max FPS', tags: ['FPS Boost', '16x'], previewImage: '/images/pack-java.png', downloadUrl: '#', downloads: 1523, createdAt: new Date().toISOString() },
    { id: uid(), name: 'Crystal Pack 32x', description: 'Chuyên Crystal PvP trên Java', type: 'PvP', resolution: '32x', fps: 'High FPS', tags: ['Crystal', '32x', 'PvP'], previewImage: '/images/pack-java.png', downloadUrl: '#', downloads: 987, createdAt: new Date().toISOString() },
    { id: uid(), name: 'Sword Warrior 16x', description: 'Tối ưu cho Sword PvP Java', type: 'PvP', resolution: '16x', fps: 'Max FPS', tags: ['Sword', '16x', 'PvP'], previewImage: '/images/pack-java.png', downloadUrl: '#', downloads: 756, createdAt: new Date().toISOString() },
    { id: uid(), name: 'Minimal Dark 32x', description: 'Phong cách dark minimal cho Java', type: 'Aesthetic', resolution: '32x', fps: 'Medium FPS', tags: ['Dark', '32x', 'Minimal'], previewImage: '/images/pack-java.png', downloadUrl: '#', downloads: 534, createdAt: new Date().toISOString() },
  ];
}

function getDefaultPatches(): Patch[] {
  return [
    { id: uid(), name: 'FPS Patch Ultimate', description: 'Bản patch tối ưu FPS tối đa, loại bỏ mọi lag', mcVersion: '1.21.x', previewImage: '/images/patch-bg.png', downloadUrl: '#', downloads: 3421, patchType: 'patch', createdAt: new Date().toISOString() },
    { id: uid(), name: 'PvP Patch Pro', description: 'Patch chuyên dụng cho PvP, cải thiện hitbox và animation', mcVersion: '1.8.9 / 1.21.x', previewImage: '/images/patch-bg.png', downloadUrl: '#', downloads: 2876, patchType: 'patch', createdAt: new Date().toISOString() },
    { id: uid(), name: 'Performance Patch', description: 'Giảm RAM usage, tối ưu CPU và GPU', mcVersion: '1.20.x - 1.21.x', previewImage: '/images/patch-bg.png', downloadUrl: '#', downloads: 1934, patchType: 'patch', createdAt: new Date().toISOString() },
    { id: uid(), name: 'Crystal PvP Patch', description: 'Patch đặc biệt cho Crystal PvP, tối ưu explosion particles', mcVersion: '1.21.x', previewImage: '/images/patch-bg.png', downloadUrl: '#', downloads: 1567, patchType: 'patch', createdAt: new Date().toISOString() },
  ];
}

function getDefaultNoPatches(): Patch[] {
  return [
    { id: uid(), name: 'Vanilla 1.21', description: 'Minecraft Java Vanilla nguyên bản phiên bản 1.21, không chỉnh sửa', mcVersion: '1.21', previewImage: '/images/patch-bg.png', downloadUrl: '#', downloads: 2134, patchType: 'nopatch', createdAt: new Date().toISOString() },
    { id: uid(), name: 'Vanilla Optimized', description: 'Vanilla + Sodium + Lithium để tối ưu FPS mà không thay đổi gameplay', mcVersion: '1.21.x', previewImage: '/images/patch-bg.png', downloadUrl: '#', downloads: 1876, patchType: 'nopatch', createdAt: new Date().toISOString() },
    { id: uid(), name: 'Vanilla 1.8.9', description: 'Minecraft Java 1.8.9 nguyên bản cho Sword PvP truyền thống', mcVersion: '1.8.9', previewImage: '/images/patch-bg.png', downloadUrl: '#', downloads: 1432, patchType: 'nopatch', createdAt: new Date().toISOString() },
  ];
}

function getDefaultPlayers(): PvpPlayer[] {
  return [
    { id: uid(), username: 'ZeroxGaming', avatar: '/images/hero-avatar.png', mode: 'sword', rank: 'pro', points: 9999, wins: 450, losses: 23 },
    { id: uid(), username: 'ShadowBlade', avatar: undefined, mode: 'sword', rank: 'diamond', points: 3200, wins: 187, losses: 45 },
    { id: uid(), username: 'CrystalKing', avatar: undefined, mode: 'crystal', rank: 'diamond', points: 2850, wins: 156, losses: 38 },
    { id: uid(), username: 'NeonWarrior', avatar: undefined, mode: 'sword', rank: 'platinum', points: 1580, wins: 98, losses: 52 },
    { id: uid(), username: 'VoidHunter', avatar: undefined, mode: 'crystal', rank: 'platinum', points: 1340, wins: 87, losses: 61 },
    { id: uid(), username: 'SpeedRunner', avatar: undefined, mode: 'sword', rank: 'silver', points: 720, wins: 45, losses: 78 },
    { id: uid(), username: 'IceBreaker', avatar: undefined, mode: 'crystal', rank: 'silver', points: 580, wins: 38, losses: 92 },
    { id: uid(), username: 'NewPlayer01', avatar: undefined, mode: 'sword', rank: 'bronze', points: 120, wins: 8, losses: 24 },
  ];
}
