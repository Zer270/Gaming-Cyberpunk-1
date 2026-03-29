import { useState, useEffect } from "react";
import YouTube from "react-youtube";
import { Music, Play, Pause, SkipForward, Volume2, X } from "lucide-react";
import { db } from "@/lib/local-db";

export function MusicPlayer() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playlist, setPlaylist] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [player, setPlayer] = useState<any>(null);

  useEffect(() => {
    // Poll for playlist changes
    const interval = setInterval(() => {
      const pl = db.get<string[]>("zg_music", ["jfKfPfyJRdk"]);
      if (JSON.stringify(pl) !== JSON.stringify(playlist)) {
        setPlaylist(pl);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [playlist]);

  const onReady = (event: any) => {
    setPlayer(event.target);
  };

  const onStateChange = (event: any) => {
    // 1 is playing, 2 is paused
    setIsPlaying(event.data === 1);
  };

  const onEnd = () => {
    nextTrack();
  };

  const togglePlay = () => {
    if (!player) return;
    if (isPlaying) {
      player.pauseVideo();
    } else {
      player.playVideo();
    }
  };

  const nextTrack = () => {
    if (playlist.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % playlist.length);
  };

  if (playlist.length === 0) return null;

  const currentVideoId = playlist[currentIndex];

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {/* Hidden Player */}
      <div className="hidden">
        <YouTube
          videoId={currentVideoId}
          opts={{ playerVars: { autoplay: 0, controls: 0 } }}
          onReady={onReady}
          onStateChange={onStateChange}
          onEnd={onEnd}
        />
      </div>

      {isOpen && (
        <div className="bg-card/90 backdrop-blur-md border border-primary/30 p-4 rounded-2xl shadow-xl box-glow-cyan w-64 animate-in slide-in-from-bottom-5">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <Music className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold rgb-text">Zerox Radio</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="text-xs text-muted-foreground truncate mb-4">
            Playing Track {currentIndex + 1} of {playlist.length}
          </div>

          <div className="flex items-center justify-center gap-4">
            <button onClick={togglePlay} className="p-3 rounded-full bg-primary/20 hover:bg-primary/40 text-primary transition-colors">
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
            </button>
            <button onClick={nextTrack} className="p-2 rounded-full hover:bg-white/10 text-white transition-colors">
              <SkipForward className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className={`p-3 rounded-full bg-card border ${isPlaying ? 'border-primary box-glow-cyan' : 'border-white/10'} hover:scale-110 transition-all shadow-lg group`}
        >
          <Music className={`w-6 h-6 ${isPlaying ? 'text-primary animate-pulse' : 'text-muted-foreground group-hover:text-white'}`} />
        </button>
      )}
    </div>
  );
}
