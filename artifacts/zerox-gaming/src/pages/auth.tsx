import { Layout } from "@/components/layout";
import { useState } from "react";
import { useLogin, useRegister } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Terminal, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const login = useLogin();
  const register = useRegister();

  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [regData, setRegData] = useState({ username: "", email: "", password: "" });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate(loginData, {
      onSuccess: () => {
        toast({ title: "Đăng nhập thành công" });
        setLocation("/dashboard");
      },
      onError: (err: any) => toast({ variant: "destructive", title: "Lỗi", description: err.message })
    });
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    register.mutate(regData, {
      onSuccess: () => {
        toast({ title: "Đăng ký thành công", description: "Chào mừng bạn đến với ZeroxGaming!" });
        setLocation("/dashboard");
      },
      onError: (err: any) => toast({ variant: "destructive", title: "Lỗi", description: err.message })
    });
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-20 flex justify-center items-center min-h-[80vh]">
        <div className="w-full max-w-md">
          
          <div className="text-center mb-8">
            <Terminal className="w-12 h-12 text-primary mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-white font-display">Cổng Đăng Nhập</h1>
            <p className="text-muted-foreground mt-2">Tham gia cộng đồng PvP lớn nhất</p>
          </div>

          <div className="bg-card border border-white/10 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            {/* Glow effect */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[60px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-secondary/20 blur-[60px] pointer-events-none" />

            <Tabs defaultValue="login" className="relative z-10">
              <TabsList className="grid w-full grid-cols-2 mb-6 bg-background">
                <TabsTrigger value="login">Đăng Nhập</TabsTrigger>
                <TabsTrigger value="register">Đăng Ký</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-white/80 mb-1 block">Tài khoản / Email</label>
                    <Input 
                      required 
                      value={loginData.username} 
                      onChange={e => setLoginData({...loginData, username: e.target.value})} 
                      className="bg-background border-white/10 focus:border-primary text-white" 
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-white/80 mb-1 block">Mật khẩu</label>
                    <Input 
                      required type="password" 
                      value={loginData.password} 
                      onChange={e => setLoginData({...loginData, password: e.target.value})} 
                      className="bg-background border-white/10 focus:border-primary text-white" 
                    />
                  </div>
                  <Button type="submit" disabled={login.isPending} className="w-full bg-primary hover:bg-primary/80 text-black font-bold h-12 box-glow-cyan mt-4">
                    {login.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Vào Trong"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-white/80 mb-1 block">Tên hiển thị</label>
                    <Input 
                      required minLength={3}
                      value={regData.username} 
                      onChange={e => setRegData({...regData, username: e.target.value})} 
                      className="bg-background border-white/10 focus:border-secondary text-white" 
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-white/80 mb-1 block">Email (dùng khi quên MK)</label>
                    <Input 
                      required type="email"
                      value={regData.email} 
                      onChange={e => setRegData({...regData, email: e.target.value})} 
                      className="bg-background border-white/10 focus:border-secondary text-white" 
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-white/80 mb-1 block">Mật khẩu</label>
                    <Input 
                      required type="password" minLength={6}
                      value={regData.password} 
                      onChange={e => setRegData({...regData, password: e.target.value})} 
                      className="bg-background border-white/10 focus:border-secondary text-white" 
                    />
                  </div>
                  <Button type="submit" disabled={register.isPending} className="w-full bg-secondary hover:bg-secondary/80 text-white font-bold h-12 box-glow-purple mt-4">
                    {register.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Tạo Tài Khoản"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </div>

          <div className="mt-8 text-center text-sm text-muted-foreground bg-white/5 p-4 rounded-xl border border-white/5">
            <p>Admin Test Account:</p>
            <p className="font-mono text-white">ZeroxGaming / 19032010</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
