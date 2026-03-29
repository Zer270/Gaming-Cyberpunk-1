import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import {
  getCurrentUser, getUsers, saveUsers, getSettings, saveSettings,
  getBedrockPacks, saveBedrockPacks, getJavaPacks, saveJavaPacks,
  getPatches, savePatches, getNoPatches, saveNoPatches,
  getPvpPlayers, savePvpPlayers, getMusic, saveMusic, getAnnouncement, saveAnnouncement,
  type User, type SiteSettings, type Pack, type Patch, type PvpPlayer, type PvpRank, type PvpMode
} from '../lib/storage';
import { updateCurrentUser } from '../lib/auth';

function uid() { return Math.random().toString(36).substr(2, 9) + Date.now().toString(36); }

type AdminTab = 'overview' | 'users' | 'bedrock' | 'java' | 'patch' | 'boxpvp' | 'settings' | 'music' | 'announce';

const TABS: { key: AdminTab; label: string }[] = [
  { key: 'overview', label: '📊 Tổng Quan' },
  { key: 'users', label: '👥 Users' },
  { key: 'bedrock', label: '📦 Bedrock' },
  { key: 'java', label: '☕ Java' },
  { key: 'patch', label: '🔧 Patch' },
  { key: 'boxpvp', label: '⚔️ Box PvP' },
  { key: 'settings', label: '⚙️ Settings' },
  { key: 'music', label: '🎵 Music' },
  { key: 'announce', label: '📢 Thông Báo' },
];

const RANKS: { key: PvpRank; label: string }[] = [
  { key: 'bronze', label: '🥉 Đồng' },
  { key: 'silver', label: '🥈 Bạc' },
  { key: 'platinum', label: '💎 Bạch Kim' },
  { key: 'diamond', label: '💍 Kim Cương' },
  { key: 'pro', label: '⭐ Pro' },
];

