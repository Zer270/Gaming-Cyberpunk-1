import { type Pack } from "@/lib/local-db";
import { Download, MonitorPlay, Zap, Swords } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export function PackCard({ pack }: { pack: Pack }) {
  const getIconForTag = (tag: string) => {
    const t = tag.toLowerCase();
    if (t.includes('fps')) return <Zap className="w-3 h-3 text-yellow-400" />;
    if (t.includes('pvp') || t.includes('sword')) return <Swords className="w-3 h-3 text-red-400" />;
    return <MonitorPlay className="w-3 h-3 text-primary" />;
  };

  const isJava = pack.type === 'java';
  const accentColor = isJava ? 'purple' : 'cyan';

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className={`bg-card border border-white/5 rounded-2xl overflow-hidden group hover:border-${accentColor}-500/50 transition-all duration-300 shadow-lg hover:shadow-${accentColor}-500/20 flex flex-col`}
    >
      <div className="relative aspect-video overflow-hidden bg-black/50">
        <img 
          src={pack.previewUrl} 
          alt={pack.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-100" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent opacity-80" />
        
        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {pack.resolution && (
            <span className="bg-black/60 backdrop-blur-md px-2 py-1 rounded-md text-xs font-bold text-white border border-white/10">
              {pack.resolution}
            </span>
          )}
          {pack.version && (
            <span className="bg-primary/20 backdrop-blur-md px-2 py-1 rounded-md text-xs font-bold text-primary border border-primary/20">
              {pack.version}
            </span>
          )}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">{pack.name}</h3>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">{pack.description}</p>
        
        <div className="flex flex-wrap gap-2 mb-6">
          {pack.tags.map(tag => (
            <span key={tag} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-white/80">
              {getIconForTag(tag)}
              {tag}
            </span>
          ))}
          {pack.fpsInfo && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-xs text-green-400 font-semibold">
              <Zap className="w-3 h-3" />
              {pack.fpsInfo}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Download className="w-4 h-4" />
            <span>{pack.downloads.toLocaleString()}</span>
          </div>
          <a href={pack.downloadUrl} target="_blank" rel="noreferrer">
            <Button size="sm" className={`bg-${accentColor}-500/10 text-${accentColor}-400 hover:bg-${accentColor}-500 hover:text-white border border-${accentColor}-500/30 transition-all group-hover:box-glow-${accentColor}`}>
              Tải Xuống
            </Button>
          </a>
        </div>
      </div>
    </motion.div>
  );
}
