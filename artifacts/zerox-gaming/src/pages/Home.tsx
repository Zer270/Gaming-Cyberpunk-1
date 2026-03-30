import { Link } from 'wouter';
import { useState, useEffect, useRef } from 'react';
import { getSettings, saveSettings, getBedrockPacks, getJavaPacks, getPatches, getUsers } from '../lib/storage';
import { isEditMode, onEditModeChange } from '../lib/editMode';

const DEFAULT_SECTIONS = [
  { href: '/bedrock', label: 'RS Bedrock', desc: 'Pack tối ưu Bedrock Edition', icon: '▣', colorKey: 'bedrock', defaultColor: '#00ff88' },
  { href: '/java', label: 'RS Java', desc: 'Texture Pack Java chuyên PvP', icon: '▤', colorKey: 'java', defaultColor: '#8b5cf6' },
  { href: '/boxpvp', label: 'Box PvP', desc: 'Bảng xếp hạng PvP & Chat', icon: '✕', colorKey: 'boxpvp', defaultColor: '#00ffff' },
  { href: '/patch', label: 'MC Patch', desc: 'Patch tối ưu FPS & Performance', icon: '✕', colorKey: 'patch', defaultColor: '#ff6b00' },
  { href: '/nopatch', label: 'No Patch', desc: 'Vanilla & Vanilla Optimized', icon: '◈', colorKey: 'nopatch', defaultColor: '#ffd700' },
  { href: '/about', label: 'About', desc: 'Thông tin về ZeroxGaming', icon: '◉', colorKey: 'about', defaultColor: '#ff00ff' },
];

