import { useState, useEffect, useRef } from 'react';
import { getPvpPlayers, savePvpPlayers, getChatMessages, saveChatMessages, getCurrentUser, getSettings, type PvpPlayer, type PvpMode, type PvpRank, type ChatMessage } from '../lib/storage';

function uid() { return Math.random().toString(36).substr(2, 9) + Date.now().toString(36); }

const RANKS: { key: PvpRank; label: string; icon: string; class: string }[] = [
  { key: 'bronze', label: 'Đồng', icon: '🥉', class: 'badge-bronze' },
  { key: 'silver', label: 'Bạc', icon: '🥈', class: 'badge-silver' },
  { key: 'platinum', label: 'Bạch Kim', icon: '💎', class: 'badge-platinum' },
  { key: 'diamond', label: 'Kim Cương', icon: '💍', class: 'badge-diamond' },
  { key: 'pro', label: 'Pro', icon: '⭐', class: 'badge-pro' },
];

function RankBadge({ rank }: { rank: PvpRank }) {
  const r = RANKS.find(x => x.key === rank) || RANKS[0];
  return <span className={r.class}>{r.icon} {r.label}</span>;
}

export default function BoxPvP() {
  const [mode, setMode] = useState<PvpMode>('sword');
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
  const borderColor = settings.sectionColors?.boxpvp || '#ff6b00';

  useEffect(() => {
    setPlayers(getPvpPlayers());
    setMessages(getChatMessages());
    const interval = setInterval(() => {
      setMessages(getChatMessages());
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const filtered = [...players].filter(p => p.mode === mode).sort((a, b) => b.points - a.points);

  function sendMessage() {
    if (!chatInput.trim()) return;
    if (!user) { alert('Vui lòng đăng nhập để chat'); return; }
    const msgs = getChatMessages();
    const newMsg: ChatMessage = {
      id: uid(),
      userId: user.id,
      username: user.username,
      avatar: user.avatar,
      text: chatInput.trim(),
      timestamp: new Date().toISOString(),
    };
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
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 16px' }}>
      <div className="section-header">
        <h2 style={{ color: borderColor, textShadow: `0 0 20px ${borderColor}60` }}>BOX PvP</h2>
        <div className="section-header-line" style={{ background: `linear-gradient(90deg, ${borderColor}80, transparent)` }} />
        {user?.level === 'admin' && (
          <button className="btn-cyber" onClick={openAdd}>+ Thêm Player</button>
        )}
      </div>

      {/* Mode Tabs */}
      <div className="tabs-cyber">
        <button className={`tab-btn ${mode === 'sword' ? 'active' : ''}`} onClick={() => setMode('sword')}>⚔️ Sword PvP</button>
        <button className={`tab-btn ${mode === 'crystal' ? 'active' : ''}`} onClick={() => setMode('crystal')}>💎 Crystal PvP</button>
      </div>

      {/* Sub-tabs */}
      <div className="tabs-cyber" style={{ marginTop: -16 }}>
        <button className={`tab-btn ${tab === 'leaderboard' ? 'active' : ''}`} onClick={() => setTab('leaderboard')}>🏆 Bảng Xếp Hạng</button>
        <button className={`tab-btn ${tab === 'chat' ? 'active' : ''}`} onClick={() => setTab('chat')}>💬 Chat Kênh</button>
      </div>

      {/* Rank Legend */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {RANKS.map(r => (
          <span key={r.key} className={r.class}>{r.icon} {r.label}</span>
        ))}
      </div>

      {tab === 'leaderboard' && (
        <div>
          <div className="card-cyber" style={{ borderColor: `${borderColor}30`, overflowX: 'auto' }}>
            <table className="table-cyber">
              <thead>
                <tr>
                  <th style={{ color: borderColor }}>#</th>
                  <th style={{ color: borderColor }}>Người Chơi</th>
                  <th style={{ color: borderColor }}>Rank</th>
                  <th style={{ color: borderColor }}>Điểm</th>
                  <th style={{ color: borderColor }}>Thắng</th>
                  <th style={{ color: borderColor }}>Thua</th>
                  {user?.level === 'admin' && <th style={{ color: borderColor }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, idx) => (
                  <tr key={p.id}>
                    <td style={{ width: 40, textAlign: 'center' }}>
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : <span style={{ color: 'rgba(255,255,255,0.4)' }}>{idx + 1}</span>}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: '50%', border: `2px solid ${borderColor}40`, overflow: 'hidden', background: '#111', flexShrink: 0 }}>
                          {p.avatar ? (
                            <img src={p.avatar} alt={p.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: borderColor, fontWeight: 800, fontSize: '0.9rem' }}>
                              {p.username[0]?.toUpperCase()}
                            </div>
                          )}
                        </div>
                        <span style={{ fontWeight: 600 }}>{p.username}</span>
                      </div>
                    </td>
                    <td><RankBadge rank={p.rank} /></td>
                    <td style={{ color: borderColor, fontWeight: 700 }}>{p.points.toLocaleString()}</td>
                    <td style={{ color: '#00ff88' }}>{p.wins}</td>
                    <td style={{ color: '#ff6464' }}>{p.losses}</td>
                    {user?.level === 'admin' && (
                      <td>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button onClick={() => openEdit(p)} style={{ background: 'none', border: '1px solid rgba(255,165,0,0.4)', color: 'orange', padding: '3px 8px', borderRadius: 4, cursor: 'pointer', fontSize: '0.7rem' }}>Sửa</button>
                          <button onClick={() => deletePlayer(p.id)} style={{ background: 'none', border: '1px solid rgba(255,60,60,0.4)', color: '#ff6464', padding: '3px 8px', borderRadius: 4, cursor: 'pointer', fontSize: '0.7rem' }}>Xóa</button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.3)' }}>
                Chưa có người chơi nào trong chế độ này
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'chat' && (
        <div className="card-cyber" style={{ borderColor: `${borderColor}30`, padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', borderBottom: `1px solid ${borderColor}20`, color: borderColor, fontWeight: 700, fontSize: '0.9rem' }}>
            💬 Chat Kênh {mode === 'sword' ? 'Sword PvP' : 'Crystal PvP'}
          </div>
          <div style={{ height: 400, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', marginTop: 40 }}>
                Chưa có tin nhắn nào. Hãy là người đầu tiên chat!
              </div>
            )}
            {messages.map(msg => (
              <div key={msg.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', border: `1px solid ${borderColor}40`, overflow: 'hidden', background: '#111', flexShrink: 0 }}>
                  {msg.avatar ? (
                    <img src={msg.avatar} alt={msg.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: borderColor, fontWeight: 800, fontSize: '0.8rem' }}>
                      {msg.username[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 2 }}>
                    <span style={{ color: borderColor, fontWeight: 700, fontSize: '0.85rem' }}>{msg.username}</span>
                    <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem' }}>
                      {new Date(msg.timestamp).toLocaleTimeString('vi-VN')}
                    </span>
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.88rem', lineHeight: 1.5 }}>{msg.text}</div>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          <div style={{ padding: 12, borderTop: `1px solid ${borderColor}20`, display: 'flex', gap: 8 }}>
            <input
              className="input-cyber"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder={user ? 'Nhập tin nhắn...' : 'Đăng nhập để chat...'}
              disabled={!user}
              style={{ flex: 1 }}
            />
            <button onClick={sendMessage} className="btn-cyber" disabled={!user} style={{ whiteSpace: 'nowrap' }}>Gửi</button>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-cyber">
            <h3 style={{ color: borderColor, fontWeight: 700, marginBottom: 20 }}>{editPlayer ? 'Sửa Player' : 'Thêm Player'}</h3>
            <div style={{ marginBottom: 12 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Username</label>
              <input className="input-cyber" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Avatar URL</label>
              <input className="input-cyber" value={form.avatar} onChange={e => setForm(f => ({ ...f, avatar: e.target.value }))} placeholder="https://..." />
            </div>
            <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
              <div style={{ flex: 1 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Mode</label>
                <select className="input-cyber" value={form.mode} onChange={e => setForm(f => ({ ...f, mode: e.target.value as PvpMode }))}>
                  <option value="sword">Sword PvP</option>
                  <option value="crystal">Crystal PvP</option>
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Rank</label>
                <select className="input-cyber" value={form.rank} onChange={e => setForm(f => ({ ...f, rank: e.target.value as PvpRank }))}>
                  {RANKS.map(r => <option key={r.key} value={r.key}>{r.icon} {r.label}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
              {(['points', 'wins', 'losses'] as const).map(field => (
                <div key={field} style={{ flex: 1 }}>
                  <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>
                    {field === 'points' ? 'Điểm' : field === 'wins' ? 'Thắng' : 'Thua'}
                  </label>
                  <input className="input-cyber" type="number" value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: parseInt(e.target.value) || 0 }))} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setShowModal(false)} className="btn-purple">Hủy</button>
              <button onClick={save} className="btn-cyber">Lưu</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
