import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { getCurrentUser, getUsers, saveUsers, getPvpPlayers, getBedrockPacks, getJavaPacks, getPatches } from '../lib/storage';
import { updateCurrentUser } from '../lib/auth';

export default function Dashboard() {
  const [, navigate] = useLocation();
  const [user, setUser] = useState(getCurrentUser());
  const [avatarInput, setAvatarInput] = useState('');
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState<'profile' | 'pvp' | 'packs'>('profile');

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    setAvatarInput(user.avatar || '');
  }, []);

  function saveAvatar() {
    const updated = updateCurrentUser({ avatar: avatarInput });
    if (updated) { setUser(updated); setMsg('Cập nhật avatar thành công!'); setTimeout(() => setMsg(''), 3000); }
  }

  function savePassword() {
    if (!user) return;
    if (pwForm.current !== user.password) { setMsg('Mật khẩu hiện tại không đúng'); return; }
    if (pwForm.newPw.length < 6) { setMsg('Mật khẩu mới phải có ít nhất 6 ký tự'); return; }
    if (pwForm.newPw !== pwForm.confirm) { setMsg('Mật khẩu mới không khớp'); return; }
    const updated = updateCurrentUser({ password: pwForm.newPw });
    if (updated) { setUser(updated); setMsg('Đổi mật khẩu thành công!'); setPwForm({ current: '', newPw: '', confirm: '' }); setTimeout(() => setMsg(''), 3000); }
  }

  if (!user) return null;

  const pvpPlayers = getPvpPlayers().filter(p => p.username === user.username || p.userId === user.id);
  const myPvpPlayer = pvpPlayers[0];

  const bedrockPacks = getBedrockPacks();
  const javaPacks = getJavaPacks();
  const patches = getPatches();

  const RANK_COLORS: Record<string, string> = { bronze: '#cd7f32', silver: '#c0c0c0', platinum: '#00ffff', diamond: '#4fc3f7', pro: 'gold' };
  const RANK_LABELS: Record<string, string> = { bronze: '🥉 Đồng', silver: '🥈 Bạc', platinum: '💎 Bạch Kim', diamond: '💍 Kim Cương', pro: '⭐ Pro' };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 16px' }}>
      {/* Profile header */}
      <div className="card-cyber" style={{ padding: 28, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            {user.level === 'admin' && (
              <span className="badge-admin" style={{ position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
                Admin
              </span>
            )}
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              border: user.level === 'admin' ? '3px solid gold' : '3px solid rgba(0,255,255,0.5)',
              overflow: 'hidden', background: '#111',
              boxShadow: user.level === 'admin' ? '0 0 20px rgba(255,215,0,0.3)' : '0 0 15px rgba(0,255,255,0.2)',
            }}>
              {user.avatar ? (
                <img src={user.avatar} alt={user.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', color: '#00ffff', fontWeight: 800 }}>
                  {user.username[0].toUpperCase()}
                </div>
              )}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white', marginBottom: 4 }}>{user.username}</div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem', marginBottom: 8 }}>{user.email}</div>
            <span className={user.level === 'admin' ? 'badge-admin' : 'badge-member'}>
              {user.level === 'admin' ? 'Admin' : user.level === 'vip' ? 'VIP' : user.level === 'pro' ? 'Pro' : 'Member'}
            </span>
          </div>
          {myPvpPlayer && (
            <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
              <div style={{ color: RANK_COLORS[myPvpPlayer.rank] || '#00ffff', fontWeight: 700, fontSize: '1.1rem' }}>
                {RANK_LABELS[myPvpPlayer.rank] || myPvpPlayer.rank}
              </div>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>{myPvpPlayer.points} điểm PvP</div>
            </div>
          )}
        </div>
      </div>

      {msg && (
        <div style={{ padding: '10px 16px', background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.3)', color: '#00ff88', borderRadius: 6, marginBottom: 16 }}>
          ✓ {msg}
        </div>
      )}

      {/* Tabs */}
      <div className="tabs-cyber">
        <button className={`tab-btn ${tab === 'profile' ? 'active' : ''}`} onClick={() => setTab('profile')}>👤 Hồ Sơ</button>
        <button className={`tab-btn ${tab === 'pvp' ? 'active' : ''}`} onClick={() => setTab('pvp')}>⚔️ PvP Stats</button>
        <button className={`tab-btn ${tab === 'packs' ? 'active' : ''}`} onClick={() => setTab('packs')}>📦 Packs</button>
      </div>

      {tab === 'profile' && (
        <div style={{ display: 'grid', gap: 20, gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))' }}>
          <div className="card-cyber" style={{ padding: 24 }}>
            <h3 style={{ color: '#00ffff', fontWeight: 700, marginBottom: 16 }}>Đổi Avatar</h3>
            <div style={{ marginBottom: 16 }}>
              {avatarInput && (
                <img src={avatarInput} alt="preview" style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(0,255,255,0.4)', marginBottom: 12 }} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              )}
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', display: 'block', marginBottom: 6 }}>Link ảnh avatar (URL)</label>
              <input className="input-cyber" value={avatarInput} onChange={e => setAvatarInput(e.target.value)} placeholder="https://i.imgur.com/..." />
            </div>
            <button onClick={saveAvatar} className="btn-cyber" style={{ width: '100%' }}>Lưu Avatar</button>
          </div>

          <div className="card-cyber" style={{ padding: 24 }}>
            <h3 style={{ color: '#8b5cf6', fontWeight: 700, marginBottom: 16 }}>Đổi Mật Khẩu</h3>
            {(['current', 'newPw', 'confirm'] as const).map(field => (
              <div key={field} style={{ marginBottom: 12 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', display: 'block', marginBottom: 6 }}>
                  {field === 'current' ? 'Mật khẩu hiện tại' : field === 'newPw' ? 'Mật khẩu mới' : 'Xác nhận mật khẩu mới'}
                </label>
                <input className="input-cyber" type="password" value={pwForm[field]} onChange={e => setPwForm(f => ({ ...f, [field]: e.target.value }))} />
              </div>
            ))}
            <button onClick={savePassword} className="btn-purple" style={{ width: '100%', marginTop: 4 }}>Đổi Mật Khẩu</button>
          </div>
        </div>
      )}

      {tab === 'pvp' && (
        <div>
          {myPvpPlayer ? (
            <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
              {[
                { label: 'Rank', value: RANK_LABELS[myPvpPlayer.rank] || myPvpPlayer.rank, color: RANK_COLORS[myPvpPlayer.rank] },
                { label: 'Điểm', value: myPvpPlayer.points.toLocaleString(), color: '#00ffff' },
                { label: 'Thắng', value: myPvpPlayer.wins, color: '#00ff88' },
                { label: 'Thua', value: myPvpPlayer.losses, color: '#ff6464' },
                { label: 'Mode', value: myPvpPlayer.mode === 'sword' ? '⚔️ Sword' : '💎 Crystal', color: '#ffd700' },
              ].map(s => (
                <div key={s.label} className="card-cyber" style={{ padding: 20, textAlign: 'center' }}>
                  <div style={{ color: s.color, fontWeight: 800, fontSize: '1.4rem', marginBottom: 4 }}>{s.value}</div>
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{s.label}</div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.4)' }}>
              Bạn chưa có dữ liệu PvP
            </div>
          )}
        </div>
      )}

      {tab === 'packs' && (
        <div>
          <h3 style={{ color: '#00ffff', fontWeight: 700, marginBottom: 16 }}>📦 Tổng Số Tài Nguyên</h3>
          <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
            {[
              { label: 'Bedrock Packs', count: bedrockPacks.length, color: '#00ffff', downloads: bedrockPacks.reduce((s, p) => s + p.downloads, 0) },
              { label: 'Java Packs', count: javaPacks.length, color: '#8b5cf6', downloads: javaPacks.reduce((s, p) => s + p.downloads, 0) },
              { label: 'Patches', count: patches.length, color: '#00ff88', downloads: patches.reduce((s, p) => s + p.downloads, 0) },
            ].map(s => (
              <div key={s.label} className="card-cyber" style={{ padding: 20, borderColor: `${s.color}25` }}>
                <div style={{ color: s.color, fontWeight: 800, fontSize: '1.8rem', marginBottom: 2 }}>{s.count}</div>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', marginBottom: 4 }}>{s.label}</div>
                <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.75rem' }}>📥 {s.downloads.toLocaleString()} downloads</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
