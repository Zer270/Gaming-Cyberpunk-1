import { Link } from 'wouter';
import { useState, useEffect } from 'react';
import { getSettings, getBedrockPacks, getJavaPacks, getPatches, getUsers } from '../lib/storage';

const SECTIONS = [
  { href: '/bedrock', label: 'RS Bedrock', desc: 'Pack tối ưu Bedrock Edition', icon: '▣', colorKey: 'bedrock', defaultColor: '#00ff88' },
  { href: '/java', label: 'RS Java', desc: 'Texture Pack Java chuyên PvP', icon: '▤', colorKey: 'java', defaultColor: '#8b5cf6' },
  { href: '/boxpvp', label: 'Box PvP', desc: 'Bảng xếp hạng PvP & Chat', icon: '✕', colorKey: 'boxpvp', defaultColor: '#00ffff' },
  { href: '/patch', label: 'MC Patch', desc: 'Patch tối ưu FPS & Performance', icon: '✕', colorKey: 'patch', defaultColor: '#ff6b00' },
  { href: '/nopatch', label: 'No Patch', desc: 'Vanilla & Vanilla Optimized', icon: '◈', colorKey: 'nopatch', defaultColor: '#ffd700' },
  { href: '/about', label: 'About', desc: 'Thông tin về ZeroxGaming', icon: '◉', colorKey: 'about', defaultColor: '#ff00ff' },
];

