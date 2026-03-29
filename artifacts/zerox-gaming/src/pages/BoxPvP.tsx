import { useState, useEffect, useRef } from 'react';
import { getPvpPlayers, savePvpPlayers, getChatMessages, saveChatMessages, getCurrentUser, getSettings, type PvpPlayer, type PvpMode, type PvpRank, type ChatMessage } from '../lib/storage';

function uid() { return Math.random().toString(36).substr(2, 9) + Date.now().toString(36); }

const RANK_INFO: Record<PvpRank, { label: string; color: string; class: string }> = {
  bronze:   { label: 'Đồng',      color: '#cd7f32', class: 'badge-bronze' },
  silver:   { label: 'Bạc',       color: '#c0c0c0', class: 'badge-silver' },
  platinum: { label: 'Bạch Kim',  color: '#00ffff', class: 'badge-platinum' },
  diamond:  { label: 'Kim Cương', color: '#4fc3f7', class: 'badge-diamond' },
  pro:      { label: 'Pro',       color: 'gold',    class: 'badge-pro' },
};

const RANK_ORDER: Record<PvpRank, number> = { bronze: 0, silver: 1, platinum: 2, diamond: 3, pro: 4 };

export default function BoxPvP() {
  const [modeFilter, setModeFilter] = useState<'all' | PvpMode>('all');
  const [tab, setTab] = useState<'leaderboard' | 'chat'>('leaderboard');
  const [players, setPlayers] = useState<PvpPlayer[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [user] = useState(getCurrentUser());
  const [showModal, setShowModal] = useState(false);
  const [editPlayer, setEditPlayer] = useState<PvpPlayer | null>(null);
  const [form, setForm] = useState({ username: '', avatar: '', mode: 'sword' as PvpMode, rank: 'bronze' as PvpRank, points: 0, wins: 0, losses: 0 });
  const chatEndRef = useRef<HTMLDivElement>(null);
  const settings = getSettings();
  const borderColor = settings.sectionColors?.boxpvp || '#00ffff';

  useEffect(() => {
    setPlayers(getPvpPlayers());
    setMessages(getChatMessages());
    const interval = setInterval(() => setMessages(getChatMessages()), 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (tab === 'chat') chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, tab]);

  const filtered = [...players]
    .filter(p => modeFilter === 'all' || p.mode === modeFilter)
    .sort((a, b) => b.points - a.points);

  const myPlayer = user ? players.find(p => p.userId === user.id || p.username === user.username) : null;

  function sendMessage() {
    if (!chatInput.trim() || !user) return;
    const msgs = getChatMessages();
    const newMsg: ChatMessage = { id: uid(), userId: user.id, username: user.username, avatar: user.avatar, text: chatInput.trim(), timestamp: new Date().toISOString() };
    const updated = [...msgs.slice(-99), newMsg];
    saveChatMessages(updated);
    setMessages(updated);
    setChatInput('');
  }

  function openAdd() { setEditPlayer(null); setForm({ username: '', avatar: '', mode: 'sword', rank: 'bronze', points: 0, wins: 0, losses: 0 }); setShowModal(true); }
  function openEdit(p: PvpPlayer) { setEditPlayer(p); setForm({ username: p.username, avatar: p.avatar || '', mode: p.mode, rank: p.rank, points: p.points, wins: p.wins, losses: p.losses }); setShowModal(true); }

  function save() {
    const updated = [...players];
    if (editPlayer) {
      const idx = updated.findIndex(p => p.id === editPlayer.id);
      if (idx >= 0) updated[idx] = { ...updated[idx], ...form };
    } else {
      updated.push({ id: uid(), ...form });
    }
    savePvpPlayers(updated);
    setPlayers(updated);
    setShowModal(false);
  }

  function deletePlayer(id: string) {
    if (!confirm('Xóa player này?')) return;
    const updated = players.filter(p => p.id !== id);
    savePvpPlayers(updated);
    setPlayers(updated);
  }

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '40px 16px' }}>
      {/* Header badge */}
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 16px', borderRadius: 20, border: `1px solid ${borderColor}40`, background: `${borderColor}10`, color: borderColor, fontSize: '0.8rem', fontWeight: 700, marginBottom: 16 }}>
          ✕ PvP Arena
        </div>
        <h1 style={{ fontSize: 'clamp(1.8rem,5vw,2.5rem)', fontWeight: 800, color: 'white', marginBottom: 8 }}>
          Box <span style={{ color: borderColor }}>PvP</span>
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.88rem' }}>
          Bảng xếp hạng và kênh chat cho cộng đồng PvP Minecraft
        </p>
      </div>

      {/* Main card */}
      <div className="card-cyber" style={{ borderColor: `${borderColor}25`, padding: 0, overflow: 'hidden' }}>
        {/* Mode + Action header */}
        <div style={{ padding: '14px 16px', borderBottom: `1px solid rgba(255,255,255,0.07)`, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {(['all', 'sword', 'crystal'] as const).map(m => (
            <button key={m} onClick={() => setModeFilter(m)} style={{
              padding: '6px 14px', borderRadius: 20, cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', transition: 'all 0.2s',
              background: modeFilter === m ? borderColor : 'transparent',
              border: `1px solid ${modeFilter === m ? borderColor : 'rgba(255,255,255,0.15)'}`,
              color: modeFilter === m ? '#000' : 'rgba(255,255,255,0.55)',
            }}>
              {m === 'all' ? 'Tất cả' : m === 'sword' ? '⚔️ Sword PvP' : '💎 Crystal PvP'}
            </button>
          ))}
          {user?.level === 'admin' && (
            <button onClick={openAdd} className="btn-cyber" style={{ marginLeft: 'auto', fontSize: '0.78rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span>+</span> Thêm
            </button>
          )}
        </div>

        {/* Rank legend */}
        <div style={{ padding: '8px 16px', borderBottom: `1px solid rgba(255,255,255,0.05)`, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(Object.entries(RANK_INFO) as [PvpRank, typeof RANK_INFO[PvpRank]][]).map(([key, info]) => (
            <span key={key} className={info.class}>{info.label}</span>
          ))}
        </div>

        {/* Player list */}
        <div style={{ padding: '8px 0' }}>
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.3)', fontSize: '0.9rem' }}>
              Chưa có người chơi nào
            </div>
          )}
          {filtered.map((p, idx) => {
            const rank = RANK_INFO[p.rank] || RANK_INFO.bronze;
            return (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', borderBottom: `1px solid rgba(255,255,255,0.04)`, transition: 'background 0.2s' }}
                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.03)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = ''; }}
              >
                {/* Rank number */}
                <div style={{ width: 28, textAlign: 'center', flexShrink: 0 }}>
                  {idx === 0 ? <span style={{ fontSize: '1.1rem' }}>🥇</span> : idx === 1 ? <span style={{ fontSize: '1.1rem' }}>🥈</span> : idx === 2 ? <span style={{ fontSize: '1.1rem' }}>🥉</span> : <span style={{ color: 'rgba(255,255,255,0.3)', fontWeight: 700, fontSize: '0.9rem' }}>{idx + 1}</span>}
                </div>

                {/* Avatar */}
                <div style={{ width: 42, height: 42, borderRadius: '50%', border: `2px solid ${rank.color}50`, overflow: 'hidden', background: '#111', flexShrink: 0 }}>
                  {p.avatar ? (
                    <img src={p.avatar} alt={p.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: rank.color, fontWeight: 800, fontSize: '1rem' }}>
                      {p.username[0]?.toUpperCase()}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 3 }}>
                    <span style={{ color: 'white', fontWeight: 700, fontSize: '0.92rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.username}</span>
                    <span className={rank.class}>{rank.label}</span>
                    <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem' }}>
                      {p.mode === 'sword' ? 'Sword' : 'Crystal'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 10, fontSize: '0.78rem' }}>
                    <span style={{ color: '#00ff88' }}>{p.wins}W</span>
                    <span style={{ color: '#ff6464' }}>{p.losses}L</span>
                    <span style={{ color: borderColor, fontWeight: 700 }}>{p.points.toLocaleString()} điểm</span>
                  </div>
                </div>

                {/* Admin actions */}
                {user?.level === 'admin' && (
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button onClick={() => openEdit(p)} style={{ background: 'none', border: 'none', color: 'rgba(255,165,0,0.6)', cursor: 'pointer', fontSize: '1rem', padding: 4 }} title="Sửa">✏️</button>
                    <button onClick={() => deletePlayer(p.id)} style={{ background: 'none', border: 'none', color: 'rgba(255,80,80,0.6)', cursor: 'pointer', fontSize: '1rem', padding: 4 }} title="Xóa">🗑️</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* My rank card */}
      {myPlayer && (
        <div className="card-cyber" style={{ marginTop: 12, padding: '16px 20px', borderColor: `${RANK_INFO[myPlayer.rank]?.color || borderColor}30` }}>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.78rem', marginBottom: 10 }}>Rank của bạn</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', border: `2px solid ${RANK_INFO[myPlayer.rank]?.color || borderColor}60`, overflow: 'hidden', background: '#111' }}>
              {user?.avatar ? <img src={user.avatar} alt={myPlayer.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: RANK_INFO[myPlayer.rank]?.color || borderColor, fontWeight: 800, fontSize: '1.1rem' }}>
                  {myPlayer.username[0]?.toUpperCase()}
                </div>
              )}
            </div>
            <div>
              <div style={{ color: 'white', fontWeight: 700, marginBottom: 4 }}>{myPlayer.username}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className={RANK_INFO[myPlayer.rank]?.class || 'badge-bronze'}>
                  {myPlayer.rank === 'pro' ? '🏆' : ''} {RANK_INFO[myPlayer.rank]?.label}
                </span>
              </div>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.78rem', marginTop: 3 }}>
                {myPlayer.wins}W / {myPlayer.losses}L — {myPlayer.points.toLocaleString()} điểm
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chat */}
      <div className="card-cyber" style={{ marginTop: 12, borderColor: `${borderColor}20`, padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px', borderBottom: `1px solid rgba(255,255,255,0.07)`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#00ff88', display: 'inline-block', boxShadow: '0 0 6px #00ff88' }} />
            <span style={{ color: 'white', fontWeight: 700, fontSize: '0.9rem' }}>Kênh Chat Box PvP</span>
          </div>
          <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.78rem' }}>{messages.length} tin nhắn</span>
        </div>

        <div style={{ height: 280, overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {messages.length === 0 && (
            <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.25)', marginTop: 60, fontSize: '0.85rem' }}>
              Hãy là người đầu tiên chat!
            </div>
          )}
          {messages.map(msg => (
            <div key={msg.id} style={{ display: 'flex', gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', overflow: 'hidden', background: '#111', border: `1px solid ${borderColor}30`, flexShrink: 0 }}>
                {msg.avatar ? <img src={msg.avatar} alt={msg.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: borderColor, fontSize: '0.8rem', fontWeight: 800 }}>
                    {msg.username[0]?.toUpperCase()}
                  </div>
                )}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 2 }}>
                  <span style={{ color: borderColor, fontWeight: 700, fontSize: '0.85rem' }}>{msg.username}</span>
                  {/* Check if admin message */}
                  {msg.username === 'ZeroxGaming' && <span className="badge-admin">ADMIN</span>}
                  <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.7rem' }}>
                    {new Date(msg.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.87rem', lineHeight: 1.5 }}>{msg.text}</div>
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        <div style={{ padding: '10px 12px', borderTop: `1px solid rgba(255,255,255,0.07)`, display: 'flex', gap: 8 }}>
          <input
            className="input-cyber"
            value={chatInput}
            onChange={e => setChatInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder={user ? 'Nhập tin nhắn...' : 'Đăng nhập để chat...'}
            disabled={!user}
            style={{ flex: 1 }}
          />
          <button onClick={sendMessage} disabled={!user} style={{
            width: 40, height: 40, borderRadius: 8, border: 'none', cursor: user ? 'pointer' : 'not-allowed',
            background: user ? borderColor : 'rgba(255,255,255,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill={user ? '#000' : '#fff'} opacity={user ? 1 : 0.4}><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
          </button>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-cyber" style={{ maxWidth: 380 }}>
            <h3 style={{ color: borderColor, fontWeight: 700, marginBottom: 20, fontSize: '1.1rem' }}>
              {editPlayer ? 'Sửa người chơi' : 'Thêm người chơi'}
            </h3>
            <div style={{ marginBottom: 14 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Tên</label>
              <input className="input-cyber" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Avatar URL</label>
              <input className="input-cyber" value={form.avatar} onChange={e => setForm(f => ({ ...f, avatar: e.target.value }))} placeholder="https://..." />
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Rank</label>
              <select className="input-cyber" value={form.rank} onChange={e => setForm(f => ({ ...f, rank: e.target.value as PvpRank }))}>
                <option value="bronze">Đồng</option>
                <option value="silver">Bạc</option>
                <option value="platinum">Bạch Kim</option>
                <option value="diamond">Kim Cương</option>
                <option value="pro">Pro</option>
              </select>
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Mode</label>
              <select className="input-cyber" value={form.mode} onChange={e => setForm(f => ({ ...f, mode: e.target.value as PvpMode }))}>
                <option value="sword">Sword</option>
                <option value="crystal">Crystal</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
              {(['points', 'wins', 'losses'] as const).map(field => (
                <div key={field} style={{ flex: 1 }}>
                  <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>
                    {field === 'points' ? 'Điểm' : field === 'wins' ? 'Thắng' : 'Thua'}
                  </label>
                  <input className="input-cyber" type="number" value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: parseInt(e.target.value) || 0 }))} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setShowModal(false)} className="btn-purple" style={{ flex: 1 }}>Hủy</button>
              <button onClick={save} className="btn-cyber" style={{ flex: 1 }}>Thêm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
