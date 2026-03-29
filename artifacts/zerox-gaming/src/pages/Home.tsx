import { Link } from 'wouter';
import { useState, useEffect } from 'react';
import { getSettings, getBedrockPacks, getJavaPacks, getPatches, getUsers, getPvpPlayers } from '../lib/storage';

export default function Home() {
  const [settings, setSettings] = useState(getSettings());
  const [stats, setStats] = useState({ packs: 0, members: 0, downloads: 0 });

  useEffect(() => {
    const s = getSettings();
    setSettings(s);
    const bedrockPacks = getBedrockPacks();
    const javaPacks = getJavaPacks();
    const patches = getPatches();
    const users = getUsers();
    const totalDownloads = [...bedrockPacks, ...javaPacks, ...patches].reduce((sum, p) => sum + (p.downloads || 0), 0);
    setStats({
      packs: bedrockPacks.length + javaPacks.length + patches.length,
      members: users.length,
      downloads: totalDownloads,
    });
  }, []);

  const sections = [
    { href: '/bedrock', label: 'RS Pack Bedrock', icon: '📦', desc: 'Resource Pack cho Bedrock Edition', color: settings.sectionColors?.bedrock || '#00ffff' },
    { href: '/java', label: 'RS Java', icon: '☕', desc: 'Texture Pack cho Java Edition', color: settings.sectionColors?.java || '#8b5cf6' },
    { href: '/boxpvp', label: 'Box PvP', icon: '⚔️', desc: 'Bảng xếp hạng Sword & Crystal PvP', color: settings.sectionColors?.boxpvp || '#ff6b00' },
    { href: '/patch', label: 'Minecraft Patch', icon: '🔧', desc: 'FPS & PvP Patch chuyên nghiệp', color: settings.sectionColors?.patch || '#00ff88' },
    { href: '/nopatch', label: 'No Patch', icon: '🎮', desc: 'Vanilla Minecraft nguyên bản', color: settings.sectionColors?.nopatch || '#ffd700' },
    { href: '/about', label: 'About', icon: '👤', desc: 'Thông tin về ZeroxGaming', color: '#ff00ff' },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-bg" style={{ padding: '80px 16px 60px', textAlign: 'center', position: 'relative' }}>
        {/* Decorative grid lines */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,255,0.03) 1px, transparent 1px)', backgroundSize: '50px 50px', pointerEvents: 'none' }} />
        
        <div style={{ position: 'relative', zIndex: 2 }}>
          {/* Avatar */}
          <div className="float-anim" style={{ display: 'inline-block', marginBottom: 24 }}>
            <div style={{
              width: 140, height: 140, borderRadius: '50%', margin: '0 auto',
              border: '3px solid transparent',
              background: 'linear-gradient(rgba(10,10,20,1), rgba(10,10,20,1)) padding-box, linear-gradient(135deg, #00ffff, #8b5cf6, #ff00ff) border-box',
              boxShadow: '0 0 30px rgba(0,255,255,0.3), 0 0 60px rgba(139,92,246,0.2)',
              overflow: 'hidden',
              position: 'relative',
            }}>
              <img
                src={settings.heroAvatar || '/images/hero-avatar.png'}
                alt="ZeroxGaming"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={e => {
                  (e.target as HTMLImageElement).style.display = 'none';
                  const parent = (e.target as HTMLImageElement).parentElement;
                  if (parent) {
                    parent.innerHTML = '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:3rem;background:linear-gradient(135deg,rgba(0,255,255,0.2),rgba(139,92,246,0.2))">Z</div>';
                  }
                }}
              />
            </div>
          </div>

          {/* Name */}
          <h1 className="rgb-text" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800, marginBottom: 12, letterSpacing: '0.05em' }}>
            ZeroxGaming
          </h1>

          {/* Bio */}
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '1.1rem', marginBottom: 32, letterSpacing: '0.05em' }}>
            {settings.heroBio || 'Game thủ chuyên nghiệp | Minecraft PvP Specialist'}
          </p>

          {/* Stats */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 'clamp(16px, 4vw, 48px)', marginBottom: 40, flexWrap: 'wrap' }}>
            {[
              { label: 'Resource Packs', value: stats.packs + '+' },
              { label: 'Members', value: stats.members + '+' },
              { label: 'Total Downloads', value: stats.downloads.toLocaleString() + '+' },
            ].map(s => (
              <div key={s.label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 800, color: '#00ffff', textShadow: '0 0 20px rgba(0,255,255,0.5)' }}>
                  {s.value}
                </div>
                <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          {/* Social Links */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 48 }}>
            {settings.discord && (
              <a href={settings.discord} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <button className="btn-cyber" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>
                  Discord
                </button>
              </a>
            )}
            {settings.youtube && (
              <a href={settings.youtube} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <button className="btn-cyber" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                  YouTube
                </button>
              </a>
            )}
            {settings.tiktok && (
              <a href={settings.tiktok} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <button className="btn-cyber" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.72a8.18 8.18 0 004.78 1.52V6.8a4.85 4.85 0 01-1.01-.11z"/></svg>
                  TikTok
                </button>
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="section-divider" />

      {/* Quick Access Sections */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 16px' }}>
        <div className="section-header" style={{ justifyContent: 'center', marginBottom: 32 }}>
          <div style={{ flex: 0, textAlign: 'center' }}>
            <h2 style={{ color: '#00ffff', fontSize: '1.8rem', fontWeight: 800, letterSpacing: '0.05em', textShadow: '0 0 20px rgba(0,255,255,0.4)' }}>
              KHÁM PHÁ NGAY
            </h2>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {sections.map(sec => (
            <Link key={sec.href} href={sec.href}>
              <div
                className="card-cyber"
                style={{
                  padding: 24, cursor: 'pointer',
                  borderColor: `${sec.color}30`,
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = sec.color;
                  (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 20px ${sec.color}30`;
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = `${sec.color}30`;
                  (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
                }}
              >
                <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>{sec.icon}</div>
                <h3 style={{ color: sec.color, fontWeight: 800, fontSize: '1.1rem', marginBottom: 8, letterSpacing: '0.05em' }}>
                  {sec.label}
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>
                  {sec.desc}
                </p>
                <div style={{ marginTop: 16, color: sec.color, fontSize: '0.8rem', fontWeight: 600 }}>
                  Xem ngay →
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