function InlineText({
  value, onSave, editMode, multiline = false, style = {},
}: {
  value: string; onSave: (v: string) => void; editMode: boolean; multiline?: boolean; style?: React.CSSProperties;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const ref = useRef<HTMLTextAreaElement & HTMLInputElement>(null);

  useEffect(() => { setDraft(value); }, [value]);
  useEffect(() => { if (editing && ref.current) ref.current.focus(); }, [editing]);

  if (!editMode) return <span style={style}>{value}</span>;

  if (editing) {
    const commonStyle: React.CSSProperties = {
      background: 'rgba(255,215,0,0.07)',
      border: '1px solid rgba(255,215,0,0.5)',
      borderRadius: 4, color: 'inherit',
      fontSize: 'inherit', fontWeight: 'inherit',
      fontFamily: 'inherit', lineHeight: 'inherit',
      outline: 'none', padding: '2px 6px',
      width: '100%', resize: 'none',
      ...style,
    };
    const save = () => { onSave(draft); setEditing(false); };
    const key = (e: React.KeyboardEvent) => {
      if (!multiline && e.key === 'Enter') save();
      if (e.key === 'Escape') { setDraft(value); setEditing(false); }
    };
    if (multiline) {
      return <textarea ref={ref as React.RefObject<HTMLTextAreaElement>} rows={3} value={draft} onChange={e => setDraft(e.target.value)} onBlur={save} onKeyDown={key} style={commonStyle} />;
    }
    return <input ref={ref as React.RefObject<HTMLInputElement>} value={draft} onChange={e => setDraft(e.target.value)} onBlur={save} onKeyDown={key} style={commonStyle} />;
  }

  return (
    <span
      style={{
        ...style, cursor: 'text', position: 'relative',
        outline: '1px dashed rgba(255,215,0,0.35)',
        borderRadius: 3, padding: '1px 4px',
        transition: 'outline-color 0.2s',
      }}
      title="Click để chỉnh sửa"
      onClick={() => setEditing(true)}
    >
      {value || <span style={{ color: 'rgba(255,255,255,0.3)', fontStyle: 'italic' }}>Click để nhập...</span>}
      <span style={{ position: 'absolute', top: -8, right: -8, fontSize: '0.6rem', background: 'gold', color: '#000', borderRadius: 2, padding: '1px 3px', fontWeight: 700 }}>✏</span>
    </span>
  );
}

export default function Home() {
  const [settings, setSettings] = useState(getSettings());
  const [editModeOn, setEditModeOn] = useState(isEditMode());
  const [sections, setSections] = useState(() => {
    const saved = getSettings().sectionDescs;
    return DEFAULT_SECTIONS.map(s => ({ ...s, desc: saved?.[s.colorKey] || s.desc }));
  });
  const [stats, setStats] = useState({ packs: 0, members: 0, bedrockDl: 0, javaDl: 0 });

  useEffect(() => {
    return onEditModeChange(val => {
      setEditModeOn(val);
      setSettings(getSettings());
    });
  }, []);

  useEffect(() => {
    const s = getSettings();
    setSettings(s);
    const saved = s.sectionDescs;
    setSections(DEFAULT_SECTIONS.map(sec => ({ ...sec, desc: saved?.[sec.colorKey] || sec.desc })));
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

  function saveField(field: string, value: string) {
    const s = getSettings();
    (s as Record<string, unknown>)[field] = value;
    saveSettings(s);
    setSettings({ ...s });
  }

  function saveSectionDesc(colorKey: string, value: string) {
    const s = getSettings();
    s.sectionDescs = { ...(s.sectionDescs || {}), [colorKey]: value };
    saveSettings(s);
    setSections(prev => prev.map(sec => sec.colorKey === colorKey ? { ...sec, desc: value } : sec));
  }

  return (
    <div>
      {editModeOn && (
        <div style={{
          position: 'fixed', top: 68, left: 0, right: 0, zIndex: 90,
          background: 'rgba(255,215,0,0.08)',
          borderBottom: '1px solid rgba(255,215,0,0.25)',
          padding: '6px 16px',
          textAlign: 'center',
          fontSize: '0.75rem',
          color: 'rgba(255,215,0,0.7)',
          fontWeight: 600,
          backdropFilter: 'blur(8px)',
          letterSpacing: '0.04em',
        }}>
          ✏️ EDIT MODE — Click vào bất kỳ nội dung nào để sửa trực tiếp • Enter để lưu • Esc để hủy
        </div>
      )}

      {/* Hero */}
      <section className="hero-bg" style={{ padding: `${editModeOn ? 'clamp(68px,9vw,90px)' : 'clamp(48px,8vw,80px)'} 20px clamp(40px,6vw,60px)`, textAlign: 'center', position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,255,0.025) 1px, transparent 1px)', backgroundSize: '60px 60px', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 600, margin: '0 auto' }}>

          {/* Avatar with rotating rings */}
          <div className="float-anim" style={{ display: 'inline-block', marginBottom: 20 }}>
            <div style={{ position: 'relative', width: 130, height: 130, margin: '0 auto' }}>
              {/* Outer rotating ring */}
              <div style={{
                position: 'absolute', inset: -8,
                borderRadius: '50%',
                border: '2px solid transparent',
                borderTopColor: '#00ffff',
                borderRightColor: 'rgba(0,255,255,0.2)',
                animation: 'spin-ring 3s linear infinite',
              }} />
              {/* Middle counter-rotating ring */}
              <div style={{
                position: 'absolute', inset: -4,
                borderRadius: '50%',
                border: '1.5px solid transparent',
                borderBottomColor: '#bf5fff',
                borderLeftColor: 'rgba(191,95,255,0.2)',
                animation: 'spin-ring 2s linear infinite reverse',
              }} />
              {/* Glow pulse */}
              <div style={{
                position: 'absolute', inset: 0, borderRadius: '50%',
                boxShadow: '0 0 24px rgba(0,255,255,0.35), 0 0 50px rgba(0,255,255,0.1)',
                animation: 'pulse-avatar 2.5s ease-in-out infinite',
              }} />
              <div style={{
                width: 130, height: 130, borderRadius: '50%',
                border: editModeOn ? '3px solid gold' : '3px solid #00ffff',
                overflow: 'hidden', background: '#0a0a14',
                position: 'relative', zIndex: 1,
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
            </div>
          </div>

          <h1 className="rgb-text" style={{ fontSize: 'clamp(2.2rem,6vw,3.2rem)', fontWeight: 800, marginBottom: 10, letterSpacing: '0.03em' }}>
            ZeroxGaming
          </h1>

          <div style={{ color: '#00ffff', fontWeight: 700, fontSize: '0.95rem', marginBottom: 12, letterSpacing: '0.08em' }}>
            🎮{' '}
            <InlineText
              value={settings.heroTitle || 'Professional Minecraft PvP Player'}
              onSave={v => saveField('heroTitle', v)}
              editMode={editModeOn}
              style={{ color: '#00ffff', fontWeight: 700, fontSize: '0.95rem', letterSpacing: '0.08em' }}
            />
          </div>

          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: 28 }}>
            <InlineText
              value={settings.heroBio || 'Chia sẻ Resource Pack, Texture Pack, MC Patch tối ưu FPS và bảng xếp hạng PvP miễn phí cho cộng đồng Minecraft Việt Nam.'}
              onSave={v => saveField('heroBio', v)}
              editMode={editModeOn}
              multiline
              style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.9rem', lineHeight: 1.7 }}
            />
          </p>

          {/* Social — squircle app-icon style */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginBottom: 28 }}>
            {settings.discord && (
              <a href={settings.discord} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(88,101,242,0.12)', border: '1.5px solid rgba(88,101,242,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.25s', cursor: 'pointer', boxShadow: '0 0 10px rgba(88,101,242,0.2)' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.08)'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 20px rgba(88,101,242,0.5)'; (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(88,101,242,0.9)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'scale(1)'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 10px rgba(88,101,242,0.2)'; (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(88,101,242,0.5)'; }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="#5865F2"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>
                </div>
              </a>
            )}
            {settings.youtube && (
              <a href={settings.youtube} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(255,0,0,0.08)', border: '1.5px solid rgba(255,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.25s', cursor: 'pointer', boxShadow: '0 0 10px rgba(255,0,0,0.15)' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.08)'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 20px rgba(255,0,0,0.45)'; (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,0,0,0.9)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'scale(1)'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 10px rgba(255,0,0,0.15)'; (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,0,0,0.45)'; }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="#FF0000"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                </div>
              </a>
            )}
            {settings.tiktok && (
              <a href={settings.tiktok} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(255,255,255,0.04)', border: '1.5px solid rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.25s', cursor: 'pointer', boxShadow: '0 0 8px rgba(0,0,0,0.3)' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.08)'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 18px rgba(0,242,234,0.3)'; (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.45)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'scale(1)'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 8px rgba(0,0,0,0.3)'; (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.18)'; }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.72a8.18 8.18 0 004.78 1.52V6.8a4.85 4.85 0 01-1.01-.11z"/></svg>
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
            Khám Phá <span className="rgb-text">ZeroxGaming</span>
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem' }}>
            Tất cả resource, công cụ và tính năng cho game thủ Minecraft
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 24 }}>
          {sections.map(sec => {
            const color = settings.sectionColors?.[sec.colorKey as keyof typeof settings.sectionColors] || sec.defaultColor;
            return (
              <div key={sec.href} style={{ position: 'relative' }}>
                <Link href={editModeOn ? '#' : sec.href}>
                  <div className="card-cyber" style={{
                    padding: '18px 20px', cursor: editModeOn ? 'default' : 'pointer',
                    display: 'flex', alignItems: 'center', gap: 16,
                    borderColor: editModeOn ? 'rgba(255,215,0,0.15)' : 'rgba(255,255,255,0.08)',
                    transition: 'all 0.25s',
                    outline: editModeOn ? '1px dashed rgba(255,215,0,0.2)' : 'none',
                  }}
                    onMouseEnter={e => {
                      if (editModeOn) return;
                      const el = e.currentTarget as HTMLDivElement;
                      el.style.borderColor = `${color}60`;
                      el.style.background = `rgba(${hexToRgb(color)},0.05)`;
                    }}
                    onMouseLeave={e => {
                      if (editModeOn) return;
                      const el = e.currentTarget as HTMLDivElement;
                      el.style.borderColor = 'rgba(255,255,255,0.08)';
                      el.style.background = '';
                    }}
                  >
                    <div style={{
                      width: 44, height: 44, borderRadius: 10, flexShrink: 0,
                      background: `${color}18`, border: `1px solid ${color}40`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '1.3rem', color: color,
                    }}>
                      {sec.icon}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ color: 'white', fontWeight: 700, fontSize: '1rem', marginBottom: 2 }}>{sec.label}</div>
                      <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem' }}>
                        <InlineText
                          value={sec.desc}
                          onSave={v => saveSectionDesc(sec.colorKey, v)}
                          editMode={editModeOn}
                          style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem' }}
                        />
                      </div>
                    </div>
                    {!editModeOn && (
                      <div style={{ color: color, fontSize: '0.8rem', fontWeight: 600 }}>Xem ngay →</div>
                    )}
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      <style>{`
        @keyframes pulse-gold {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 1; }
        }
        @keyframes spin-ring {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse-avatar {
          0%, 100% { box-shadow: 0 0 20px rgba(0,255,255,0.3), 0 0 40px rgba(0,255,255,0.08); }
          50% { box-shadow: 0 0 35px rgba(0,255,255,0.55), 0 0 70px rgba(0,255,255,0.18); }
        }
      `}</style>
    </div>
  );
}

function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '0,255,255';
  return `${parseInt(result[1], 16)},${parseInt(result[2], 16)},${parseInt(result[3], 16)}`;
}
