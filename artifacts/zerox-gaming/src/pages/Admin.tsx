import { useState, useEffect, useRef } from 'react';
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

type Tab = 'overview' | 'users' | 'bedrock' | 'java' | 'patch' | 'pvp' | 'settings' | 'playlist' | 'announce' | 'avatar' | 'password';

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: 'overview',  label: 'Tổng Quan',    icon: '▦' },
  { key: 'users',     label: 'Users',         icon: '◎' },
  { key: 'bedrock',   label: 'Pack Bedrock',  icon: '▣' },
  { key: 'java',      label: 'Pack Java',     icon: '▤' },
  { key: 'patch',     label: 'Patch',         icon: '✕' },
  { key: 'pvp',       label: 'BXH PvP',       icon: '✕' },
  { key: 'settings',  label: 'Cài Đặt Web',   icon: '⚙' },
  { key: 'playlist',  label: 'Playlist',      icon: '♪' },
  { key: 'announce',  label: 'Thông Báo',     icon: '◉' },
  { key: 'avatar',    label: 'Avatar',        icon: '◈' },
  { key: 'password',  label: 'Mật Khẩu',      icon: '🔒' },
];

const RANKS: { key: PvpRank; label: string; color: string; class: string }[] = [
  { key: 'bronze',   label: 'Đồng',      color: '#cd7f32', class: 'badge-bronze' },
  { key: 'silver',   label: 'Bạc',       color: '#c0c0c0', class: 'badge-silver' },
  { key: 'platinum', label: 'Bạch Kim',  color: '#00ffff', class: 'badge-platinum' },
  { key: 'diamond',  label: 'Kim Cương', color: '#4fc3f7', class: 'badge-diamond' },
  { key: 'pro',      label: 'Pro',       color: 'gold',    class: 'badge-pro' },
];

export default function Admin() {
  const [, navigate] = useLocation();
  const user = getCurrentUser();
  const [tab, setTab] = useState<Tab>('overview');
  const [toast, setToast] = useState('');
  const [toastErr, setToastErr] = useState(false);

  useEffect(() => { if (!user || user.level !== 'admin') navigate('/'); }, []);

  function showToast(msg: string, err = false) {
    setToast(msg); setToastErr(err);
    setTimeout(() => setToast(''), 2800);
  }

  if (!user || user.level !== 'admin') return null;

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '24px 16px' }}>
      {/* Admin profile header */}
      <div className="card-cyber" style={{ padding: '20px 20px', marginBottom: 16, borderColor: 'rgba(255,215,0,0.4)', boxShadow: '0 0 20px rgba(255,215,0,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)', fontSize: '1.1rem', filter: 'drop-shadow(0 0 8px gold)', whiteSpace: 'nowrap' }}>👑</span>
            <div style={{ width: 54, height: 54, borderRadius: '50%', border: '2px solid gold', overflow: 'hidden', background: '#111', boxShadow: '0 0 15px rgba(255,215,0,0.5)' }}>
              {user.avatar ? <img src={user.avatar} alt={user.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'gold', fontWeight: 800, fontSize: '1.3rem' }}>{user.username[0]}</div>
              )}
            </div>
          </div>
          <div>
            <div className="rgb-text" style={{ fontSize: '1.2rem' }}>{user.username}</div>
            <div style={{ color: 'gold', fontSize: '0.78rem', fontWeight: 600, textShadow: '0 0 8px rgba(255,215,0,0.5)' }}>Admin Panel · Owner</div>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{ padding: '10px 16px', marginBottom: 12, borderRadius: 6, background: toastErr ? 'rgba(255,60,60,0.1)' : 'rgba(0,255,136,0.1)', border: `1px solid ${toastErr ? 'rgba(255,60,60,0.3)' : 'rgba(0,255,136,0.3)'}`, color: toastErr ? '#ff8080' : '#00ff88', fontSize: '0.85rem' }}>
          {toastErr ? '⚠️ ' : '✓ '}{toast}
        </div>
      )}

      {/* Tab navigation */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 20 }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            padding: '6px 12px', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: '0.75rem',
            background: tab === t.key ? 'rgba(0,255,255,0.12)' : 'transparent',
            border: `1px solid ${tab === t.key ? 'rgba(0,255,255,0.4)' : 'rgba(255,255,255,0.1)'}`,
            color: tab === t.key ? '#00ffff' : 'rgba(255,255,255,0.5)',
            display: 'flex', alignItems: 'center', gap: 4,
            transition: 'all 0.2s',
          }}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'overview'  && <OverviewTab />}
      {tab === 'users'     && <UsersTab showToast={showToast} />}
      {tab === 'bedrock'   && <PacksTab type="bedrock" showToast={showToast} />}
      {tab === 'java'      && <PacksTab type="java" showToast={showToast} />}
      {tab === 'patch'     && <PatchTab showToast={showToast} />}
      {tab === 'pvp'       && <PvpTab showToast={showToast} />}
      {tab === 'settings'  && <SettingsTab showToast={showToast} />}
      {tab === 'playlist'  && <PlaylistTab showToast={showToast} />}
      {tab === 'announce'  && <AnnounceTab showToast={showToast} />}
      {tab === 'avatar'    && <AvatarTab showToast={showToast} />}
      {tab === 'password'  && <PasswordTab showToast={showToast} />}
    </div>
  );
}

