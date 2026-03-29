import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { db, delay, type User } from "@/lib/local-db";

export function useAuth() {
  return useQuery({
    queryKey: ["auth_user"],
    queryFn: async () => {
      await delay(100);
      return db.get<User | null>("zg_current_user", null);
    }
  });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ username, password }: any) => {
      await delay(500);
      const users = db.get<User[]>("zg_users", []);
      const user = users.find(u => (u.username === username || u.email === username) && u.password === password);
      if (!user) throw new Error("Sai tài khoản hoặc mật khẩu");
      db.set("zg_current_user", user);
      return user;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["auth_user"] })
  });
}

export function useRegister() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ username, email, password }: any) => {
      await delay(500);
      const users = db.get<User[]>("zg_users", []);
      if (users.find(u => u.username === username)) throw new Error("Username đã tồn tại");
      if (users.find(u => u.email === email)) throw new Error("Email đã tồn tại");
      
      const newUser: User = {
        id: Date.now().toString(),
        username,
        email,
        password,
        level: "Member",
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      db.set("zg_users", users);
      
      // Auto add to PvP Sword Bronze
      const players = db.get<any[]>("zg_players", []);
      players.push({
        id: newUser.id,
        username: newUser.username,
        avatar: newUser.avatar,
        mode: "sword",
        points: 0, wins: 0, losses: 0, rank: "Đồng"
      });
      db.set("zg_players", players);

      db.set("zg_current_user", newUser);
      return newUser;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["auth_user"] })
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await delay(200);
      db.set("zg_current_user", null);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["auth_user"] });
      window.location.href = "/";
    }
  });
}
