import { useState, useEffect } from 'react';
import { getSettings } from '../lib/storage';

export default function About() {
  const [settings, setSettings] = useState(getSettings());

  useEffect(() => { setSettings(getSettings()); }, []);

  const { aboutContent, heroAvatar } = settings;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 16px' }}>
      <div className="section-header">
        <h2>ABOUT</h2>
        <div className="section-header-line" />
      </div>

      {/* Bio section */}
      <div className="card-cyber" style={{ padding: 32, marginBottom: 32, display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flexShrink: 0 }}>
          <div style={{
            width: 120, height: 120, borderRadius: '50%',
            border: '3px solid transparent',
            background: 'linear-gradient(rgba(10,10,20,1), rgba(10,10,20,1)) padding-box, linear-gradient(135deg, #00ffff, #8b5cf6, #ff00ff) border-box',
            boxShadow: '0 0 25px rgba(0,255,255,0.3)',
            overflow: 'hidden',
          }}>
            <img
              src={heroAvatar || '/images/hero-avatar.png'}
              alt="ZeroxGaming"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div className="rgb-text" style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 8 }}>ZeroxGaming</div>
          <div style={{ color: 'rgba(0,255,255,0.7)', fontSize: '0.9rem', marginBottom: 16, letterSpacing: '0.05em' }}>
            {settings.heroBio}
          </div>
          <p style={{ color: 'rgba(255,255,255,0.65)', lineHeight: 1.8, fontSize: '0.95rem' }}>
            {aboutContent?.bio || 'ZeroxGaming là một game thủ Minecraft chuyên nghiệp.'}
          </p>
        </div>
      </div>

      {/* Achievements */}
      <div style={{ marginBottom: 32 }}>
        <h3 style={{ color: '#8b5cf6', fontWeight: 700, fontSize: '1.3rem', marginBottom: 20, letterSpacing: '0.05em' }}>
          🏆 THÀNH TÍCH NỔI BẬT
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
          {(aboutContent?.achievements || []).map((ach, idx) => (
            <div key={idx} className="card-cyber" style={{ padding: 20, textAlign: 'center', borderColor: 'rgba(139,92,246,0.25)' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>{ach.icon}</div>
              <div style={{ color: '#8b5cf6', fontWeight: 700, marginBottom: 6, fontSize: '0.95rem' }}>{ach.title}</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', lineHeight: 1.5 }}>{ach.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Social */}
      <div className="card-cyber" style={{ padding: 24, textAlign: 'center' }}>
        <h3 style={{ color: '#00ffff', fontWeight: 700, marginBottom: 16, letterSpacing: '0.05em' }}>📡 KẾT NỐI VỚI TÔI</h3>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          {settings.discord && (
            <a href={settings.discord} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
              <button className="btn-cyber">💬 Discord</button>
            </a>
          )}
          {settings.youtube && (
            <a href={settings.youtube} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
              <button className="btn-cyber">▶ YouTube</button>
            </a>
          )}
          {settings.tiktok && (
            <a href={settings.tiktok} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
              <button className="btn-cyber">🎵 TikTok</button>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
