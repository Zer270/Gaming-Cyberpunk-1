import { Layout } from "@/components/layout";
import { useState, useRef, useEffect } from "react";
import { usePlayers, useChat, useSendChat } from "@/hooks/use-data";
import { useAuth } from "@/hooks/use-auth";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Send, Trophy, Swords, Gem, Medal } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BoxPvP() {
  const [mode, setMode] = useState<"sword" | "crystal">("sword");
  const { data: players, isLoading: playersLoading } = usePlayers(mode);
  const { data: chatMsgs } = useChat();
  const sendChat = useSendChat();
  const { data: user } = useAuth();
  
  const [chatInput, setChatInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMsgs]);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !user) return;
    sendChat.mutate({
      userId: user.id,
      username: user.username,
      avatar: user.avatar,
      text: chatInput,
      channel: "general"
    });
    setChatInput("");
  };

  const getRankColor = (rank: string) => {
    switch (rank) {
      case "Đồng": return "text-[#CD7F32] bg-[#CD7F32]/10 border-[#CD7F32]/30";
      case "Bạc": return "text-gray-300 bg-gray-400/10 border-gray-400/30";
      case "Bạch Kim": return "text-cyan-300 bg-cyan-400/10 border-cyan-400/30";
      case "Kim Cương": return "text-blue-400 bg-blue-500/10 border-blue-500/30 drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]";
      case "Pro": return "text-yellow-400 bg-yellow-500/10 border-yellow-500/30 drop-shadow-[0_0_8px_rgba(250,204,21,0.8)] animate-pulse";
      default: return "text-white bg-white/10";
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-black font-display text-white mb-4">
            Đấu Trường <span className="text-secondary text-glow-purple">Box PvP</span>
          </h1>
          <p className="text-muted-foreground text-lg">Cạnh tranh khốc liệt - Khẳng định kỹ năng sinh tồn</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Leaderboard Section */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="sword" onValueChange={(v) => setMode(v as any)} className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-card border border-white/10 p-1 rounded-xl h-14">
                <TabsTrigger value="sword" className="rounded-lg data-[state=active]:bg-secondary data-[state=active]:text-white text-base font-bold transition-all data-[state=active]:box-glow-purple">
                  <Swords className="w-5 h-5 mr-2" /> Sword PvP
                </TabsTrigger>
                <TabsTrigger value="crystal" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-black text-base font-bold transition-all data-[state=active]:box-glow-cyan">
                  <Gem className="w-5 h-5 mr-2" /> Crystal PvP
                </TabsTrigger>
              </TabsList>

              <div className="mt-6 bg-card border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-white/5 text-muted-foreground text-sm uppercase tracking-wider">
                        <th className="p-4 font-semibold w-16 text-center">Top</th>
                        <th className="p-4 font-semibold">Player</th>
                        <th className="p-4 font-semibold text-center">Points</th>
                        <th className="p-4 font-semibold text-center">W / L</th>
                        <th className="p-4 font-semibold text-right pr-6">Rank</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {playersLoading ? (
                        <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Đang tải bảng xếp hạng...</td></tr>
                      ) : players?.length === 0 ? (
                        <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Chưa có người chơi nào</td></tr>
                      ) : (
                        players?.map((p, i) => (
                          <tr key={p.id} className="hover:bg-white/[0.02] transition-colors group">
                            <td className="p-4 text-center font-bold text-lg text-white/50">
                              {i === 0 ? <Trophy className="w-6 h-6 text-yellow-400 mx-auto drop-shadow-[0_0_8px_rgba(250,204,21,0.8)]" /> : 
                               i === 1 ? <Trophy className="w-6 h-6 text-gray-300 mx-auto" /> : 
                               i === 2 ? <Trophy className="w-6 h-6 text-amber-700 mx-auto" /> : 
                               `#${i+1}`}
                            </td>
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <img src={p.avatar || `${import.meta.env.BASE_URL}images/hero-avatar.png`} alt={p.username} className="w-10 h-10 rounded-full border border-white/20" />
                                <span className={`font-bold ${p.id === user?.id ? 'text-primary text-glow-cyan' : 'text-white'}`}>{p.username}</span>
                              </div>
                            </td>
                            <td className="p-4 text-center font-mono font-bold text-primary">{p.points.toLocaleString()}</td>
                            <td className="p-4 text-center text-sm">
                              <span className="text-green-400">{p.wins}</span><span className="text-white/30 mx-1">/</span><span className="text-red-400">{p.losses}</span>
                            </td>
                            <td className="p-4 text-right pr-6">
                              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${getRankColor(p.rank)}`}>
                                <Medal className="w-3.5 h-3.5" /> {p.rank}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </Tabs>
          </div>

          {/* Chat Section */}
          <div className="bg-card border border-white/10 rounded-2xl flex flex-col h-[600px] shadow-2xl relative overflow-hidden">
            <div className="p-4 border-b border-white/10 bg-white/5 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <h3 className="font-bold text-white">Kênh Chat Chung</h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar flex flex-col">
              {chatMsgs?.map((msg, i) => {
                const isMe = msg.userId === user?.id;
                return (
                  <div key={msg.id} className={`flex gap-3 max-w-[85%] ${isMe ? 'self-end flex-row-reverse' : 'self-start'}`}>
                    <img src={msg.avatar || `${import.meta.env.BASE_URL}images/hero-avatar.png`} className="w-8 h-8 rounded-full border border-white/10 shrink-0" />
                    <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      <span className="text-[10px] text-muted-foreground mb-1 px-1">{msg.username}</span>
                      <div className={`px-4 py-2 rounded-2xl text-sm ${isMe ? 'bg-primary text-black rounded-tr-sm' : 'bg-white/10 text-white rounded-tl-sm'}`}>
                        {msg.text}
                      </div>
                    </div>
                  </div>
                )
              })}
              <div ref={chatEndRef} />
            </div>

            <div className="p-4 border-t border-white/10 bg-background">
              {user ? (
                <form onSubmit={handleSendChat} className="flex gap-2 relative">
                  <input 
                    type="text" 
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Nhập tin nhắn..." 
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary transition-colors pr-12"
                  />
                  <button type="submit" disabled={!chatInput.trim() || sendChat.isPending} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-primary hover:text-white disabled:opacity-50">
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              ) : (
                <div className="text-center text-sm text-muted-foreground p-2">
                  Vui lòng <a href="/auth" className="text-primary hover:underline">đăng nhập</a> để chat.
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
}
