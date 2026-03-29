import { Layout } from "@/components/layout";
import { useSettings } from "@/hooks/use-data";
import { Trophy, Star, Target, Youtube } from "lucide-react";
import { motion } from "framer-motion";

export default function AboutPage() {
  const { data: settings } = useSettings();

  return (
    <Layout>
      <div className="container mx-auto px-4 py-20 max-w-4xl">
        
        <div className="bg-card border border-white/10 rounded-3xl overflow-hidden shadow-2xl relative">
          <div className="h-48 bg-gradient-to-r from-primary/20 via-secondary/20 to-primary/20 relative">
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop')] opacity-10 mix-blend-overlay" />
            {/* abstract gaming hardware dark unsplash */}
          </div>
          
          <div className="px-8 pb-12 relative">
            <div className="flex flex-col sm:flex-row gap-8 items-start sm:items-end -mt-20 mb-8">
              <img 
                src={settings?.adminAvatar || `${import.meta.env.BASE_URL}images/hero-avatar.png`}
                alt="Admin"
                className="w-40 h-40 rounded-3xl border-4 border-card object-cover shadow-xl bg-background"
              />
              <div className="mb-2">
                <h1 className="text-4xl font-black font-display text-white mb-2">{settings?.logoText || "ZeroxGaming"}</h1>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold">
                  <Star className="w-4 h-4" /> Pro Player
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  <Target className="text-secondary" /> Tiểu Sử
                </h2>
                <div className="text-muted-foreground leading-relaxed whitespace-pre-wrap text-lg bg-white/5 p-6 rounded-2xl border border-white/5">
                  {settings?.aboutBio || "Chưa có thông tin."}
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  <Trophy className="text-yellow-400" /> Thành Tích Nổi Bật
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Achievement title="Top 1 Box PvP" desc="Server lớn nhất VN mùa 4" />
                  <Achievement title="10,000+ Downloads" desc="Pack Bedrock Swift" />
                  <Achievement title="Creator Đột Phá" desc="Hơn 50 pack được chia sẻ" />
                  <Achievement title="Giải Đấu Mùa Hè" desc="Hạng 2 Thể thức Sword" />
                </div>
              </section>
            </div>
          </div>
        </div>

      </div>
    </Layout>
  );
}

function Achievement({ title, desc }: { title: string, desc: string }) {
  return (
    <div className="bg-white/5 border border-white/10 p-5 rounded-2xl hover:bg-white/10 transition-colors flex items-start gap-4">
      <div className="p-3 bg-yellow-500/20 rounded-xl text-yellow-400 shrink-0">
        <Trophy className="w-6 h-6" />
      </div>
      <div>
        <h4 className="font-bold text-white text-lg">{title}</h4>
        <p className="text-sm text-muted-foreground">{desc}</p>
      </div>
    </div>
  )
}
