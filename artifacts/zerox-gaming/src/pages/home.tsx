import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, Box, Gamepad2, ShieldAlert, Sparkles, Users } from "lucide-react";
import { useSettings, usePacks } from "@/hooks/use-data";
import { motion } from "framer-motion";

export default function Home() {
  const { data: settings } = useSettings();
  const { data: bedrockPacks } = usePacks("bedrock");
  const { data: javaPacks } = usePacks("java");

  const totalPacks = (bedrockPacks?.length || 0) + (javaPacks?.length || 0);

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        {/* Glow orb behind hero */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-secondary/20 blur-[100px] rounded-full pointer-events-none" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
            
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", duration: 1 }}
              className="relative mb-8 group"
            >
              <div className="absolute inset-[-4px] bg-gradient-to-r from-primary via-secondary to-primary rounded-full blur-md opacity-70 group-hover:opacity-100 transition-opacity animate-pulse-glow" />
              <img 
                src={settings?.adminAvatar || `${import.meta.env.BASE_URL}images/hero-avatar.png`} 
                alt="ZeroxGaming" 
                className="relative w-40 h-40 object-cover rounded-full border-2 border-background/50 shadow-2xl"
              />
            </motion.div>

            <motion.h1 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-5xl md:text-7xl font-black mb-6 font-display tracking-tight"
            >
              <span className="rgb-text block pb-2">{settings?.logoText || "ZeroxGaming"}</span>
            </motion.h1>

            <motion.p 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-xl md:text-2xl text-muted-foreground mb-10 leading-relaxed max-w-2xl"
            >
              {settings?.aboutBio || "Game thủ chuyên nghiệp | Minecraft PvP Specialist"}
            </motion.p>

            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap items-center justify-center gap-4"
            >
              <Link href="/bedrock">
                <Button size="lg" className="h-14 px-8 text-lg bg-primary hover:bg-primary/90 text-primary-foreground box-glow-cyan rounded-full font-bold group">
                  Khám phá Bedrock
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/boxpvp">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg border-white/20 hover:bg-white/10 text-white rounded-full font-bold group">
                  Đua Top Box PvP
                  <Swords className="ml-2 w-5 h-5 text-secondary group-hover:scale-110 transition-transform" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-10 border-y border-white/5 bg-white/[0.02]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-white mb-2">{totalPacks}</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Resource Packs</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">10K+</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Lượt Tải Xuống</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-secondary mb-2">500+</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Thành Viên PvP</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-white mb-2">24/7</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Hoạt Động</div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 text-white">Chuyên Mục <span className="text-primary">Nổi Bật</span></h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <QuickLinkCard 
              title="RS Pack Bedrock" 
              desc="Tối ưu FPS, PvP mượt mà cho Minecraft Bedrock"
              icon={<Gamepad2 className="w-8 h-8 text-primary" />}
              href="/bedrock"
              color="primary"
            />
            <QuickLinkCard 
              title="RS Pack Java" 
              desc="Texture sắc nét, bầu trời đêm đẹp cho Java Edition"
              icon={<Box className="w-8 h-8 text-secondary" />}
              href="/java"
              color="secondary"
            />
            <QuickLinkCard 
              title="Minecraft Patch" 
              desc="Client tối ưu hóa, giảm giật lag hiệu quả"
              icon={<ShieldAlert className="w-8 h-8 text-green-400" />}
              href="/patch"
              color="green"
            />
          </div>
        </div>
      </section>
    </Layout>
  );
}

function QuickLinkCard({ title, desc, icon, href, color }: any) {
  const glowClass = color === 'primary' ? 'hover:box-glow-cyan border-primary/20 hover:border-primary/50' : 
                    color === 'secondary' ? 'hover:box-glow-purple border-secondary/20 hover:border-secondary/50' : 
                    'hover:shadow-[0_0_15px_rgba(74,222,128,0.4)] border-green-400/20 hover:border-green-400/50';
                    
  return (
    <Link href={href}>
      <motion.div 
        whileHover={{ y: -5 }}
        className={`bg-card/50 backdrop-blur-sm p-8 rounded-2xl border transition-all duration-300 h-full flex flex-col items-center text-center group cursor-pointer ${glowClass}`}
      >
        <div className="p-4 bg-white/5 rounded-2xl mb-6 group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
        <p className="text-muted-foreground text-sm">{desc}</p>
      </motion.div>
    </Link>
  );
}

// Ensure lucide icon is available for Hero
import { Swords } from "lucide-react";
