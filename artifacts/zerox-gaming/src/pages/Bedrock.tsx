import { useState, useEffect } from 'react';
import { getBedrockPacks, saveBedrockPacks, getCurrentUser, incrementDownload, type Pack, getSettings } from '../lib/storage';

function uid() { return Math.random().toString(36).substr(2, 9) + Date.now().toString(36); }

const TYPES = ['All', 'PvP', 'FPS', 'UI', 'Icon', 'Vanilla'];

export default function Bedrock() {
  const [packs, setPacks] = useState<Pack[]>([]);
  const [filter, setFilter] = useState('All');
  const [user] = useState(getCurrentUser());
  const [showModal, setShowModal] = useState(false);
  const [editPack, setEditPack] = useState<Pack | null>(null);
  const [form, setForm] = useState({ name: '', description: '', type: 'PvP', tags: '', previewImage: '', downloadUrl: '' });
  const settings = getSettings();
  const borderColor = settings.sectionColors?.bedrock || '#00ffff';

  useEffect(() => { setPacks(getBedrockPacks()); }, []);

  const filtered = filter === 'All' ? packs : packs.filter(p => p.type === filter);

  function openAdd() { setEditPack(null); setForm({ name: '', description: '', type: 'PvP', tags: '', previewImage: '', downloadUrl: '' }); setShowModal(true); }
  function openEdit(p: Pack) { setEditPack(p); setForm({ name: p.name, description: p.description, type: p.type, tags: (p.tags || []).join(', '), previewImage: p.previewImage || '', downloadUrl: p.downloadUrl || '' }); setShowModal(true); }

  function save() {
    const updated = [...packs];
    if (editPack) {
      const idx = updated.findIndex(p => p.id === editPack.id);
      if (idx >= 0) updated[idx] = { ...updated[idx], ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
    } else {
      updated.push({ id: uid(), ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean), downloads: 0, createdAt: new Date().toISOString() });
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
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 16px' }}>
      <div className="section-header">
        <h2 style={{ color: borderColor, textShadow: `0 0 20px ${borderColor}60` }}>RS PACK BEDROCK</h2>
        <div className="section-header-line" style={{ background: `linear-gradient(90deg, ${borderColor}80, transparent)` }} />
        {user?.level === 'admin' && (
          <button className="btn-cyber" onClick={openAdd}>+ Thêm Pack</button>
        )}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {TYPES.map(t => (
          <button key={t} onClick={() => setFilter(t)} style={{
            padding: '6px 14px', borderRadius: 4, cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem',
            background: filter === t ? `${borderColor}20` : 'transparent',
            border: filter === t ? `1px solid ${borderColor}` : '1px solid rgba(255,255,255,0.15)',
            color: filter === t ? borderColor : 'rgba(255,255,255,0.5)',
            transition: 'all 0.3s',
          }}>
            {t}
          </button>
        ))}
      </div>

      <div className="pack-grid">
        {filtered.map(pack => (
          <div key={pack.id} className="card-cyber" style={{ borderColor: `${borderColor}25` }}>
            {pack.previewImage && (
              <div style={{ height: 160, overflow: 'hidden', borderRadius: '6px 6px 0 0', margin: '-1px -1px 0', position: 'relative' }}>
                <img src={pack.previewImage} alt={pack.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent, rgba(10,10,20,0.8))' }} />
              </div>
            )}
            <div style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <h3 style={{ color: 'white', fontWeight: 700, fontSize: '1rem' }}>{pack.name}</h3>
                <span style={{ background: `${borderColor}20`, border: `1px solid ${borderColor}40`, color: borderColor, padding: '2px 8px', borderRadius: 4, fontSize: '0.7rem', fontWeight: 700 }}>
                  {pack.type}
                </span>
              </div>
              <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.82rem', marginBottom: 12, lineHeight: 1.5 }}>{pack.description}</p>
              {pack.tags && pack.tags.length > 0 && (
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 12 }}>
                  {pack.tags.map(tag => (
                    <span key={tag} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', padding: '1px 6px', borderRadius: 3, fontSize: '0.7rem' }}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="download-count">📥 {pack.downloads?.toLocaleString() || 0} lượt tải</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {user?.level === 'admin' && (
                    <>
                      <button onClick={() => openEdit(pack)} style={{ background: 'none', border: '1px solid rgba(255,165,0,0.4)', color: 'orange', padding: '4px 8px', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem' }}>Sửa</button>
                      <button onClick={() => deletePack(pack.id)} style={{ background: 'none', border: '1px solid rgba(255,60,60,0.4)', color: '#ff6464', padding: '4px 8px', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem' }}>Xóa</button>
                    </>
                  )}
                  <button onClick={() => handleDownload(pack)} className="btn-cyber" style={{ fontSize: '0.75rem', padding: '4px 12px' }}>
                    📥 Tải
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'rgba(255,255,255,0.3)' }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>📦</div>
          <div>Không có pack nào</div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-cyber">
            <h3 style={{ color: '#00ffff', fontWeight: 700, marginBottom: 20 }}>{editPack ? 'Sửa Pack' : 'Thêm Pack Bedrock'}</h3>
            {(['name', 'description', 'previewImage', 'downloadUrl'] as const).map(field => (
              <div key={field} style={{ marginBottom: 12 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>
                  {field === 'name' ? 'Tên Pack' : field === 'description' ? 'Mô tả' : field === 'previewImage' ? 'Link Preview Image' : 'Link Download'}
                </label>
                <input className="input-cyber" value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} placeholder={field === 'previewImage' ? 'https://...' : ''} />
              </div>
            ))}
            <div style={{ marginBottom: 12 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Loại Pack</label>
              <select className="input-cyber" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                {['PvP', 'FPS', 'UI', 'Icon', 'Vanilla'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>Tags (phân cách bằng dấu phẩy)</label>
              <input className="input-cyber" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="FPS Boost, PvP, Low Fire" />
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
