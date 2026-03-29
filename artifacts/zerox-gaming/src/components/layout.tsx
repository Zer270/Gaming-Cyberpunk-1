import { Link, useLocation } from "wouter";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { useSettings, useAnnouncement } from "@/hooks/use-data";
import { SnowEffect } from "./snow-effect";
import { MusicPlayer } from "./music-player";
import { Menu, X, Terminal, ChevronDown, LogOut, User as UserIcon, Shield } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: user } = useAuth();
  const { data: settings } = useSettings();
  const { data: announcement } = useAnnouncement();
  const logout = useLogout();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);

  const links = [
    { href: "/", label: "Trang Chủ" },
    { href: "/bedrock", label: "RS Bedrock" },
    { href: "/java", label: "RS Java" },
    { href: "/boxpvp", label: "Box PvP" },
    { href: "/patch", label: "Patch" },
    { href: "/nopatch", label: "No Patch" },
    { href: "/about", label: "About" },
  ];

  return (
    <div className="min-h-screen flex flex-col relative bg-background">
      <SnowEffect />
      <MusicPlayer />

      {/* Announcement Banner */}
      <AnimatePresence>
        {announcement?.active && bannerVisible && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-gradient-to-r from-primary/20 via-secondary/20 to-primary/20 border-b border-primary/30 text-center py-2 px-4 relative z-50 flex items-center justify-center gap-4"
          >
            <span className="text-sm font-medium text-white">{announcement.text}</span>
            <button onClick={() => setBannerVisible(false)} className="text-white/50 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-background/60 backdrop-blur-xl supports-[backdrop-filter]:bg-background/40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <Terminal className="w-6 h-6 text-primary group-hover:rotate-12 transition-transform" />
            <span className="text-xl font-bold font-display rgb-text">
              {settings?.logoText || "ZeroxGaming"}
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {links.map(l => (
              <Link key={l.href} href={l.href} className={`text-sm font-medium transition-colors hover:text-primary ${location === l.href ? 'text-primary drop-shadow-[0_0_8px_rgba(0,255,255,0.8)]' : 'text-muted-foreground'}`}>
                {l.label}
              </Link>
            ))}
          </nav>

          {/* User Actions */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <Link href="/dashboard" className="flex items-center gap-2 hover:bg-white/5 p-1.5 pr-3 rounded-full transition-colors border border-transparent hover:border-white/10">
                  <img src={user.avatar} alt="Avatar" className="w-8 h-8 rounded-full border border-primary/50" />
                  <div className="flex flex-col items-start">
                    {user.level === "Admin" && <span className="text-[10px] leading-none text-yellow-400 font-bold">ADMIN</span>}
                    <span className="text-sm font-semibold text-white leading-tight">{user.username}</span>
                  </div>
                </Link>
                {user.level === "Admin" && (
                  <Link href="/admin">
                    <Button variant="outline" size="icon" className="border-secondary/50 hover:border-secondary hover:bg-secondary/20 text-secondary">
                      <Shield className="w-4 h-4" />
                    </Button>
                  </Link>
                )}
                <Button variant="ghost" size="icon" onClick={() => logout.mutate()} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <Link href="/auth">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/80 box-glow-cyan rounded-full px-6 font-semibold">
                  Login
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Toggle */}
          <button className="md:hidden p-2 text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="md:hidden absolute top-16 left-0 w-full bg-card border-b border-white/10 shadow-2xl p-4 flex flex-col gap-4"
            >
              {links.map(l => (
                <Link key={l.href} href={l.href} onClick={() => setMobileMenuOpen(false)} className={`p-3 rounded-lg text-sm font-medium ${location === l.href ? 'bg-primary/20 text-primary' : 'hover:bg-white/5 text-white'}`}>
                  {l.label}
                </Link>
              ))}
              <div className="h-px bg-white/10 my-2" />
              {user ? (
                <div className="flex flex-col gap-2">
                  <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5">
                    <img src={user.avatar} className="w-10 h-10 rounded-full" />
                    <div>
                      <div className="text-white font-semibold">{user.username}</div>
                      <div className="text-xs text-muted-foreground">{user.level}</div>
                    </div>
                  </Link>
                  {user.level === "Admin" && (
                     <Link href="/admin" onClick={() => setMobileMenuOpen(false)}>
                       <Button variant="outline" className="w-full justify-start border-secondary text-secondary">
                         <Shield className="w-4 h-4 mr-2" /> Admin Panel
                       </Button>
                     </Link>
                  )}
                  <Button variant="destructive" className="w-full justify-start mt-2" onClick={() => { logout.mutate(); setMobileMenuOpen(false); }}>
                    <LogOut className="w-4 h-4 mr-2" /> Đăng xuất
                  </Button>
                </div>
              ) : (
                <Link href="/auth" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full bg-primary box-glow-cyan">Đăng nhập / Đăng ký</Button>
                </Link>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1 relative z-10">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-card py-12 relative z-10">
        <div className="container mx-auto px-4 flex flex-col items-center gap-6">
          <div className="text-2xl font-bold font-display rgb-text mb-2">ZeroxGaming</div>
          <div className="flex items-center gap-6">
            <a href={settings?.discordUrl || "#"} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full bg-[#5865F2]/20 text-[#5865F2] flex items-center justify-center hover:bg-[#5865F2] hover:text-white transition-all hover:scale-110">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></svg>
            </a>
            <a href={settings?.youtubeUrl || "#"} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full bg-[#FF0000]/20 text-[#FF0000] flex items-center justify-center hover:bg-[#FF0000] hover:text-white transition-all hover:scale-110">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
            </a>
            <a href={settings?.tiktokUrl || "#"} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white hover:text-black transition-all hover:scale-110">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>
            </a>
          </div>
          <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} {settings?.siteName}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
