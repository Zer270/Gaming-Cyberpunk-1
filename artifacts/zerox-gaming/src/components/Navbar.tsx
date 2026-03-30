import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { getCurrentUser, getSettings } from '../lib/storage';
import { logout } from '../lib/auth';

const NAV_LINKS = [
  { href: '/', label: 'Trang Chủ', icon: '⌂' },
  { href: '/bedrock', label: 'RS Bedrock', icon: '▣' },
  { href: '/java', label: 'RS Java', icon: '▤' },
  { href: '/boxpvp', label: 'Box PvP', icon: '✕' },
  { href: '/patch', label: 'MC Patch', icon: '✕' },
  { href: '/nopatch', label: 'No Patch', icon: '◈' },
  { href: '/about', label: 'About', icon: '◉' },
];

export default function Navbar() {
  const [location, navigate] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = getCurrentUser();
  const settings = getSettings();
  const isAdmin = user?.level === 'admin';

  function handleLogout() {
    logout();
    navigate('/');
    setMobileOpen(false);
    window.location.reload();
  }

  return (
    <>
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(4, 4, 12, 0.96)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>

          {/* Logo — with admin avatar if logged in as admin */}
          <Link href="/" style={{ textDecoration: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              {isAdmin && user && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0, flexShrink: 0 }}>
                  <span style={{
                    fontSize: '0.52rem', fontWeight: 800, color: 'gold',
                    letterSpacing: '0.1em', textTransform: 'uppercase',
                    textShadow: '0 0 6px rgba(255,215,0,0.8)',
                    lineHeight: 1, marginBottom: 2,
                  }}>Admin</span>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    border: '2px solid gold',
                    boxShadow: '0 0 8px rgba(255,215,0,0.5)',
                    overflow: 'hidden', background: '#111',
                  }}>
                    {user.avatar
                      ? <img src={user.avatar} alt={user.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'gold', fontWeight: 800, fontSize: '0.75rem' }}>{user.username[0]?.toUpperCase()}</div>
                    }
                  </div>
                </div>
              )}
              <span className="rgb-text" style={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '0.05em' }}>
                {settings.logoText || 'ZeroxGaming'}
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="desk-nav" style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {NAV_LINKS.map(link => (
              <Link key={link.href} href={link.href}>
                <span className={`nav-link ${location === link.href ? 'active' : ''}`} style={{
                  padding: '6px 11px', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer',
                  display: 'block', letterSpacing: '0.02em',
                }}>
                  {link.label}
                </span>
              </Link>
            ))}
          </div>

          {/* Right: user + crown + hamburger */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Desktop auth */}
            <div className="desk-auth" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {user ? (
                <>
                  <Link href={isAdmin ? '/admin' : '/dashboard'}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                      {isAdmin && (
                        <span style={{ fontSize: '1.1rem', filter: 'drop-shadow(0 0 6px gold)' }}>👑</span>
                      )}
                      <div style={{ width: 32, height: 32, borderRadius: '50%', border: isAdmin ? '2px solid gold' : '2px solid rgba(0,255,255,0.4)', overflow: 'hidden', background: '#111', boxShadow: isAdmin ? '0 0 10px rgba(255,215,0,0.4)' : 'none' }}>
                        {user.avatar ? <img src={user.avatar} alt={user.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
                          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isAdmin ? 'gold' : '#00ffff', fontWeight: 800, fontSize: '0.8rem' }}>{user.username[0]?.toUpperCase()}</div>
                        )}
                      </div>
                    </div>
                  </Link>
                  <button onClick={handleLogout} style={{ background: 'none', border: '1px solid rgba(255,60,60,0.35)', color: 'rgba(255,100,100,0.7)', padding: '4px 9px', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem' }}>
                    Đăng xuất
                  </button>
                </>
              ) : (
                <Link href="/auth">
                  <button className="btn-cyber" style={{ fontSize: '0.8rem', padding: '6px 14px' }}>Đăng nhập</button>
                </Link>
              )}
            </div>

            {/* Crown for admin (mobile, shown near hamburger) + Hamburger */}
            <div className="mob-btn" style={{ display: 'none', alignItems: 'center', gap: 4 }}>
              {isAdmin && (
                <span className="crown-anim" style={{ fontSize: '1.4rem' }}>👑</span>
              )}
              <button
                onClick={() => setMobileOpen(true)}
                style={{ background: 'none', border: 'none', color: isAdmin ? 'gold' : 'rgba(255,255,255,0.8)', fontSize: 22, cursor: 'pointer', padding: 4, textShadow: isAdmin ? '0 0 8px gold' : 'none' }}
              >
                ☰
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile full-screen overlay */}
      {mobileOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 200,
          background: 'rgba(4, 4, 12, 0.99)',
          backdropFilter: 'blur(24px)',
          display: 'flex', flexDirection: 'column',
        }}>
          {/* Header bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', height: 60, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="rgb-text" style={{ fontSize: '1rem', fontWeight: 800 }}>ZeroxGaming</span>
            </div>
            <button onClick={() => setMobileOpen(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', fontSize: 22, cursor: 'pointer' }}>✕</button>
          </div>

          {/* Nav links */}
          <div style={{ flex: 1, padding: '12px 16px', overflowY: 'auto' }}>
            {NAV_LINKS.map(link => {
              const isActive = location === link.href;
              return (
                <Link key={link.href} href={link.href}>
                  <div onClick={() => setMobileOpen(false)} style={{
                    display: 'flex', alignItems: 'center', gap: 14, padding: '15px 12px',
                    borderBottom: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer',
                    color: isActive ? 'gold' : 'rgba(255,215,0,0.55)',
                    fontWeight: isActive ? 700 : 500, fontSize: '1rem',
                    textShadow: isActive ? '0 0 10px rgba(255,215,0,0.5)' : 'none',
                  }}>
                    <span style={{ color: isActive ? 'gold' : 'rgba(255,215,0,0.3)', width: 20, textAlign: 'center' }}>{link.icon}</span>
                    {link.label}
                  </div>
                </Link>
              );
            })}
          </div>

          {/* User section at bottom */}
          {user ? (
            <div style={{ padding: '14px 16px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Link href={isAdmin ? '/admin' : '/dashboard'}>
                <div onClick={() => setMobileOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
                  <div style={{ position: 'relative' }}>
                    {isAdmin && (
                      <span style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', fontSize: '1rem', filter: 'drop-shadow(0 0 6px gold)', whiteSpace: 'nowrap' }}>👑</span>
                    )}
                    <div style={{ width: 40, height: 40, borderRadius: '50%', border: isAdmin ? '2px solid gold' : '2px solid rgba(0,255,255,0.4)', overflow: 'hidden', background: '#111', boxShadow: isAdmin ? '0 0 12px rgba(255,215,0,0.4)' : 'none' }}>
                      {user.avatar ? <img src={user.avatar} alt={user.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isAdmin ? 'gold' : '#00ffff', fontWeight: 800 }}>{user.username[0]?.toUpperCase()}</div>
                      )}
                    </div>
                  </div>
                  <span style={{ color: isAdmin ? 'gold' : 'white', fontWeight: 600, textShadow: isAdmin ? '0 0 10px rgba(255,215,0,0.5)' : 'none' }}>{user.username}</span>
                </div>
              </Link>
              <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: '#ff6464', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}>
                Đăng xuất
              </button>
            </div>
          ) : (
            <div style={{ padding: '14px 16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              <Link href="/auth">
                <button onClick={() => setMobileOpen(false)} className="btn-cyber" style={{ width: '100%' }}>Đăng nhập</button>
              </Link>
            </div>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desk-nav, .desk-auth { display: none !important; }
          .mob-btn { display: flex !important; }
        }
      `}</style>
    </>
  );
}
