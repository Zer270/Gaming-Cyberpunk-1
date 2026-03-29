import { useState, useEffect, useRef } from 'react';
import { getMusic, saveMusic } from '../lib/storage';

declare global {
  interface Window { YT: any; onYouTubeIframeAPIReady: () => void; }
}

export default function MusicPlayer() {
  const [music, setMusic] = useState(getMusic());
  const [isOpen, setIsOpen] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const fresh = getMusic();
      setMusic(fresh);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.body.appendChild(tag);
    }
    window.onYouTubeIframeAPIReady = initPlayer;
    if (window.YT && window.YT.Player) initPlayer();
  }, []);

  function initPlayer() {
    if (!containerRef.current) return;
    playerRef.current = new window.YT.Player(containerRef.current, {
      height: '1',
      width: '1',
      videoId: music.playlist[music.currentIndex] || '',
      playerVars: { autoplay: 1, loop: 1, controls: 0 },
      events: {
        onReady: () => setPlayerReady(true),
        onStateChange: (e: any) => {
          if (e.data === 0) { // ended
            playNext();
          }
        },
      },
    });
  }

  function playNext() {
    const m = getMusic();
    const next = (m.currentIndex + 1) % (m.playlist.length || 1);
    const updated = { ...m, currentIndex: next, playing: true };
    saveMusic(updated);
    setMusic(updated);
    if (playerRef.current && m.playlist[next]) {
      playerRef.current.loadVideoById(m.playlist[next]);
    }
  }

  function playPrev() {
    const m = getMusic();
    const prev = (m.currentIndex - 1 + m.playlist.length) % (m.playlist.length || 1);
    const updated = { ...m, currentIndex: prev, playing: true };
    saveMusic(updated);
    setMusic(updated);
    if (playerRef.current && m.playlist[prev]) {
      playerRef.current.loadVideoById(m.playlist[prev]);
    }
  }

  function togglePlay() {
    const m = getMusic();
    const updated = { ...m, playing: !m.playing };
    saveMusic(updated);
    setMusic(updated);
    if (playerRef.current) {
      updated.playing ? playerRef.current.playVideo() : playerRef.current.pauseVideo();
    }
  }

  const currentVideoId = music.playlist[music.currentIndex];
  const hasMusic = music.playlist.length > 0;

  return (
    <>
      <div ref={containerRef} style={{ position: 'fixed', left: '-9999px', top: '-9999px', width: 1, height: 1 }} />
      
      <div style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 1000 }}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{
            width: 44, height: 44, borderRadius: '50%',
            background: 'rgba(10,10,20,0.95)',
            border: '1px solid rgba(0,255,255,0.4)',
            color: music.playing && hasMusic ? '#00ffff' : 'rgba(255,255,255,0.5)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20, boxShadow: music.playing && hasMusic ? '0 0 15px rgba(0,255,255,0.4)' : 'none',
            transition: 'all 0.3s',
          }}
          title="Music Player"
        >
          {music.playing && hasMusic ? '🎵' : '🎶'}
        </button>

        {isOpen && (
          <div style={{
            position: 'absolute', bottom: 54, right: 0, minWidth: 240,
            background: 'rgba(8,8,20,0.97)', border: '1px solid rgba(0,255,255,0.3)',
            borderRadius: 12, padding: 16,
            boxShadow: '0 0 30px rgba(0,255,255,0.15)',
          }}>
            <div style={{ color: '#00ffff', fontWeight: 700, fontSize: '0.85rem', marginBottom: 12, letterSpacing: '0.05em' }}>
              🎵 ZeroxGaming Radio
            </div>

            {!hasMusic ? (
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>
                Chưa có nhạc trong playlist
              </div>
            ) : (
              <>
                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.8rem', marginBottom: 12, wordBreak: 'break-all' }}>
                  {currentVideoId ? `♪ ${currentVideoId}` : 'Không có track'}
                </div>
                
                {currentVideoId && (
                  <div style={{ marginBottom: 12, borderRadius: 8, overflow: 'hidden' }}>
                    <img
                      src={`https://img.youtube.com/vi/${currentVideoId}/mqdefault.jpg`}
                      alt="thumbnail"
                      style={{ width: '100%', borderRadius: 6 }}
                    />
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                  <button onClick={playPrev} className="btn-cyber" style={{ padding: '6px 12px', fontSize: 16 }}>⏮</button>
                  <button onClick={togglePlay} className="btn-cyber" style={{ padding: '6px 16px', fontSize: 16 }}>
                    {music.playing ? '⏸' : '▶'}
                  </button>
                  <button onClick={playNext} className="btn-cyber" style={{ padding: '6px 12px', fontSize: 16 }}>⏭</button>
                </div>

                <div style={{ marginTop: 8, color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem', textAlign: 'center' }}>
                  {music.currentIndex + 1} / {music.playlist.length}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}