export default function Home() {
  const [settings, setSettings] = useState(getSettings());
  const [stats, setStats] = useState({ packs: 0, members: 0, bedrockDl: 0, javaDl: 0 });

  useEffect(() => {
    const s = getSettings();
    setSettings(s);
    const bedrockPacks = getBedrockPacks();
    const javaPacks = getJavaPacks();
    const patches = getPatches();
    const users = getUsers();
    setStats({
      packs: bedrockPacks.length + javaPacks.length + patches.length,
      members: Math.max(0, users.length - 1),
      bedrockDl: bedrockPacks.reduce((s, p) => s + (p.downloads || 0), 0),
      javaDl: javaPacks.reduce((s, p) => s + (p.downloads || 0), 0),
    });
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="hero-bg" style={{ padding: 'clamp(48px,8vw,80px) 20px clamp(40px,6vw,60px)', textAlign: 'center', position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,255,0.025) 1px, transparent 1px)', backgroundSize: '60px 60px', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 600, margin: '0 auto' }}>

          {/* Avatar with glow ring */}
          <div className="float-anim" style={{ display: 'inline-block', marginBottom: 20 }}>
            <div style={{ position: 'relative', width: 110, height: 110, margin: '0 auto' }}>
              <div style={{
                width: 110, height: 110, borderRadius: '50%',
                border: '3px solid #00ffff',
                boxShadow: '0 0 0 6px rgba(0,255,255,0.1), 0 0 40px rgba(0,255,255,0.3)',
                overflow: 'hidden', background: '#0a0a14',
              }}>
                <img
                  src={settings.heroAvatar || ''}
                  alt="ZeroxGaming"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={e => {
                    const el = e.target as HTMLImageElement;
                    el.style.display = 'none';
                    const p = el.parentElement;
                    if (p) p.innerHTML = '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:2.8rem;color:#00ffff;font-weight:800;background:linear-gradient(135deg,rgba(0,255,255,0.1),rgba(139,92,246,0.1))">Z</div>';
                  }}
                />
              </div>
              {/* Discord badge */}
              {settings.discord && (
                <a href={settings.discord} target="_blank" rel="noopener noreferrer" style={{ position: 'absolute', bottom: 0, right: 0, textDecoration: 'none' }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#5865F2', border: '2px solid #0a0a14', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>
                  </div>
                </a>
              )}
            </div>
          </div>

          <h1 className="rgb-text" style={{ fontSize: 'clamp(2.2rem,6vw,3.2rem)', fontWeight: 800, marginBottom: 10, letterSpacing: '0.03em' }}>
            ZeroxGaming
          </h1>

          <div style={{ color: '#00ffff', fontWeight: 700, fontSize: '0.95rem', marginBottom: 12, letterSpacing: '0.08em' }}>
            🎮 Professional Minecraft PvP Player
          </div>

          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: 28 }}>
            {settings.heroBio || 'Chia sẻ Resource Pack, Texture Pack, MC Patch tối ưu FPS và bảng xếp hạng PvP miễn phí cho cộng đồng Minecraft Việt Nam.'}
          </p>

          {/* Social */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 28 }}>
            {settings.discord && (
              <a href={settings.discord} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'rgba(88,101,242,0.15)', border: '2px solid rgba(88,101,242,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s', cursor: 'pointer' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 16px rgba(88,101,242,0.5)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="#5865F2"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>
                </div>
              </a>
            )}
            {settings.youtube && (
              <a href={settings.youtube} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'rgba(255,0,0,0.1)', border: '2px solid rgba(255,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s', cursor: 'pointer' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 16px rgba(255,0,0,0.4)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="#FF0000"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                </div>
              </a>
            )}
            {settings.tiktok && (
              <a href={settings.tiktok} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', border: '2px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s', cursor: 'pointer' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 16px rgba(0,255,255,0.3)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.72a8.18 8.18 0 004.78 1.52V6.8a4.85 4.85 0 01-1.01-.11z"/></svg>
                </div>
              </a>
            )}
          </div>

          {/* CTA Buttons */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/bedrock">
              <button className="btn-cyber" style={{ padding: '10px 24px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>↓</span> Tải Pack Ngay
              </button>
            </Link>
            <Link href="/boxpvp">
              <button style={{ padding: '10px 24px', fontSize: '0.9rem', background: 'transparent', border: '1px solid rgba(0,255,255,0.3)', color: 'rgba(255,255,255,0.7)', borderRadius: 4, cursor: 'pointer', fontWeight: 600, letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: 8 }}>
                ✕ Box PvP
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Section cards */}
      <section style={{ maxWidth: 700, margin: '0 auto', padding: '40px 16px' }}>
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <div style={{ color: 'rgba(0,255,255,0.6)', fontSize: '0.8rem', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>↓</div>
          <h2 style={{ color: 'white', fontSize: '1.6rem', fontWeight: 800, marginBottom: 6 }}>
            Khám Phá <span style={{ color: '#00ffff' }}>ZeroxGaming</span>
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem' }}>
            Tất cả resource, công cụ và tính năng cho game thủ Minecraft
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 24 }}>
          {SECTIONS.map(sec => {
            const color = settings.sectionColors?.[sec.colorKey as keyof typeof settings.sectionColors] || sec.defaultColor;
            return (
              <Link key={sec.href} href={sec.href}>
                <div className="card-cyber" style={{
                  padding: '18px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 16,
                  borderColor: 'rgba(255,255,255,0.08)',
                  transition: 'all 0.25s',
                }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLDivElement;
                    el.style.borderColor = `${color}60`;
                    el.style.background = `rgba(${hexToRgb(color)},0.05)`;
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLDivElement;
                    el.style.borderColor = 'rgba(255,255,255,0.08)';
                    el.style.background = '';
                  }}
                >
                  <div style={{
                    width: 44, height: 44, borderRadius: 10, flexShrink: 0,
                    background: `${color}18`,
                    border: `1px solid ${color}40`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.3rem', color: color,
                  }}>
                    {sec.icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: 'white', fontWeight: 700, fontSize: '1rem', marginBottom: 2 }}>{sec.label}</div>
                    <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem' }}>{sec.desc}</div>
                  </div>
                  <div style={{ color: color, fontSize: '0.8rem', fontWeight: 600 }}>Xem ngay →</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '0,255,255';
  return `${parseInt(result[1], 16)},${parseInt(result[2], 16)},${parseInt(result[3], 16)}`;
}
