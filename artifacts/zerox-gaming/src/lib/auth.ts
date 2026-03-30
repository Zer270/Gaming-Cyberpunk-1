import { getUsers, saveUsers, getCurrentUser, setCurrentUser, getPvpPlayers, savePvpPlayers, type User, type PvpPlayer } from './storage';

function uid() { return Math.random().toString(36).substr(2, 9) + Date.now().toString(36); }

export function login(usernameOrEmail: string, password: string): { success: boolean; user?: User; error?: string } {
  const users = getUsers();
  const user = users.find(u =>
    (u.username.toLowerCase() === usernameOrEmail.toLowerCase() ||
     u.email.toLowerCase() === usernameOrEmail.toLowerCase()) &&
    u.password === password
  );
  if (!user) return { success: false, error: 'Sai tên đăng nhập hoặc mật khẩu' };
  setCurrentUser(user);
  return { success: true, user };
}

export function register(username: string, email: string, password: string): { success: boolean; user?: User; error?: string } {
  const users = getUsers();
  if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
    return { success: false, error: 'Tên đăng nhập đã tồn tại' };
  }
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { success: false, error: 'Email đã được sử dụng' };
  }
  const newUser: User = {
    id: uid(),
    username,
    email,
    password,
    level: 'member',
    avatar: undefined,
    createdAt: new Date().toISOString(),
    pvpData: {
      mode: 'sword',
      rank: 'bronze',
      points: 0,
      wins: 0,
      losses: 0,
    },
  };
  users.push(newUser);
  saveUsers(users);

  // Add to PvP leaderboard
  const players = getPvpPlayers();
  const pvpPlayer: PvpPlayer = {
    id: uid(),
    userId: newUser.id,
    username: newUser.username,
    avatar: newUser.avatar,
    mode: 'sword',
    rank: 'bronze',
    points: 0,
    wins: 0,
    losses: 0,
  };
  players.push(pvpPlayer);
  savePvpPlayers(players);

  setCurrentUser(newUser);
  return { success: true, user: newUser };
}

export function logout() {
  setCurrentUser(null);
}

export function updateCurrentUser(updates: Partial<User>): User | null {
  const current = getCurrentUser();
  if (!current) return null;
  const users = getUsers();
  const idx = users.findIndex(u => u.id === current.id);
  if (idx < 0) return null;
  const updated = { ...users[idx], ...updates };
  users[idx] = updated;
  saveUsers(users);
  setCurrentUser(updated);

  // Sync avatar to PvP players (skip base64 to avoid storage quota issues)
  if (updates.avatar !== undefined && !updates.avatar?.startsWith('data:')) {
    try {
      const players = getPvpPlayers();
      const playerIdx = players.findIndex(p => p.userId === current.id || p.username === current.username);
      if (playerIdx >= 0) {
        players[playerIdx].avatar = updates.avatar;
        savePvpPlayers(players);
      }
    } catch { /* storage quota — skip pvp sync */ }
  }

  return updated;
}
