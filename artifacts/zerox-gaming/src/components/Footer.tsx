import { Link, useLocation } from 'wouter';
import { getSettings } from '../lib/storage';

const NAV_LINKS = [
  [
    { href: '/', label: 'Trang Chủ' },
    { href: '/java', label: 'RS Java' },
    { href: '/patch', label: 'MC Patch' },
  ],
  [
    { href: '/bedrock', label: 'RS Bedrock' },
    { href: '/boxpvp', label: 'Box PvP' },
    { href: '/about', label: 'About' },
  ],
];

export default function Footer() {
  const [location] = useLocation();
  const settings = getSettings();

  return (
    <footer style={{
      marginTop: 40,
      background: 'rgba(4, 4, 12, 0.98)',
      borderTop: '1px solid rgba(255,255,255,0.07)',
      padding: '36px 20px 20px',
    }}>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', overflow: 'hidden', border: '2px solid rgba(0,255,255,0.4)', background: '#0a0a14', flexShrink: 0 }}>
            {settings.heroAvatar ? (
              <img src={settings.heroAvatar} alt="ZeroxGaming" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00ffff', fontWeight: 800, fontSize: '1.1rem' }}>Z</div>
            )}
          </div>
          <span className="rgb-text" style={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '0.05em' }}>ZeroxGaming</span>
        </div>
        <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem', lineHeight: 1.6, marginBottom: 28, maxWidth: 380 }}>
          Website cá nhân gaming của ZeroxGaming. Chia sẻ pack, patch và kiến thức PvP Minecraft miễn phí cho cộng đồng.
        </p>

        {/* Navigation */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ color: '#00ffff', fontWeight: 800, fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 14 }}>
            NAVIGATION
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 24px' }}>
            {NAV_LINKS.flat().map(link => (
              <Link key={link.href} href={link.href}>
                <span style={{
                  display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer',
                  color: location === link.href ? '#00ffff' : 'rgba(255,255,255,0.55)',
                  fontSize: '0.85rem', fontWeight: location === link.href ? 700 : 500,
                  padding: '3px 0',
                  transition: 'color 0.2s',
                }}>
                  <span style={{ color: location === link.href ? '#00ffff' : 'rgba(255,255,255,0.3)' }}>›</span>
                  {link.label}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Social */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ color: '#00ffff', fontWeight: 800, fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 14 }}>
            SOCIAL
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {settings.discord && (
              <a href={settings.discord} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10, background: 'rgba(88,101,242,0.15)',
                  border: '1px solid rgba(88,101,242,0.4)', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s',
                }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 14px rgba(88,101,242,0.5)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#5865F2"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>
                </div>
              </a>
            )}
            {settings.youtube && (
              <a href={settings.youtube} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10, background: 'rgba(255,0,0,0.1)',
                  border: '1px solid rgba(255,0,0,0.3)', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s',
                }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 14px rgba(255,0,0,0.4)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#FF0000"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                </div>
              </a>
            )}
            {settings.tiktok && (
              <a href={settings.tiktok} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10, background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s',
                }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 14px rgba(0,255,255,0.3)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.72a8.18 8.18 0 004.78 1.52V6.8a4.85 4.85 0 01-1.01-.11z"/></svg>
                </div>
              </a>
            )}
          </div>
        </div>

        {/* Divider + Copyright */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 20, textAlign: 'center' }}>
          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.78rem', marginBottom: 4 }}>
            © 2024 ZeroxGaming. All rights reserved.
          </div>
          <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.75rem' }}>
            Made with ❤️ for the Minecraft community
          </div>
        </div>
      </div>
    </footer>
  );
}
