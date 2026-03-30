import { useState, useEffect } from 'react';
import { getBedrockPacks, saveBedrockPacks, getCurrentUser, incrementDownload, type Pack, getSettings } from '../lib/storage';

function uid() { return Math.random().toString(36).substr(2, 9) + Date.now().toString(36); }

const FILTERS = ['Tất cả', 'FPS Boost', 'PvP', 'UI', 'Icon', 'Environment', 'Full Pack'];

export default function Bedrock() {
  const [packs, setPacks] = useState<Pack[]>([]);
  const [filter, setFilter] = useState('Tất cả');
  const [user] = useState(getCurrentUser());
  const [showModal, setShowModal] = useState(false);
  const [editPack, setEditPack] = useState<Pack | null>(null);
  const [form, setForm] = useState({ name: '', description: '', type: 'FPS Boost', mcVersion: '1.20 - 1.21', tags: '', previewImage: '', downloadUrl: '' });
  const settings = getSettings();
  const borderColor = settings.sectionColors?.bedrock || '#00ff88';

  useEffect(() => { setPacks(getBedrockPacks()); }, []);

  const filtered = filter === 'Tất cả' ? packs : packs.filter(p => p.type === filter);

  function openAdd() { setEditPack(null); setForm({ name: '', description: '', type: 'FPS Boost', mcVersion: '1.20 - 1.21', tags: '', previewImage: '', downloadUrl: '' }); setShowModal(true); }
  function openEdit(p: Pack) {
    setEditPack(p);
    setForm({ name: p.name, description: p.description, type: p.type, mcVersion: (p as any).mcVersion || '', tags: (p.tags || []).join(', '), previewImage: p.previewImage || '', downloadUrl: p.downloadUrl || '' });
    setShowModal(true);
  }

  function save() {
    const updated = [...packs];
    const data = { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
    if (editPack) {
      const idx = updated.findIndex(p => p.id === editPack.id);
      if (idx >= 0) updated[idx] = { ...updated[idx], ...data };
    } else {
      updated.push({ id: uid(), ...data, downloads: 0, createdAt: new Date().toISOString() });
    }
    saveBedrockPacks(updated);
    setPacks(updated);
    setShowModal(false);
  }

  function deletePack(id: string) {
    if (!confirm('Xóa pack này?')) return;
    const updated = packs.filter(p => p.id !== id);
    saveBedrockPacks(updated);
    setPacks(updated);
  }

  function handleDownload(pack: Pack) {
    incrementDownload('bedrock', pack.id);
    setPacks(getBedrockPacks());
    if (pack.downloadUrl && pack.downloadUrl !== '#') window.open(pack.downloadUrl, '_blank');
    else alert('Link tải sẽ được cập nhật sớm!');
  }

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '40px 16px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 16px', borderRadius: 20, border: `1px solid ${borderColor}50`, background: `${borderColor}10`, color: borderColor, fontSize: '0.8rem', fontWeight: 700, marginBottom: 16 }}>
          ▣ Bedrock Edition
        </div>
        <h1 style={{ fontSize: 'clamp(1.8rem,5vw,2.5rem)', fontWeight: 800, color: 'white', marginBottom: 10 }}>
          RS Pack <span style={{ color: borderColor }}>Bedrock</span>
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.88rem', maxWidth: 500, margin: '0 auto' }}>
          Resource Pack tối ưu cho Minecraft Bedrock Edition. FPS boost, PvP textures và UI cực đẹp.
        </p>
      </div>

      {/* Filters + Admin button */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '7px 14px', borderRadius: 20, cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem',
            background: filter === f ? borderColor : 'transparent',
            border: `1px solid ${filter === f ? borderColor : 'rgba(255,255,255,0.2)'}`,
            color: filter === f ? '#000' : 'rgba(255,255,255,0.55)',
            transition: 'all 0.2s',
          }}>
            {f}
          </button>
        ))}
      </div>

      {user?.level === 'admin' && (
        <div style={{ marginBottom: 20 }}>
          <button onClick={openAdd} className="btn-cyber" style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span>+</span> Thêm Pack
          </button>
        </div>
      )}

      {/* Pack list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {filtered.map(pack => (
          <div key={pack.id} className="card-cyber" style={{ borderColor: `${borderColor}20`, padding: 0, overflow: 'hidden' }}>
            {/* Image */}
            {pack.previewImage && (
              <div style={{ height: 200, overflow: 'hidden', position: 'relative' }}>
                <img src={pack.previewImage} alt={pack.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 50%, rgba(6,6,18,0.95))' }} />
                {/* Version badge on image */}
                {(pack as any).mcVersion && (
                  <span style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.7)', border: `1px solid ${borderColor}50`, color: borderColor, padding: '2px 8px', borderRadius: 4, fontSize: '0.72rem', fontWeight: 700 }}>
                    {(pack as any).mcVersion}
                  </span>
                )}
              </div>
            )}

            {/* Content */}
            <div style={{ padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 }}>
                <h3 style={{ color: 'white', fontWeight: 700, fontSize: '1rem', lineHeight: 1.3 }}>{pack.name}</h3>
                {!(pack as any).mcVersion && (
                  <span style={{ background: `${borderColor}15`, border: `1px solid ${borderColor}35`, color: borderColor, padding: '1px 7px', borderRadius: 3, fontSize: '0.7rem', fontWeight: 700, flexShrink: 0 }}>{pack.type}</span>
                )}
              </div>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.82rem', lineHeight: 1.6, marginBottom: 10 }}>{pack.description}</p>

              {/* Tags */}
              {pack.tags && pack.tags.length > 0 && (
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 12 }}>
                  <span style={{ background: `${borderColor}12`, border: `1px solid ${borderColor}35`, color: borderColor, padding: '2px 8px', borderRadius: 4, fontSize: '0.7rem', fontWeight: 700 }}>
                    {pack.type}
                  </span>
                  {pack.tags.map(tag => (
                    <span key={tag} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', padding: '2px 8px', borderRadius: 4, fontSize: '0.7rem' }}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Footer row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                  ↓ {pack.downloads?.toLocaleString() || 0} lượt tải
                </span>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {user?.level === 'admin' && (
                    <>
                      <button onClick={() => openEdit(pack)} style={{ background: 'none', border: 'none', color: 'rgba(255,165,0,0.55)', cursor: 'pointer', fontSize: '1rem', padding: 2 }} title="Sửa">✏️</button>
                      <button onClick={() => deletePack(pack.id)} style={{ background: 'none', border: 'none', color: 'rgba(255,80,80,0.55)', cursor: 'pointer', fontSize: '1rem', padding: 2 }} title="Xóa">🗑️</button>
                    </>
                  )}
                  <button onClick={() => handleDownload(pack)} style={{
                    display: 'flex', alignItems: 'center', gap: 4, padding: '6px 14px',
                    borderRadius: 6, border: `1px solid ${borderColor}60`,
                    background: `${borderColor}10`, color: borderColor,
                    cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem',
                    transition: 'all 0.2s',
                  }}
                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = `${borderColor}25`; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = `${borderColor}10`; }}
                  >
                    ↓ Tải
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'rgba(255,255,255,0.25)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>▣</div>
            <div style={{ fontSize: '0.9rem' }}>Không có pack nào phù hợp</div>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-cyber">
            <h3 style={{ color: borderColor, fontWeight: 700, marginBottom: 20 }}>{editPack ? 'Sửa Pack' : 'Thêm Pack Bedrock'}</h3>
            <div style={{ marginBottom: 12 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Tên Pack</label>
              <input className="input-cyber" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Description</label>
              <textarea className="input-cyber" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} style={{ resize: 'vertical' }} />
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <div style={{ flex: 1 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Type</label>
                <select className="input-cyber" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                  {['FPS Boost', 'PvP', 'UI', 'Icon', 'Environment', 'Full Pack'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Version</label>
                <input className="input-cyber" value={form.mcVersion} onChange={e => setForm(f => ({ ...f, mcVersion: e.target.value }))} placeholder="1.20 - 1.21" />
              </div>
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Preview</label>
              <input className="input-cyber" value={form.previewImage} onChange={e => setForm(f => ({ ...f, previewImage: e.target.value }))} placeholder="https://..." />
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>DownloadUrl</label>
              <input className="input-cyber" value={form.downloadUrl} onChange={e => setForm(f => ({ ...f, downloadUrl: e.target.value }))} placeholder="#" />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Tags (phân cách bằng dấu phẩy)</label>
              <input className="input-cyber" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="FPS, PvP, Lag Reduce" />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setShowModal(false)} className="btn-purple" style={{ flex: 1 }}>Hủy</button>
              <button onClick={save} className="btn-cyber" style={{ flex: 1 }}>Lưu</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
