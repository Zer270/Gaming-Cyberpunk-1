import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { getCurrentUser, getSettings } from '../lib/storage';
import { logout } from '../lib/auth';

const navLinks = [
  { href: '/', label: 'Trang Chủ' },
  { href: '/bedrock', label: 'RS Bedrock' },
  { href: '/java', label: 'RS Java' },
  { href: '/boxpvp', label: 'Box PvP' },
  { href: '/patch', label: 'Patch' },
  { href: '/nopatch', label: 'No Patch' },
  { href: '/about', label: 'About' },
];

export default function Navbar() {
  const [location, navigate] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = getCurrentUser();
  const settings = getSettings();

  function handleLogout() {
    logout();
    navigate('/');
    window.location.reload();
  }

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(5, 5, 15, 0.95)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(0, 255, 255, 0.15)',
      boxShadow: '0 4px 30px rgba(0, 0, 0, 0.5)',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>
        {/* Logo */}
        <Link href="/" style={{ textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'linear-gradient(135deg, #00ffff, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1rem', fontWeight: 800, color: '#000',
              boxShadow: '0 0 15px rgba(0,255,255,0.4)',
              overflow: 'hidden',
            }}>
              {settings.heroAvatar ? (
                <img src={settings.logoText === 'ZeroxGaming' ? settings.heroAvatar : settings.heroAvatar} alt="logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : 'Z'}
            </div>
            <span className="rgb-text" style={{ fontSize: '1.2rem', fontWeight: 800, letterSpacing: '0.05em' }}>
              {settings.logoText || 'ZeroxGaming'}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }} className="hidden md:flex">
          {navLinks.map(link => (
            <Link key={link.href} href={link.href}>
              <span
                className={`nav-link ${location === link.href ? 'active' : ''}`}
                style={{ padding: '6px 12px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', display: 'block', letterSpacing: '0.03em' }}
              >
                {link.label}
              </span>
            </Link>
          ))}
        </div>

        {/* Auth + mobile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Link href="/dashboard">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <div style={{ position: 'relative' }}>
                    {user.level === 'admin' && (
                      <span className="badge-admin" style={{ position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
                        Admin
                      </span>
                    )}
                    <div style={{
                      width: 34, height: 34, borderRadius: '50%',
                      border: user.level === 'admin' ? '2px solid gold' : '2px solid rgba(0,255,255,0.5)',
                      overflow: 'hidden', background: '#111',
                      boxShadow: user.level === 'admin' ? '0 0 10px rgba(255,215,0,0.4)' : '0 0 8px rgba(0,255,255,0.3)',
                    }}>
                      {user.avatar ? (
                        <img src={user.avatar} alt={user.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00ffff', fontWeight: 800, fontSize: '0.85rem' }}>
                          {user.username[0].toUpperCase()}
                        </div>
                      )}
                    </div>
                  </div>
                  <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.85rem', fontWeight: 600 }}>
                    {user.username}
                  </span>
                </div>
              </Link>
              {user.level === 'admin' && (
                <Link href="/admin">
                  <span style={{ fontSize: '0.75rem', color: 'gold', cursor: 'pointer', border: '1px solid rgba(255,215,0,0.3)', padding: '3px 8px', borderRadius: 4 }}>
                    Admin Panel
                  </span>
                </Link>
              )}
              <button onClick={handleLogout} style={{ background: 'none', border: '1px solid rgba(255,60,60,0.4)', color: 'rgba(255,100,100,0.8)', padding: '4px 10px', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem' }}>
                Đăng xuất
              </button>
            </div>
          ) : (
            <Link href="/auth">
              <button className="btn-cyber" style={{ fontSize: '0.8rem' }}>Đăng nhập</button>
            </Link>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{ display: 'none', background: 'none', border: 'none', color: '#00ffff', fontSize: 22, cursor: 'pointer' }}
            className="mobile-menu-btn"
          >
            {mobileOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div style={{
          background: 'rgba(5, 5, 15, 0.98)',
          borderTop: '1px solid rgba(0,255,255,0.1)',
          padding: '12px 16px',
        }}>
          {navLinks.map(link => (
            <Link key={link.href} href={link.href}>
              <span
                onClick={() => setMobileOpen(false)}
                className={`nav-link ${location === link.href ? 'active' : ''}`}
                style={{ display: 'block', padding: '10px 0', fontSize: '0.9rem', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}
              >
                {link.label}
              </span>
            </Link>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .hidden.md\\:flex { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </nav>
  );
}