/* ─── Overview ─── */
function OverviewTab() {
  const bedrockPacks = getBedrockPacks();
  const javaPacks = getJavaPacks();
  const players = getPvpPlayers();
  const users = getUsers().filter(u => u.level !== 'admin');
  const bedrockDl = bedrockPacks.reduce((s, p) => s + (p.downloads || 0), 0);
  const javaDl = javaPacks.reduce((s, p) => s + (p.downloads || 0), 0);

  const cards = [
    { label: 'Bedrock Packs', value: bedrockPacks.length, color: '#00ffff', icon: '▣' },
    { label: 'Java Packs',    value: javaPacks.length,    color: '#8b5cf6', icon: '▤' },
    { label: 'PvP Players',   value: players.length,      color: '#ff6b00', icon: '✕' },
    { label: 'Members',       value: users.length,         color: '#ffd700', icon: '◎' },
  ];

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
        {cards.map(c => (
          <div key={c.label} className="card-cyber" style={{ padding: '20px 16px', borderColor: `${c.color}20` }}>
            <div style={{ color: c.color, fontSize: '0.8rem', marginBottom: 4 }}>{c.icon} {c.label}</div>
            <div style={{ color: 'white', fontWeight: 800, fontSize: '2rem' }}>{c.value}</div>
          </div>
        ))}
      </div>
      {[{ label: 'Tổng downloads Bedrock', value: bedrockDl, color: '#00ffff' }, { label: 'Tổng downloads Java', value: javaDl, color: '#8b5cf6' }].map(s => (
        <div key={s.label} className="card-cyber" style={{ padding: '14px 18px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 14, borderColor: `${s.color}20` }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', color: s.color }}>↓</div>
          <div>
            <div style={{ color: 'white', fontWeight: 800, fontSize: '1.2rem' }}>{s.value.toLocaleString()}</div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem' }}>{s.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Users ─── */
function UsersTab({ showToast }: { showToast: (m: string, e?: boolean) => void }) {
  const [users, setUsers] = useState<User[]>(getUsers().filter(u => u.level !== 'admin'));

  function setLevel(id: string, level: User['level']) {
    const all = getUsers();
    const updated = all.map(u => u.id === id ? { ...u, level } : u);
    saveUsers(updated);
    setUsers(updated.filter(u => u.level !== 'admin'));
    showToast('Đã cập nhật');
  }
  function del(id: string) {
    if (!confirm('Xóa user này?')) return;
    const updated = getUsers().filter(u => u.id !== id);
    saveUsers(updated);
    setUsers(updated.filter(u => u.level !== 'admin'));
    showToast('Đã xóa user');
  }

  return (
    <div>
      <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', marginBottom: 12 }}>
        Quản lý thành viên ({users.length})
      </div>
      {users.length === 0 ? (
        <div className="card-cyber" style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
          Chưa có thành viên nào đăng ký
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {users.map(u => (
            <div key={u.id} className="card-cyber" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', overflow: 'hidden', background: '#111', border: '1px solid rgba(0,255,255,0.2)', flexShrink: 0 }}>
                {u.avatar ? <img src={u.avatar} alt={u.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00ffff', fontWeight: 800, fontSize: '0.9rem' }}>{u.username[0]?.toUpperCase()}</div>
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: 'white', fontWeight: 600, fontSize: '0.9rem' }}>{u.username}</div>
                <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.75rem' }}>{u.email}</div>
              </div>
              <select className="input-cyber" value={u.level} onChange={e => setLevel(u.id, e.target.value as User['level'])} style={{ padding: '4px 6px', fontSize: '0.75rem', width: 90 }}>
                <option value="member">Member</option>
                <option value="vip">VIP</option>
                <option value="pro">Pro</option>
                <option value="admin">Admin</option>
              </select>
              <button onClick={() => del(u.id)} style={{ background: 'none', border: 'none', color: 'rgba(255,80,80,0.6)', cursor: 'pointer', fontSize: '1.1rem', padding: 4 }}>🗑️</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Packs ─── */
function PacksTab({ type, showToast }: { type: 'bedrock' | 'java'; showToast: (m: string, e?: boolean) => void }) {
  const getPacks = type === 'bedrock' ? getBedrockPacks : getJavaPacks;
  const savePacks = type === 'bedrock' ? saveBedrockPacks : saveJavaPacks;
  const [packs, setPacks] = useState<Pack[]>(getPacks());
  const [showModal, setShowModal] = useState(false);
  const [editPack, setEditPack] = useState<Pack | null>(null);
  const [form, setForm] = useState({ name: '', description: '', type: 'PvP', resolution: '16x', fps: '', tags: '', previewImage: '', downloadUrl: '', mcVersion: '' });
  const imgInputRef = useRef<HTMLInputElement>(null);

  function handlePreviewUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { showToast('Chỉ hỗ trợ file ảnh', true); return; }
    if (file.size > 3 * 1024 * 1024) { showToast('Ảnh quá lớn (tối đa 3MB)', true); return; }
    const reader = new FileReader();
    reader.onload = ev => { setForm(f => ({ ...f, previewImage: ev.target?.result as string })); showToast('Đã tải ảnh preview'); };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  function openAdd() { setEditPack(null); setForm({ name: '', description: '', type: 'PvP', resolution: '16x', fps: '', tags: '', previewImage: '', downloadUrl: '', mcVersion: '' }); setShowModal(true); }
  function openEdit(p: Pack) { setEditPack(p); setForm({ name: p.name, description: p.description, type: p.type, resolution: p.resolution || '16x', fps: p.fps || '', tags: (p.tags || []).join(', '), previewImage: p.previewImage || '', downloadUrl: p.downloadUrl || '', mcVersion: (p as any).mcVersion || '' }); setShowModal(true); }

  function doSave() {
    const updated = [...packs];
    const packData = { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
    if (editPack) {
      const idx = updated.findIndex(p => p.id === editPack.id);
      if (idx >= 0) updated[idx] = { ...updated[idx], ...packData };
    } else {
      updated.push({ id: uid(), ...packData, downloads: 0, createdAt: new Date().toISOString() });
    }
    savePacks(updated);
    setPacks(updated);
    setShowModal(false);
    showToast('Đã lưu pack');
  }

  function del(id: string) {
    if (!confirm('Xóa pack?')) return;
    const updated = packs.filter(p => p.id !== id);
    savePacks(updated);
    setPacks(updated);
    showToast('Đã xóa');
  }

  const label = type === 'bedrock' ? 'Bedrock' : 'Java';
  const color = type === 'bedrock' ? '#00ffff' : '#8b5cf6';

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', fontWeight: 600 }}>
          Quản Lý Pack {label} ({packs.length} packs)
        </div>
        <button onClick={openAdd} className="btn-cyber" style={{ fontSize: '0.78rem' }}>+ Thêm Pack</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {packs.map(p => (
          <div key={p.id} className="card-cyber" style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12, borderColor: `${color}15` }}>
            {p.previewImage && (
              <div style={{ width: 52, height: 40, borderRadius: 6, overflow: 'hidden', flexShrink: 0 }}>
                <img src={p.previewImage} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ color: 'white', fontWeight: 600, fontSize: '0.88rem', marginBottom: 3 }}>{p.name}</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ background: `${color}15`, border: `1px solid ${color}30`, color, padding: '1px 6px', borderRadius: 3, fontSize: '0.68rem', fontWeight: 700 }}>{p.type}</span>
                {type === 'java' && p.resolution && <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem' }}>{p.resolution}</span>}
                <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.7rem' }}>↓ {p.downloads?.toLocaleString()}</span>
                {(p as any).mcVersion && <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.7rem' }}>{(p as any).mcVersion}</span>}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
              <button onClick={() => openEdit(p)} style={{ background: 'none', border: 'none', color: 'rgba(255,165,0,0.6)', cursor: 'pointer', fontSize: '1rem', padding: 4 }}>✏️</button>
              <button onClick={() => del(p.id)} style={{ background: 'none', border: 'none', color: 'rgba(255,80,80,0.6)', cursor: 'pointer', fontSize: '1rem', padding: 4 }}>🗑️</button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-cyber">
            <h3 style={{ color, fontWeight: 700, marginBottom: 20 }}>{editPack ? 'Sửa' : 'Thêm'} Pack {label}</h3>

            {(['name', 'description'] as const).map(field => (
              <div key={field} style={{ marginBottom: 12 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>
                  {field === 'name' ? 'Tên Pack' : 'Mô tả'}
                </label>
                <input className="input-cyber" value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} />
              </div>
            ))}

            <div style={{ marginBottom: 12 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Preview Image</label>
              {form.previewImage && (
                <div style={{ height: 80, borderRadius: 6, overflow: 'hidden', marginBottom: 6 }}>
                  <img src={form.previewImage} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
              <div style={{ display: 'flex', gap: 6 }}>
                <input className="input-cyber" value={form.previewImage.startsWith('data:') ? '(file đã tải lên)' : form.previewImage} onChange={e => setForm(f => ({ ...f, previewImage: e.target.value }))} placeholder="https://... hoặc tải file" style={{ flex: 1 }} />
                <input ref={imgInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePreviewUpload} />
                <button onClick={() => imgInputRef.current?.click()} style={{ padding: '0 12px', borderRadius: 6, border: `1px solid ${color}40`, background: `${color}10`, color, cursor: 'pointer', fontSize: '0.8rem', whiteSpace: 'nowrap', flexShrink: 0 }}>
                  ↑ Upload
                </button>
              </div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Download URL</label>
              <input className="input-cyber" value={form.downloadUrl} onChange={e => setForm(f => ({ ...f, downloadUrl: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <div style={{ flex: 1 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Loại</label>
                <input className="input-cyber" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>MC Version</label>
                <input className="input-cyber" value={form.mcVersion} onChange={e => setForm(f => ({ ...f, mcVersion: e.target.value }))} placeholder="1.20 - 1.21" />
              </div>
            </div>
            {type === 'java' && (
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Resolution</label>
                  <select className="input-cyber" value={form.resolution} onChange={e => setForm(f => ({ ...f, resolution: e.target.value }))}>
                    {['16x', '32x', '64x', '128x'].map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>FPS</label>
                  <input className="input-cyber" value={form.fps} onChange={e => setForm(f => ({ ...f, fps: e.target.value }))} placeholder="High FPS" />
                </div>
              </div>
            )}
            <div style={{ marginBottom: 20 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Tags (dấu phẩy)</label>
              <input className="input-cyber" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="PvP, FPS Boost..." />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setShowModal(false)} className="btn-purple" style={{ flex: 1 }}>Hủy</button>
              <button onClick={doSave} className="btn-cyber" style={{ flex: 1 }}>Lưu</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Patch ─── */
function PatchTab({ showToast }: { showToast: (m: string, e?: boolean) => void }) {
  const [sub, setSub] = useState<'patch' | 'nopatch'>('patch');
  const [items, setItems] = useState<Patch[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Patch | null>(null);
  const [form, setForm] = useState({ name: '', description: '', mcVersion: '', patchCategory: '', previewImage: '', downloadUrl: '' });

  useEffect(() => { setItems(sub === 'patch' ? getPatches() : getNoPatches()); }, [sub]);

  function saveFn(items: Patch[]) { sub === 'patch' ? savePatches(items) : saveNoPatches(items); }

  function openAdd() { setEditItem(null); setForm({ name: '', description: '', mcVersion: '', patchCategory: '', previewImage: '', downloadUrl: '' }); setShowModal(true); }
  function openEdit(p: Patch) { setEditItem(p); setForm({ name: p.name, description: p.description, mcVersion: p.mcVersion, patchCategory: (p as any).patchCategory || '', previewImage: p.previewImage || '', downloadUrl: p.downloadUrl || '' }); setShowModal(true); }

  function doSave() {
    const updated = [...items];
    if (editItem) {
      const idx = updated.findIndex(p => p.id === editItem.id);
      if (idx >= 0) updated[idx] = { ...updated[idx], ...form };
    } else {
      updated.push({ id: uid(), ...form, downloads: 0, patchType: sub, createdAt: new Date().toISOString() });
    }
    saveFn(updated);
    setItems(updated);
    setShowModal(false);
    showToast('Đã lưu');
  }

  function del(id: string) {
    if (!confirm('Xóa?')) return;
    const updated = items.filter(p => p.id !== id);
    saveFn(updated);
    setItems(updated);
    showToast('Đã xóa');
  }

  const patchColor = sub === 'patch' ? '#ff6b00' : '#ffd700';

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        <button onClick={() => setSub('patch')} style={{ padding: '5px 14px', borderRadius: 20, cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', background: sub === 'patch' ? 'rgba(255,107,0,0.15)' : 'transparent', border: `1px solid ${sub === 'patch' ? 'rgba(255,107,0,0.5)' : 'rgba(255,255,255,0.15)'}`, color: sub === 'patch' ? '#ff6b00' : 'rgba(255,255,255,0.5)' }}>
          Có Patch ({getPatches().length})
        </button>
        <button onClick={() => setSub('nopatch')} style={{ padding: '5px 14px', borderRadius: 20, cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', background: sub === 'nopatch' ? 'rgba(255,215,0,0.12)' : 'transparent', border: `1px solid ${sub === 'nopatch' ? 'rgba(255,215,0,0.4)' : 'rgba(255,255,255,0.15)'}`, color: sub === 'nopatch' ? '#ffd700' : 'rgba(255,255,255,0.5)' }}>
          No Patch ({getNoPatches().length})
        </button>
        <button onClick={openAdd} className="btn-cyber" style={{ marginLeft: 'auto', fontSize: '0.78rem' }}>+ Thêm mới</button>
      </div>

      <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', marginBottom: 10 }}>
        Danh sách {sub === 'patch' ? 'Patch' : 'No Patch'}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map(p => (
          <div key={p.id} className="card-cyber" style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12, borderColor: `${patchColor}15` }}>
            <div style={{ width: 40, height: 40, borderRadius: 8, background: `${patchColor}12`, border: `1px solid ${patchColor}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', color: patchColor, flexShrink: 0 }}>
              {sub === 'patch' ? '✕' : '◈'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ color: 'white', fontWeight: 600, fontSize: '0.88rem', marginBottom: 3 }}>{p.name}</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {(p as any).patchCategory && (
                  <span style={{ background: `${patchColor}12`, border: `1px solid ${patchColor}30`, color: patchColor, padding: '1px 6px', borderRadius: 3, fontSize: '0.68rem', fontWeight: 700 }}>{(p as any).patchCategory}</span>
                )}
                <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.7rem' }}>{p.mcVersion}</span>
                <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.7rem' }}>↓ {p.downloads?.toLocaleString()}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
              <button onClick={() => openEdit(p)} style={{ background: 'none', border: 'none', color: 'rgba(255,165,0,0.6)', cursor: 'pointer', fontSize: '1rem', padding: 4 }}>✏️</button>
              <button onClick={() => del(p.id)} style={{ background: 'none', border: 'none', color: 'rgba(255,80,80,0.6)', cursor: 'pointer', fontSize: '1rem', padding: 4 }}>🗑️</button>
            </div>
          </div>
        ))}
        {items.length === 0 && <div className="card-cyber" style={{ padding: '30px', textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>Chưa có mục nào</div>}
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-cyber">
            <h3 style={{ color: patchColor, fontWeight: 700, marginBottom: 20 }}>{editItem ? 'Sửa' : 'Thêm'} Patch</h3>
            {(['name', 'description', 'mcVersion', 'patchCategory', 'previewImage', 'downloadUrl'] as const).map(field => (
              <div key={field} style={{ marginBottom: 12 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>
                  {field === 'name' ? 'Tên' : field === 'description' ? 'Mô tả' : field === 'mcVersion' ? 'MC Version' : field === 'patchCategory' ? 'Loại Patch' : field === 'previewImage' ? 'Preview URL' : 'Download URL'}
                </label>
                <input className="input-cyber" value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} />
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setShowModal(false)} className="btn-purple" style={{ flex: 1 }}>Hủy</button>
              <button onClick={doSave} className="btn-cyber" style={{ flex: 1 }}>Lưu</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── PvP ─── */
function PvpTab({ showToast }: { showToast: (m: string, e?: boolean) => void }) {
  const [players, setPlayers] = useState<PvpPlayer[]>(getPvpPlayers());
  const [showModal, setShowModal] = useState(false);
  const [editPlayer, setEditPlayer] = useState<PvpPlayer | null>(null);
  const [form, setForm] = useState({ username: '', avatar: '', mode: 'sword' as PvpMode, rank: 'bronze' as PvpRank, points: 0, wins: 0, losses: 0 });

  const sorted = [...players].sort((a, b) => b.points - a.points);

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
    showToast('Đã lưu player');
  }

  function del(id: string) {
    if (!confirm('Xóa player?')) return;
    const updated = players.filter(p => p.id !== id);
    savePvpPlayers(updated);
    setPlayers(updated);
    showToast('Đã xóa');
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', fontWeight: 600 }}>
          Bảng Xếp Hạng PvP ({players.length} players)
        </div>
        <button onClick={openAdd} className="btn-cyber" style={{ fontSize: '0.78rem' }}>+ Thêm Player</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {sorted.map((p, idx) => {
          const rankInfo = RANKS.find(r => r.key === p.rank) || RANKS[0];
          return (
            <div key={p.id} className="card-cyber" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 24, textAlign: 'center', color: 'rgba(255,255,255,0.35)', fontSize: '0.8rem', fontWeight: 700 }}>#{idx + 1}</div>
              <div style={{ width: 36, height: 36, borderRadius: '50%', overflow: 'hidden', background: '#111', border: `2px solid ${rankInfo.color}40`, flexShrink: 0 }}>
                {p.avatar ? <img src={p.avatar} alt={p.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: rankInfo.color, fontSize: '0.85rem', fontWeight: 800 }}>{p.username[0]?.toUpperCase()}</div>
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: 'white', fontWeight: 600, fontSize: '0.85rem', marginBottom: 2 }}>{p.username}</div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <span className={rankInfo.class}>{rankInfo.label}</span>
                  <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.7rem' }}>{p.mode === 'sword' ? 'Sword' : 'Crystal'}</span>
                  <span style={{ color: '#00ff88', fontSize: '0.7rem' }}>{p.wins}W</span>
                  <span style={{ color: '#ff6464', fontSize: '0.7rem' }}>{p.losses}L</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                <button onClick={() => openEdit(p)} style={{ background: 'none', border: 'none', color: 'rgba(255,165,0,0.6)', cursor: 'pointer', fontSize: '1rem', padding: 4 }}>✏️</button>
                <button onClick={() => del(p.id)} style={{ background: 'none', border: 'none', color: 'rgba(255,80,80,0.6)', cursor: 'pointer', fontSize: '1rem', padding: 4 }}>🗑️</button>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-cyber">
            <h3 style={{ color: '#00ffff', fontWeight: 700, marginBottom: 20 }}>{editPlayer ? 'Sửa' : 'Thêm'} người chơi</h3>
            <div style={{ marginBottom: 12 }}><label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Tên</label><input className="input-cyber" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} /></div>
            <div style={{ marginBottom: 12 }}><label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Avatar URL</label><input className="input-cyber" value={form.avatar} onChange={e => setForm(f => ({ ...f, avatar: e.target.value }))} /></div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <div style={{ flex: 1 }}><label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Rank</label>
                <select className="input-cyber" value={form.rank} onChange={e => setForm(f => ({ ...f, rank: e.target.value as PvpRank }))}>
                  <option value="bronze">Đồng</option><option value="silver">Bạc</option><option value="platinum">Bạch Kim</option><option value="diamond">Kim Cương</option><option value="pro">Pro</option>
                </select>
              </div>
              <div style={{ flex: 1 }}><label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Mode</label>
                <select className="input-cyber" value={form.mode} onChange={e => setForm(f => ({ ...f, mode: e.target.value as PvpMode }))}>
                  <option value="sword">Sword</option><option value="crystal">Crystal</option>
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
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setShowModal(false)} className="btn-purple" style={{ flex: 1 }}>Hủy</button>
              <button onClick={doSave} className="btn-cyber" style={{ flex: 1 }}>Lưu</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Settings ─── */
function SettingsTab({ showToast }: { showToast: (m: string, e?: boolean) => void }) {
  const [settings, setS] = useState<SiteSettings>(getSettings());

  function save() { saveSettings(settings); showToast('Đã lưu cài đặt'); }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card-cyber" style={{ padding: 20 }}>
        <div style={{ color: '#00ffff', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>▣ Logo Website</div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', overflow: 'hidden', background: '#111', border: '1px solid rgba(0,255,255,0.3)', flexShrink: 0 }}>
            {settings.heroAvatar && <img src={settings.heroAvatar} alt="logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
          </div>
          <input className="input-cyber" value={settings.heroAvatar || ''} onChange={e => setS(s => ({ ...s, heroAvatar: e.target.value }))} placeholder="URL ảnh logo..." style={{ flex: 1 }} />
          <button onClick={save} className="btn-cyber" style={{ whiteSpace: 'nowrap', fontSize: '0.78rem' }}>Lưu</button>
        </div>
      </div>

      <div className="card-cyber" style={{ padding: 20 }}>
        <div style={{ color: '#00ffff', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>◎ Social Links</div>
        {[{ label: 'Discord', key: 'discord' }, { label: 'YouTube', key: 'youtube' }, { label: 'TikTok', key: 'tiktok' }].map(s => (
          <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.82rem', width: 60 }}>{s.label}</span>
            <input className="input-cyber" value={(settings as any)[s.key] || ''} onChange={e => setS(prev => ({ ...prev, [s.key]: e.target.value }))} placeholder={`https://...`} style={{ flex: 1 }} />
          </div>
        ))}
        <button onClick={save} className="btn-cyber" style={{ marginTop: 4, fontSize: '0.82rem' }}>Lưu Social Links</button>
      </div>

      <div className="card-cyber" style={{ padding: 20 }}>
        <div style={{ color: '#00ffff', fontWeight: 700, marginBottom: 14 }}>Màu Viền Section</div>
        {(Object.keys(settings.sectionColors || {}) as Array<keyof typeof settings.sectionColors>).map(key => (
          <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', width: 80, textTransform: 'capitalize' }}>{key}</span>
            <input type="color" value={settings.sectionColors?.[key] || '#00ffff'} onChange={e => setS(s => ({ ...s, sectionColors: { ...s.sectionColors, [key]: e.target.value } }))} style={{ width: 36, height: 36, border: 'none', background: 'none', cursor: 'pointer', borderRadius: 6 }} />
            <input className="input-cyber" value={settings.sectionColors?.[key] || ''} onChange={e => setS(s => ({ ...s, sectionColors: { ...s.sectionColors, [key]: e.target.value } }))} style={{ flex: 1 }} />
          </div>
        ))}
        <button onClick={save} className="btn-cyber" style={{ fontSize: '0.82rem' }}>Lưu Màu</button>
      </div>

      <div className="card-cyber" style={{ padding: 20 }}>
        <div style={{ color: '#00ffff', fontWeight: 700, marginBottom: 14 }}>Nội Dung Bio</div>
        <textarea className="input-cyber" rows={3} value={settings.heroBio} onChange={e => setS(s => ({ ...s, heroBio: e.target.value }))} style={{ resize: 'vertical', marginBottom: 10 }} />
        <button onClick={save} className="btn-cyber" style={{ fontSize: '0.82rem' }}>Lưu Bio</button>
      </div>
    </div>
  );
}

/* ─── Playlist ─── */
function PlaylistTab({ showToast }: { showToast: (m: string, e?: boolean) => void }) {
  const [music, setMusicLocal] = useState(getMusic());
  const [songName, setSongName] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');

  function extractVideoId(url: string) {
    const match = url.match(/(?:v=|youtu\.be\/|\/embed\/)([^&\s?]+)/);
    return match ? match[1] : url.trim();
  }

  function addSong() {
    const id = extractVideoId(youtubeUrl);
    if (!id) { showToast('Nhập YouTube URL hoặc Video ID', true); return; }
    const entry = songName.trim() ? { id, name: songName.trim() } : { id, name: id };
    const playlist = [...(music.playlist || [])];
    const updated = { ...music, playlist: [...playlist, typeof playlist[0] === 'string' ? id : entry] };
    const simpleUpdated = { ...music, playlist: [...playlist, id] as string[] };
    saveMusic(simpleUpdated);
    setMusicLocal(simpleUpdated);
    setSongName('');
    setYoutubeUrl('');
    showToast('Đã thêm bài hát');
  }

  function removeSong(idx: number) {
    const updated = { ...music, playlist: music.playlist.filter((_: string, i: number) => i !== idx) };
    saveMusic(updated);
    setMusicLocal(updated);
    showToast('Đã xóa');
  }

  return (
    <div>
      <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', marginBottom: 14 }}>
        Quản lý Playlist ({music.playlist?.length || 0} bài)
      </div>
      <div className="card-cyber" style={{ padding: 16, marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <input className="input-cyber" value={songName} onChange={e => setSongName(e.target.value)} placeholder="Tên bài hát" style={{ flex: 1 }} />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="input-cyber" value={youtubeUrl} onChange={e => setYoutubeUrl(e.target.value)} placeholder="YouTube URL hoặc Video ID" style={{ flex: 1 }} onKeyDown={e => e.key === 'Enter' && addSong()} />
          <button onClick={addSong} className="btn-cyber">+ Thêm</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {(music.playlist || []).map((id: string, idx: number) => (
          <div key={idx} className="card-cyber" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 22, height: 22, borderRadius: 4, background: 'rgba(0,255,255,0.1)', border: '1px solid rgba(0,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00ffff', fontSize: '0.7rem', flexShrink: 0 }}>♪</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ color: 'white', fontSize: '0.85rem', fontWeight: 600 }}>Video ID: {id}</div>
              <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.72rem', wordBreak: 'break-all' }}>
                https://www.youtube.com/watch?v={id}
              </div>
            </div>
            <button onClick={() => removeSong(idx)} style={{ background: 'none', border: 'none', color: 'rgba(255,80,80,0.6)', cursor: 'pointer', fontSize: '1rem', padding: 4 }}>🗑️</button>
          </div>
        ))}
        {(!music.playlist || music.playlist.length === 0) && (
          <div className="card-cyber" style={{ padding: '30px', textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>Chưa có bài hát nào</div>
        )}
      </div>
    </div>
  );
}

/* ─── Announce ─── */
function AnnounceTab({ showToast }: { showToast: (m: string, e?: boolean) => void }) {
  const [ann, setAnn] = useState(getAnnouncement());
  const [annColor, setAnnColor] = useState('#00ff88');

  function save() { saveAnnouncement(ann); showToast('Đã lưu thông báo'); }
  function clear() { const u = { text: '', active: false }; saveAnnouncement(u); setAnn(u); showToast('Đã ẩn thông báo'); }

  return (
    <div className="card-cyber" style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem' }}>Hiển thị thông báo:</span>
        <span style={{ color: ann.active ? '#00ff88' : 'rgba(255,255,255,0.3)', fontSize: '0.8rem' }}>{ann.active ? 'Đang hiển thị' : 'Đã ẩn'}</span>
      </div>
      <div style={{ marginBottom: 12 }}>
        <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', display: 'block', marginBottom: 6 }}>Nội dung thông báo</label>
        <textarea className="input-cyber" rows={3} value={ann.text} onChange={e => setAnn(a => ({ ...a, text: e.target.value }))} placeholder="Nhập nội dung..." style={{ resize: 'vertical' }} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>Màu thông báo:</span>
        <input type="color" value={annColor} onChange={e => setAnnColor(e.target.value)} style={{ width: 32, height: 32, border: 'none', background: 'none', cursor: 'pointer', borderRadius: 4 }} />
        <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>{annColor}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          <input type="checkbox" checked={ann.active} onChange={e => setAnn(a => ({ ...a, active: e.target.checked }))} />
          <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem' }}>Kích hoạt thông báo</span>
        </label>
      </div>
      <button onClick={save} className="btn-cyber" style={{ width: '100%' }}>Lưu thông báo</button>
    </div>
  );
}

/* ─── Avatar ─── */
function AvatarTab({ showToast }: { showToast: (m: string, e?: boolean) => void }) {
  const user = getCurrentUser();
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar || '');
  const [preview, setPreview] = useState(user?.avatar || '');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function applyAvatar(url: string) {
    updateCurrentUser({ avatar: url });
    const settings = getSettings();
    saveSettings({ ...settings, heroAvatar: url });
    setPreview(url);
  }

  function saveFromUrl() {
    if (!avatarUrl.trim()) { showToast('Nhập URL avatar', true); return; }
    applyAvatar(avatarUrl.trim());
    showToast('Đã cập nhật avatar');
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { showToast('Chỉ hỗ trợ file ảnh', true); return; }
    if (file.size > 2 * 1024 * 1024) { showToast('Ảnh quá lớn (tối đa 2MB)', true); return; }
    setUploading(true);
    const reader = new FileReader();
    reader.onload = ev => {
      const base64 = ev.target?.result as string;
      setAvatarUrl(base64);
      applyAvatar(base64);
      setUploading(false);
      showToast('Đã tải ảnh lên thành công');
    };
    reader.onerror = () => { setUploading(false); showToast('Lỗi đọc file', true); };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  return (
    <div className="card-cyber" style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', overflow: 'hidden', background: '#111', border: '2px solid gold', flexShrink: 0, position: 'relative' }}>
          {preview ? (
            <img src={preview} alt={user?.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'gold', fontWeight: 800, fontSize: '1.5rem' }}>{user?.username?.[0]}</div>
          )}
        </div>
        <div>
          <div style={{ color: 'white', fontWeight: 700, fontSize: '1rem' }}>{user?.username}</div>
          <div style={{ color: 'rgba(255,215,0,0.7)', fontSize: '0.78rem' }}>Admin</div>
        </div>
      </div>

      <div style={{ marginBottom: 10 }}>
        <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', display: 'block', marginBottom: 6 }}>URL Avatar mới</label>
        <input className="input-cyber" value={avatarUrl.startsWith('data:') ? '' : avatarUrl} onChange={e => setAvatarUrl(e.target.value)} placeholder="https://..." />
      </div>
      <button onClick={saveFromUrl} className="btn-cyber" style={{ width: '100%', marginBottom: 10 }}>Cập nhật từ URL</button>

      <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.25)', fontSize: '0.75rem', marginBottom: 10 }}>hoặc</div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
        className="btn-purple"
        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: uploading ? 0.6 : 1, cursor: uploading ? 'wait' : 'pointer' }}
      >
        {uploading ? (
          <>⏳ Đang xử lý...</>
        ) : (
          <>↑ Tải ảnh từ thiết bị</>
        )}
      </button>
      <div style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.7rem', textAlign: 'center', marginTop: 8 }}>
        Hỗ trợ JPG, PNG, GIF, WebP — tối đa 2MB
      </div>
    </div>
  );
}

/* ─── Password ─── */
function PasswordTab({ showToast }: { showToast: (m: string, e?: boolean) => void }) {
  const [form, setForm] = useState({ current: '', newPw: '', confirm: '' });

  function save() {
    const user = getCurrentUser();
    if (!user) return;
    if (form.current !== user.password) { showToast('Mật khẩu cũ không đúng', true); return; }
    if (form.newPw.length < 6) { showToast('Mật khẩu mới phải có ít nhất 6 ký tự', true); return; }
    if (form.newPw !== form.confirm) { showToast('Mật khẩu xác nhận không khớp', true); return; }
    updateCurrentUser({ password: form.newPw });
    setForm({ current: '', newPw: '', confirm: '' });
    showToast('Đã đổi mật khẩu thành công');
  }

  return (
    <div className="card-cyber" style={{ padding: 20 }}>
      {[{ key: 'current', label: 'Mật khẩu cũ' }, { key: 'newPw', label: 'Mật khẩu mới' }, { key: 'confirm', label: 'Xác nhận mật khẩu mới' }].map(f => (
        <div key={f.key} style={{ marginBottom: 14 }}>
          <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', display: 'block', marginBottom: 6 }}>{f.label}</label>
          <input className="input-cyber" type="password" value={form[f.key as keyof typeof form]} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))} />
        </div>
      ))}
      <button onClick={save} className="btn-cyber" style={{ width: '100%', marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        🔒 Đổi mật khẩu
      </button>
    </div>
  );
}
