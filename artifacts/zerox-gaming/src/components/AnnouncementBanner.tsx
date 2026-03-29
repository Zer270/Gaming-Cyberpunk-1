import { useState, useEffect } from 'react';
import { getAnnouncement } from '../lib/storage';

export default function AnnouncementBanner() {
  const [ann, setAnn] = useState(getAnnouncement());
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setAnn(getAnnouncement());
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  if (!ann.active || !ann.text || closed) return null;

  return (
    <div className="announcement-banner" style={{ position: 'relative', zIndex: 99 }}>
      <span style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.9)' }}>
        📢 <strong style={{ color: '#00ffff' }}>Thông báo:</strong> {ann.text}
      </span>
      <button
        onClick={() => setClosed(true)}
        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: 18 }}
      >
        ✕
      </button>
    </div>
  );
}
