import { Layout } from "@/components/layout";
import { PackCard } from "@/components/pack-card";
import { usePacks } from "@/hooks/use-data";
import { Loader2 } from "lucide-react";

export function BedrockPage() {
  return <GenericPackPage type="bedrock" title="Resource Pack Bedrock" subtitle="Tối ưu FPS & Trải nghiệm PvP tốt nhất cho Bedrock Edition" accentColor="cyan" />;
}

export function JavaPage() {
  return <GenericPackPage type="java" title="Resource Pack Java" subtitle="Texture đẹp, 16x 32x phù hợp cho Bedwars & PvP" accentColor="purple" />;
}

export function PatchPage() {
  return <GenericPackPage type="patch" title="Minecraft Patch" subtitle="Các phiên bản Client tối ưu hóa hiệu năng tối đa" accentColor="cyan" />;
}

export function NoPatchPage() {
  return <GenericPackPage type="nopatch" title="Minecraft Vanilla" subtitle="Phiên bản nguyên gốc hoặc tinh chỉnh nhẹ nhàng" accentColor="purple" />;
}


function GenericPackPage({ type, title, subtitle, accentColor }: { type: any, title: string, subtitle: string, accentColor: 'cyan'|'purple' }) {
  const { data: packs, isLoading } = usePacks(type);

  const titleColor = accentColor === 'cyan' ? 'text-primary' : 'text-secondary';
  const glowColor = accentColor === 'cyan' ? 'bg-primary/20' : 'bg-secondary/20';

  return (
    <Layout>
      <div className="container mx-auto px-4 py-20">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 relative">
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 ${glowColor} blur-[100px] rounded-full pointer-events-none`} />
          <h1 className="text-4xl md:text-6xl font-bold font-display text-white mb-6 relative z-10">
            {title.split(' ')[0]} <span className={titleColor}>{title.split(' ').slice(1).join(' ')}</span>
          </h1>
          <p className="text-lg text-muted-foreground relative z-10">
            {subtitle}
          </p>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center py-32">
            <Loader2 className={`w-12 h-12 animate-spin ${titleColor}`} />
          </div>
        ) : packs && packs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {packs.map(pack => (
              <PackCard key={pack.id} pack={pack} />
            ))}
          </div>
        ) : (
          <div className="text-center py-32 bg-white/5 rounded-3xl border border-white/10">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-2xl font-bold text-white mb-2">Chưa có dữ liệu</h3>
            <p className="text-muted-foreground">Admin đang cập nhật thêm pack, vui lòng quay lại sau.</p>
          </div>
        )}

      </div>
    </Layout>
  );
}
