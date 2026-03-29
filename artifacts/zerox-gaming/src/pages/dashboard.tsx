import { Layout } from "@/components/layout";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { db, type User } from "@/lib/local-db";
import { useToast } from "@/hooks/use-toast";
import { Shield, Medal, Upload, KeyRound } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Dashboard() {
  const { data: user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const logout = useLogout();

  const [avatarUrl, setAvatarUrl] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/auth");
    }
    if (user) setAvatarUrl(user.avatar || "");
  }, [user, isLoading, setLocation]);

  if (isLoading || !user) return <Layout><div className="pt-32 text-center text-white">Loading...</div></Layout>;

  const handleUpdateAvatar = () => {
    if(!avatarUrl) return;
    const users = db.get<User[]>("zg_users", []);
    const idx = users.findIndex(u => u.id === user.id);
    if(idx > -1) {
      users[idx].avatar = avatarUrl;
      db.set("zg_users", users);
      db.set("zg_current_user", users[idx]);
      qc.invalidateQueries({queryKey: ["auth_user"]});
      
      // Update pvp avatar too
      const players = db.get<any[]>("zg_players", []);
      players.forEach(p => { if(p.id === user.id) p.avatar = avatarUrl; });
      db.set("zg_players", players);
      
      toast({ title: "Cập nhật Avatar thành công" });
    }
  };

  const handleChangePassword = () => {
    if(newPassword.length < 6) return toast({ variant: "destructive", title: "Lỗi", description: "MK quá ngắn" });
    const users = db.get<User[]>("zg_users", []);
    const idx = users.findIndex(u => u.id === user.id);
    if(idx > -1) {
      users[idx].password = newPassword;
      db.set("zg_users", users);
      db.set("zg_current_user", users[idx]);
      setNewPassword("");
      toast({ title: "Đổi mật khẩu thành công" });
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-3xl font-bold text-white mb-8">Dashboard Thành Viên</h1>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="col-span-1">
            <div className="bg-card border border-white/10 rounded-2xl p-6 shadow-xl text-center relative overflow-hidden">
              {user.level === "Admin" && (
                <div className="absolute top-0 right-0 bg-yellow-500 text-black text-xs font-bold px-3 py-1 rounded-bl-lg">ADMIN</div>
              )}
              <img src={user.avatar} className="w-24 h-24 mx-auto rounded-full border-4 border-background shadow-lg mb-4 object-cover" />
              <h2 className="text-xl font-bold text-white">{user.username}</h2>
              <p className="text-sm text-muted-foreground mb-4">{user.email}</p>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-white mb-6">
                <Shield className="w-4 h-4 text-primary" /> Level: {user.level}
              </div>
              <Button variant="destructive" className="w-full" onClick={() => logout.mutate()}>Đăng xuất</Button>
            </div>
          </div>

          {/* Actions */}
          <div className="col-span-1 md:col-span-2 space-y-6">
            
            <div className="bg-card border border-white/10 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Upload className="w-5 h-5" /> Đổi Ảnh Đại Diện</h3>
              <div className="flex gap-2">
                <Input value={avatarUrl} onChange={e=>setAvatarUrl(e.target.value)} placeholder="Nhập Link Ảnh (URL)..." className="bg-background border-white/10 text-white" />
                <Button onClick={handleUpdateAvatar} className="bg-primary hover:bg-primary/80 text-black">Lưu</Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">Dán link ảnh trực tiếp để thay đổi.</p>
            </div>

            <div className="bg-card border border-white/10 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><KeyRound className="w-5 h-5" /> Đổi Mật Khẩu</h3>
              <div className="flex gap-2">
                <Input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} placeholder="Mật khẩu mới..." className="bg-background border-white/10 text-white" />
                <Button onClick={handleChangePassword} variant="secondary">Cập nhật</Button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </Layout>
  );
}