export default function Admin() {
  const [, navigate] = useLocation();
  const user = getCurrentUser();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [msg, setMsg] = useState('');
  const [msgErr, setMsgErr] = useState('');

  useEffect(() => {
    if (!user || user.level !== 'admin') { navigate('/'); }
  }, []);

  function showMsg(m: string, isErr = false) {
    if (isErr) { setMsgErr(m); setMsg(''); } else { setMsg(m); setMsgErr(''); }
    setTimeout(() => { setMsg(''); setMsgErr(''); }, 3000);
  }

  if (!user || user.level !== 'admin') return null;

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 16px' }}>
      <div className="section-header">
        <h2>ADMIN PANEL</h2>
        <div className="section-header-line" />
        <span className="badge-admin">Admin</span>
      </div>

      {msg && <div style={{ padding: '10px 16px', background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.3)', color: '#00ff88', borderRadius: 6, marginBottom: 16 }}>✓ {msg}</div>}
      {msgErr && <div style={{ padding: '10px 16px', background: 'rgba(255,60,60,0.1)', border: '1px solid rgba(255,60,60,0.3)', color: '#ff8080', borderRadius: 6, marginBottom: 16 }}>⚠️ {msgErr}</div>}

      {/* Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 24, borderBottom: '1px solid rgba(0,255,255,0.2)', paddingBottom: 12 }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            padding: '6px 14px', borderRadius: 4, cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem',
            background: tab === t.key ? 'rgba(0,255,255,0.15)' : 'transparent',
            border: tab === t.key ? '1px solid rgba(0,255,255,0.5)' : '1px solid rgba(255,255,255,0.1)',
            color: tab === t.key ? '#00ffff' : 'rgba(255,255,255,0.5)',
            transition: 'all 0.2s',
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && <OverviewTab />}
      {tab === 'users' && <UsersTab showMsg={showMsg} />}
      {tab === 'bedrock' && <PacksTab type="bedrock" showMsg={showMsg} />}
      {tab === 'java' && <PacksTab type="java" showMsg={showMsg} />}
      {tab === 'patch' && <PatchTab showMsg={showMsg} />}
      {tab === 'boxpvp' && <PvpTab showMsg={showMsg} />}
      {tab === 'settings' && <SettingsTab showMsg={showMsg} />}
      {tab === 'music' && <MusicTab showMsg={showMsg} />}
      {tab === 'announce' && <AnnounceTab showMsg={showMsg} />}
    </div>
  );
}

function OverviewTab() {
  const users = getUsers();
  const bedrock = getBedrockPacks();
  const java = getJavaPacks();
  const patches = getPatches();
  const nopatches = getNoPatches();
  const players = getPvpPlayers();
  const totalDownloads = [...bedrock, ...java, ...patches, ...nopatches].reduce((s, p) => s + (p.downloads || 0), 0);

  const stats = [
    { label: 'Users', value: users.length, color: '#00ffff' },
    { label: 'Bedrock Packs', value: bedrock.length, color: '#8b5cf6' },
    { label: 'Java Packs', value: java.length, color: '#8b5cf6' },
    { label: 'Patches', value: patches.length + nopatches.length, color: '#00ff88' },
    { label: 'PvP Players', value: players.length, color: '#ff6b00' },
    { label: 'Total Downloads', value: totalDownloads.toLocaleString(), color: 'gold' },
  ];

  return (
    <div>
      <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
        {stats.map(s => (
          <div key={s.label} className="card-cyber" style={{ padding: 20, textAlign: 'center', borderColor: `${s.color}25` }}>
            <div style={{ color: s.color, fontWeight: 800, fontSize: '1.8rem', marginBottom: 4 }}>{s.value}</div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function UsersTab({ showMsg }: { showMsg: (m: string, e?: boolean) => void }) {
  const [users, setUsers] = useState<User[]>(getUsers());

  function setLevel(id: string, level: User['level']) {
    const updated = users.map(u => u.id === id ? { ...u, level } : u);
    saveUsers(updated);
    setUsers(updated);
    showMsg('Đã cập nhật level');
  }

  function deleteUser(id: string) {
    const user = users.find(u => u.id === id);
    if (user?.level === 'admin') { showMsg('Không thể xóa tài khoản Admin', true); return; }
    if (!confirm('Xóa user này?')) return;
    const updated = users.filter(u => u.id !== id);
    saveUsers(updated);
    setUsers(updated);
    showMsg('Đã xóa user');
  }

  return (
    <div className="card-cyber" style={{ overflowX: 'auto' }}>
      <table className="table-cyber">
        <thead>
          <tr>
            <th>Avatar</th>
            <th>Username</th>
            <th>Email</th>
            <th>Level</th>
            <th>Ngày tạo</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td>
                <div style={{ width: 32, height: 32, borderRadius: '50%', overflow: 'hidden', background: '#111', border: '1px solid rgba(0,255,255,0.2)' }}>
                  {u.avatar ? <img src={u.avatar} alt={u.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00ffff', fontWeight: 800, fontSize: '0.85rem' }}>{u.username[0]?.toUpperCase()}</div>
                  )}
                </div>
              </td>
              <td style={{ fontWeight: 600 }}>{u.username}</td>
              <td style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.82rem' }}>{u.email}</td>
              <td>
                <select
                  className="input-cyber"
                  value={u.level}
                  onChange={e => setLevel(u.id, e.target.value as User['level'])}
                  style={{ padding: '3px 8px', fontSize: '0.8rem' }}
                  disabled={u.level === 'admin' && u.username === 'ZeroxGaming'}
                >
                  <option value="member">Member</option>
                  <option value="vip">VIP</option>
                  <option value="pro">Pro</option>
                  <option value="admin">Admin</option>
                </select>
              </td>
              <td style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>
                {new Date(u.createdAt).toLocaleDateString('vi-VN')}
              </td>
              <td>
                {!(u.level === 'admin' && u.username === 'ZeroxGaming') && (
                  <button onClick={() => deleteUser(u.id)} style={{ background: 'none', border: '1px solid rgba(255,60,60,0.4)', color: '#ff6464', padding: '3px 8px', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem' }}>Xóa</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PacksTab({ type, showMsg }: { type: 'bedrock' | 'java'; showMsg: (m: string, e?: boolean) => void }) {
  const [packs, setPacks] = useState<Pack[]>(type === 'bedrock' ? getBedrockPacks() : getJavaPacks());
  const [showModal, setShowModal] = useState(false);
  const [editPack, setEditPack] = useState<Pack | null>(null);
  const [form, setForm] = useState({ name: '', description: '', type: 'PvP', resolution: '16x', fps: '', tags: '', previewImage: '', downloadUrl: '' });

  function reload() { setPacks(type === 'bedrock' ? getBedrockPacks() : getJavaPacks()); }
  function save(packs: Pack[]) { type === 'bedrock' ? saveBedrockPacks(packs) : saveJavaPacks(packs); }

  function openAdd() { setEditPack(null); setForm({ name: '', description: '', type: 'PvP', resolution: '16x', fps: '', tags: '', previewImage: '', downloadUrl: '' }); setShowModal(true); }
  function openEdit(p: Pack) { setEditPack(p); setForm({ name: p.name, description: p.description, type: p.type, resolution: p.resolution || '16x', fps: p.fps || '', tags: (p.tags || []).join(', '), previewImage: p.previewImage || '', downloadUrl: p.downloadUrl || '' }); setShowModal(true); }

  function doSave() {
    const updated = [...packs];
    if (editPack) {
      const idx = updated.findIndex(p => p.id === editPack.id);
      if (idx >= 0) updated[idx] = { ...updated[idx], ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
    } else {
      updated.push({ id: uid(), ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean), downloads: 0, createdAt: new Date().toISOString() });
    }
    save(updated);
    setPacks(updated);
    setShowModal(false);
    showMsg('Đã lưu pack');
  }

  function del(id: string) {
    if (!confirm('Xóa pack?')) return;
    const updated = packs.filter(p => p.id !== id);
    save(updated);
    setPacks(updated);
    showMsg('Đã xóa pack');
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <button className="btn-cyber" onClick={openAdd}>+ Thêm Pack {type === 'bedrock' ? 'Bedrock' : 'Java'}</button>
      </div>
      <div className="card-cyber" style={{ overflowX: 'auto' }}>
        <table className="table-cyber">
          <thead>
            <tr>
              <th>Tên</th>
              <th>Loại</th>
              {type === 'java' && <><th>Res</th><th>FPS</th></>}
              <th>Downloads</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {packs.map(p => (
              <tr key={p.id}>
                <td style={{ fontWeight: 600 }}>{p.name}</td>
                <td>{p.type}</td>
                {type === 'java' && <><td>{p.resolution}</td><td>{p.fps}</td></>}
                <td style={{ color: '#00ffff' }}>{p.downloads?.toLocaleString()}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => openEdit(p)} style={{ background: 'none', border: '1px solid rgba(255,165,0,0.4)', color: 'orange', padding: '3px 8px', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem' }}>Sửa</button>
                    <button onClick={() => del(p.id)} style={{ background: 'none', border: '1px solid rgba(255,60,60,0.4)', color: '#ff6464', padding: '3px 8px', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem' }}>Xóa</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-cyber">
            <h3 style={{ color: '#00ffff', fontWeight: 700, marginBottom: 20 }}>{editPack ? 'Sửa' : 'Thêm'} Pack {type === 'bedrock' ? 'Bedrock' : 'Java'}</h3>
            {(['name', 'description', 'previewImage', 'downloadUrl'] as const).map(field => (
              <div key={field} style={{ marginBottom: 12 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>
                  {field === 'name' ? 'Tên' : field === 'description' ? 'Mô tả' : field === 'previewImage' ? 'Preview URL' : 'Download URL'}
                </label>
                <input className="input-cyber" value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} />
              </div>
            ))}
            {type === 'java' && (
              <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Resolution</label>
                  <select className="input-cyber" value={form.resolution} onChange={e => setForm(f => ({ ...f, resolution: e.target.value }))}>
                    {['16x', '32x', '64x', '128x'].map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>FPS</label>
                  <input className="input-cyber" value={form.fps} onChange={e => setForm(f => ({ ...f, fps: e.target.value }))} />
                </div>
              </div>
            )}
            <div style={{ marginBottom: 12 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Loại</label>
              <input className="input-cyber" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Tags (phân cách bằng dấu phẩy)</label>
              <input className="input-cyber" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setShowModal(false)} className="btn-purple">Hủy</button>
              <button onClick={doSave} className="btn-cyber">Lưu</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PatchTab({ showMsg }: { showMsg: (m: string, e?: boolean) => void }) {
  const [subTab, setSubTab] = useState<'patch' | 'nopatch'>('patch');
  const [items, setItems] = useState<Patch[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Patch | null>(null);
  const [form, setForm] = useState({ name: '', description: '', mcVersion: '', previewImage: '', downloadUrl: '' });

  useEffect(() => { setItems(subTab === 'patch' ? getPatches() : getNoPatches()); }, [subTab]);

  function save(items: Patch[]) { subTab === 'patch' ? savePatches(items) : saveNoPatches(items); }

  function openAdd() { setEditItem(null); setForm({ name: '', description: '', mcVersion: '', previewImage: '', downloadUrl: '' }); setShowModal(true); }
  function openEdit(p: Patch) { setEditItem(p); setForm({ name: p.name, description: p.description, mcVersion: p.mcVersion, previewImage: p.previewImage || '', downloadUrl: p.downloadUrl || '' }); setShowModal(true); }

  function doSave() {
    const updated = [...items];
    if (editItem) {
      const idx = updated.findIndex(p => p.id === editItem.id);
      if (idx >= 0) updated[idx] = { ...updated[idx], ...form };
    } else {
      updated.push({ id: uid(), ...form, downloads: 0, patchType: subTab, createdAt: new Date().toISOString() });
    }
    save(updated);
    setItems(updated);
    setShowModal(false);
    showMsg('Đã lưu');
  }

  function del(id: string) {
    if (!confirm('Xóa?')) return;
    const updated = items.filter(p => p.id !== id);
    save(updated);
    setItems(updated);
    showMsg('Đã xóa');
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button className={`tab-btn ${subTab === 'patch' ? 'active' : ''}`} onClick={() => setSubTab('patch')}>Có Patch</button>
        <button className={`tab-btn ${subTab === 'nopatch' ? 'active' : ''}`} onClick={() => setSubTab('nopatch')}>No Patch</button>
        <button className="btn-cyber" onClick={openAdd} style={{ marginLeft: 'auto' }}>+ Thêm</button>
      </div>
      <div className="card-cyber" style={{ overflowX: 'auto' }}>
        <table className="table-cyber">
          <thead><tr><th>Tên</th><th>Phiên bản</th><th>Downloads</th><th>Actions</th></tr></thead>
          <tbody>
            {items.map(p => (
              <tr key={p.id}>
                <td style={{ fontWeight: 600 }}>{p.name}</td>
                <td>{p.mcVersion}</td>
                <td style={{ color: '#00ffff' }}>{p.downloads?.toLocaleString()}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => openEdit(p)} style={{ background: 'none', border: '1px solid rgba(255,165,0,0.4)', color: 'orange', padding: '3px 8px', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem' }}>Sửa</button>
                    <button onClick={() => del(p.id)} style={{ background: 'none', border: '1px solid rgba(255,60,60,0.4)', color: '#ff6464', padding: '3px 8px', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem' }}>Xóa</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-cyber">
            <h3 style={{ color: '#00ffff', fontWeight: 700, marginBottom: 20 }}>{editItem ? 'Sửa' : 'Thêm'}</h3>
            {(['name', 'description', 'mcVersion', 'previewImage', 'downloadUrl'] as const).map(field => (
              <div key={field} style={{ marginBottom: 12 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>
                  {field === 'name' ? 'Tên' : field === 'description' ? 'Mô tả' : field === 'mcVersion' ? 'Phiên bản MC' : field === 'previewImage' ? 'Preview URL' : 'Download URL'}
                </label>
                <input className="input-cyber" value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} />
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setShowModal(false)} className="btn-purple">Hủy</button>
              <button onClick={doSave} className="btn-cyber">Lưu</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PvpTab({ showMsg }: { showMsg: (m: string, e?: boolean) => void }) {
  const [players, setPlayers] = useState<PvpPlayer[]>(getPvpPlayers());
  const [showModal, setShowModal] = useState(false);
  const [editPlayer, setEditPlayer] = useState<PvpPlayer | null>(null);
  const [form, setForm] = useState({ username: '', avatar: '', mode: 'sword' as PvpMode, rank: 'bronze' as PvpRank, points: 0, wins: 0, losses: 0 });

  function openAdd() { setEditPlayer(null); setForm({ username: '', avatar: '', mode: 'sword', rank: 'bronze', points: 0, wins: 0, losses: 0 }); setShowModal(true); }
  function openEdit(p: PvpPlayer) { setEditPlayer(p); setForm({ username: p.username, avatar: p.avatar || '', mode: p.mode, rank: p.rank, points: p.points, wins: p.wins, losses: p.losses }); setShowModal(true); }

  function doSave() {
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
    showMsg('Đã lưu player');
  }

  function del(id: string) {
    if (!confirm('Xóa player?')) return;
    const updated = players.filter(p => p.id !== id);
    savePvpPlayers(updated);
    setPlayers(updated);
    showMsg('Đã xóa');
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <button className="btn-cyber" onClick={openAdd}>+ Thêm Player</button>
      </div>
      <div className="card-cyber" style={{ overflowX: 'auto' }}>
        <table className="table-cyber">
          <thead><tr><th>Avatar</th><th>Username</th><th>Mode</th><th>Rank</th><th>Điểm</th><th>Thắng</th><th>Thua</th><th>Actions</th></tr></thead>
          <tbody>
            {[...players].sort((a, b) => b.points - a.points).map(p => (
              <tr key={p.id}>
                <td>
                  <div style={{ width: 30, height: 30, borderRadius: '50%', overflow: 'hidden', background: '#111', border: '1px solid rgba(0,255,255,0.2)' }}>
                    {p.avatar ? <img src={p.avatar} alt={p.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00ffff', fontSize: '0.75rem', fontWeight: 800 }}>{p.username[0]?.toUpperCase()}</div>
                    )}
                  </div>
                </td>
                <td style={{ fontWeight: 600 }}>{p.username}</td>
                <td>{p.mode === 'sword' ? '⚔️' : '💎'}</td>
                <td>{RANKS.find(r => r.key === p.rank)?.label || p.rank}</td>
                <td style={{ color: '#ff6b00' }}>{p.points}</td>
                <td style={{ color: '#00ff88' }}>{p.wins}</td>
                <td style={{ color: '#ff6464' }}>{p.losses}</td>
                <td>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => openEdit(p)} style={{ background: 'none', border: '1px solid rgba(255,165,0,0.4)', color: 'orange', padding: '3px 8px', borderRadius: 4, cursor: 'pointer', fontSize: '0.7rem' }}>Sửa</button>
                    <button onClick={() => del(p.id)} style={{ background: 'none', border: '1px solid rgba(255,60,60,0.4)', color: '#ff6464', padding: '3px 8px', borderRadius: 4, cursor: 'pointer', fontSize: '0.7rem' }}>Xóa</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-cyber">
            <h3 style={{ color: '#00ffff', fontWeight: 700, marginBottom: 20 }}>{editPlayer ? 'Sửa Player' : 'Thêm Player'}</h3>
            <div style={{ marginBottom: 12 }}><label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Username</label><input className="input-cyber" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} /></div>
            <div style={{ marginBottom: 12 }}><label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Avatar URL</label><input className="input-cyber" value={form.avatar} onChange={e => setForm(f => ({ ...f, avatar: e.target.value }))} /></div>
            <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
              <div style={{ flex: 1 }}><label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Mode</label>
                <select className="input-cyber" value={form.mode} onChange={e => setForm(f => ({ ...f, mode: e.target.value as PvpMode }))}>
                  <option value="sword">Sword</option><option value="crystal">Crystal</option>
                </select>
              </div>
              <div style={{ flex: 1 }}><label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Rank</label>
                <select className="input-cyber" value={form.rank} onChange={e => setForm(f => ({ ...f, rank: e.target.value as PvpRank }))}>
                  {RANKS.map(r => <option key={r.key} value={r.key}>{r.label}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
              {(['points', 'wins', 'losses'] as const).map(field => (
                <div key={field} style={{ flex: 1 }}>
                  <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>{field === 'points' ? 'Điểm' : field === 'wins' ? 'Thắng' : 'Thua'}</label>
                  <input className="input-cyber" type="number" value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: parseInt(e.target.value) || 0 }))} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setShowModal(false)} className="btn-purple">Hủy</button>
              <button onClick={doSave} className="btn-cyber">Lưu</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingsTab({ showMsg }: { showMsg: (m: string, e?: boolean) => void }) {
  const [settings, setSettingsLocal] = useState<SiteSettings>(getSettings());
  const adminUser = getCurrentUser();
  const [avatarInput, setAvatarInput] = useState(adminUser?.avatar || '');
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });

  function save() {
    saveSettings(settings);
    showMsg('Đã lưu cài đặt! Tải lại trang để thấy thay đổi.');
  }

  function saveAdminAvatar() {
    updateCurrentUser({ avatar: avatarInput });
    const updated = { ...settings, heroAvatar: avatarInput };
    setSettingsLocal(updated);
    saveSettings(updated);
    showMsg('Đã cập nhật avatar');
  }

  function saveAdminPw() {
    if (!adminUser) return;
    if (pwForm.current !== adminUser.password) { showMsg('Mật khẩu hiện tại không đúng', true); return; }
    if (pwForm.newPw.length < 6) { showMsg('Mật khẩu mới quá ngắn', true); return; }
    if (pwForm.newPw !== pwForm.confirm) { showMsg('Mật khẩu mới không khớp', true); return; }
    updateCurrentUser({ password: pwForm.newPw });
    setPwForm({ current: '', newPw: '', confirm: '' });
    showMsg('Đã đổi mật khẩu');
  }

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      {/* Site Info */}
      <div className="card-cyber" style={{ padding: 24 }}>
        <h3 style={{ color: '#00ffff', fontWeight: 700, marginBottom: 16 }}>Thông Tin Website</h3>
        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Logo Text</label>
            <input className="input-cyber" value={settings.logoText} onChange={e => setSettingsLocal(s => ({ ...s, logoText: e.target.value }))} />
          </div>
          <div>
            <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Hero Bio</label>
            <input className="input-cyber" value={settings.heroBio} onChange={e => setSettingsLocal(s => ({ ...s, heroBio: e.target.value }))} />
          </div>
          <div>
            <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Discord URL</label>
            <input className="input-cyber" value={settings.discord || ''} onChange={e => setSettingsLocal(s => ({ ...s, discord: e.target.value }))} />
          </div>
          <div>
            <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>YouTube URL</label>
            <input className="input-cyber" value={settings.youtube || ''} onChange={e => setSettingsLocal(s => ({ ...s, youtube: e.target.value }))} />
          </div>
          <div>
            <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>TikTok URL</label>
            <input className="input-cyber" value={settings.tiktok || ''} onChange={e => setSettingsLocal(s => ({ ...s, tiktok: e.target.value }))} />
          </div>
        </div>
        <button onClick={save} className="btn-cyber" style={{ marginTop: 16 }}>Lưu Cài Đặt</button>
      </div>

      {/* Section Colors */}
      <div className="card-cyber" style={{ padding: 24 }}>
        <h3 style={{ color: '#00ffff', fontWeight: 700, marginBottom: 16 }}>Màu Sắc Các Mục</h3>
        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
          {(Object.keys(settings.sectionColors || {}) as Array<keyof typeof settings.sectionColors>).map(key => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="color" value={settings.sectionColors?.[key] || '#00ffff'} onChange={e => setSettingsLocal(s => ({ ...s, sectionColors: { ...s.sectionColors, [key]: e.target.value } }))}
                style={{ width: 36, height: 36, border: 'none', background: 'none', cursor: 'pointer', borderRadius: 4 }} />
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', textTransform: 'capitalize' }}>{key}</span>
            </div>
          ))}
        </div>
        <button onClick={save} className="btn-cyber" style={{ marginTop: 16 }}>Lưu Màu</button>
      </div>

      {/* About Content */}
      <div className="card-cyber" style={{ padding: 24 }}>
        <h3 style={{ color: '#8b5cf6', fontWeight: 700, marginBottom: 16 }}>Nội Dung Trang About</h3>
        <div style={{ marginBottom: 12 }}>
          <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Bio</label>
          <textarea className="input-cyber" rows={3} value={settings.aboutContent?.bio || ''} onChange={e => setSettingsLocal(s => ({ ...s, aboutContent: { ...s.aboutContent, bio: e.target.value } }))} style={{ resize: 'vertical' }} />
        </div>
        <h4 style={{ color: 'rgba(255,255,255,0.6)', fontWeight: 600, marginBottom: 12, fontSize: '0.9rem' }}>Thành tích</h4>
        {(settings.aboutContent?.achievements || []).map((ach, idx) => (
          <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input className="input-cyber" style={{ width: 50 }} value={ach.icon} onChange={e => {
              const achs = [...(settings.aboutContent?.achievements || [])];
              achs[idx] = { ...achs[idx], icon: e.target.value };
              setSettingsLocal(s => ({ ...s, aboutContent: { ...s.aboutContent, achievements: achs } }));
            }} placeholder="🏆" />
            <input className="input-cyber" style={{ flex: 1 }} value={ach.title} onChange={e => {
              const achs = [...(settings.aboutContent?.achievements || [])];
              achs[idx] = { ...achs[idx], title: e.target.value };
              setSettingsLocal(s => ({ ...s, aboutContent: { ...s.aboutContent, achievements: achs } }));
            }} placeholder="Tên thành tích" />
            <input className="input-cyber" style={{ flex: 2 }} value={ach.desc} onChange={e => {
              const achs = [...(settings.aboutContent?.achievements || [])];
              achs[idx] = { ...achs[idx], desc: e.target.value };
              setSettingsLocal(s => ({ ...s, aboutContent: { ...s.aboutContent, achievements: achs } }));
            }} placeholder="Mô tả" />
          </div>
        ))}
        <button onClick={save} className="btn-cyber" style={{ marginTop: 12 }}>Lưu About</button>
      </div>

      {/* Admin Avatar */}
      <div className="card-cyber" style={{ padding: 24 }}>
        <h3 style={{ color: 'gold', fontWeight: 700, marginBottom: 16 }}>Avatar Admin</h3>
        {avatarInput && <img src={avatarInput} alt="preview" style={{ width: 70, height: 70, borderRadius: '50%', objectFit: 'cover', border: '2px solid gold', marginBottom: 12 }} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
        <input className="input-cyber" value={avatarInput} onChange={e => setAvatarInput(e.target.value)} placeholder="https://..." style={{ marginBottom: 12 }} />
        <button onClick={saveAdminAvatar} className="btn-cyber">Lưu Avatar</button>
      </div>

      {/* Admin Password */}
      <div className="card-cyber" style={{ padding: 24 }}>
        <h3 style={{ color: 'gold', fontWeight: 700, marginBottom: 16 }}>Đổi Mật Khẩu Admin</h3>
        {(['current', 'newPw', 'confirm'] as const).map(field => (
          <div key={field} style={{ marginBottom: 12 }}>
            <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>
              {field === 'current' ? 'Mật khẩu hiện tại' : field === 'newPw' ? 'Mật khẩu mới' : 'Xác nhận'}
            </label>
            <input className="input-cyber" type="password" value={pwForm[field]} onChange={e => setPwForm(f => ({ ...f, [field]: e.target.value }))} />
          </div>
        ))}
        <button onClick={saveAdminPw} className="btn-cyber">Đổi Mật Khẩu</button>
      </div>
    </div>
  );
}

function MusicTab({ showMsg }: { showMsg: (m: string, e?: boolean) => void }) {
  const [music, setMusicLocal] = useState(getMusic());
  const [newVideoId, setNewVideoId] = useState('');

  function addSong() {
    const id = newVideoId.trim();
    if (!id) return;
    const updated = { ...music, playlist: [...music.playlist, id] };
    saveMusic(updated);
    setMusicLocal(updated);
    setNewVideoId('');
    showMsg('Đã thêm bài hát');
  }

  function removeSong(idx: number) {
    const updated = { ...music, playlist: music.playlist.filter((_: string, i: number) => i !== idx) };
    saveMusic(updated);
    setMusicLocal(updated);
    showMsg('Đã xóa bài hát');
  }

  return (
    <div className="card-cyber" style={{ padding: 24 }}>
      <h3 style={{ color: '#00ffff', fontWeight: 700, marginBottom: 16 }}>🎵 Quản Lý Playlist</h3>
      <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.82rem', marginBottom: 16 }}>
        Nhập YouTube Video ID (ví dụ: <code style={{ color: '#00ffff' }}>dQw4w9WgXcQ</code> từ URL youtube.com/watch?v=<strong>dQw4w9WgXcQ</strong>)
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <input className="input-cyber" value={newVideoId} onChange={e => setNewVideoId(e.target.value)} placeholder="YouTube Video ID..." style={{ flex: 1 }} onKeyDown={e => e.key === 'Enter' && addSong()} />
        <button onClick={addSong} className="btn-cyber">Thêm</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {music.playlist.map((id: string, idx: number) => (
          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px', background: 'rgba(0,255,255,0.05)', border: '1px solid rgba(0,255,255,0.15)', borderRadius: 6 }}>
            <img src={`https://img.youtube.com/vi/${id}/default.jpg`} alt={id} style={{ width: 50, height: 38, objectFit: 'cover', borderRadius: 4 }} />
            <span style={{ flex: 1, color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', wordBreak: 'break-all' }}>{id}</span>
            <button onClick={() => removeSong(idx)} style={{ background: 'none', border: '1px solid rgba(255,60,60,0.4)', color: '#ff6464', padding: '3px 8px', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem' }}>Xóa</button>
          </div>
        ))}
        {music.playlist.length === 0 && <div style={{ color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '20px' }}>Chưa có bài hát nào</div>}
      </div>
    </div>
  );
}

function AnnounceTab({ showMsg }: { showMsg: (m: string, e?: boolean) => void }) {
  const [ann, setAnn] = useState(getAnnouncement());

  function save() {
    saveAnnouncement(ann);
    showMsg('Đã cập nhật thông báo');
  }

  function clear() {
    const updated = { text: '', active: false };
    saveAnnouncement(updated);
    setAnn(updated);
    showMsg('Đã tắt thông báo');
  }

  return (
    <div className="card-cyber" style={{ padding: 24 }}>
      <h3 style={{ color: '#00ffff', fontWeight: 700, marginBottom: 16 }}>📢 Thông Báo Toàn Trang</h3>
      <div style={{ marginBottom: 16 }}>
        <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', display: 'block', marginBottom: 6 }}>Nội dung thông báo</label>
        <textarea className="input-cyber" rows={3} value={ann.text} onChange={e => setAnn(a => ({ ...a, text: e.target.value }))} placeholder="Nhập thông báo cho tất cả người dùng..." style={{ resize: 'vertical' }} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          <input type="checkbox" checked={ann.active} onChange={e => setAnn(a => ({ ...a, active: e.target.checked }))} />
          <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>Hiển thị thông báo</span>
        </label>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={save} className="btn-cyber">Lưu & Publish</button>
        <button onClick={clear} className="btn-purple">Tắt Thông Báo</button>
      </div>
    </div>
  );
}
