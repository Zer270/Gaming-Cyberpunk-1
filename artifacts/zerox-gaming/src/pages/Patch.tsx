import { useState, useEffect } from 'react';
import { getPatches, savePatches, getCurrentUser, incrementDownload, type Patch, getSettings } from '../lib/storage';

function uid() { return Math.random().toString(36).substr(2, 9) + Date.now().toString(36); }

export default function PatchPage() {
  const [patches, setPatches] = useState<Patch[]>([]);
  const [user] = useState(getCurrentUser());
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Patch | null>(null);
  const [form, setForm] = useState({ name: '', description: '', mcVersion: '', previewImage: '', downloadUrl: '' });
  const settings = getSettings();
  const borderColor = settings.sectionColors?.patch || '#00ff88';

  useEffect(() => { setPatches(getPatches()); }, []);

  function openAdd() { setEditItem(null); setForm({ name: '', description: '', mcVersion: '', previewImage: '', downloadUrl: '' }); setShowModal(true); }
  function openEdit(p: Patch) { setEditItem(p); setForm({ name: p.name, description: p.description, mcVersion: p.mcVersion, previewImage: p.previewImage || '', downloadUrl: p.downloadUrl || '' }); setShowModal(true); }

  function save() {
    const updated = [...patches];
    if (editItem) {
      const idx = updated.findIndex(p => p.id === editItem.id);
      if (idx >= 0) updated[idx] = { ...updated[idx], ...form };
    } else {
      updated.push({ id: uid(), ...form, downloads: 0, patchType: 'patch', createdAt: new Date().toISOString() });
    }
    savePatches(updated);
    setPatches(updated);
    setShowModal(false);
  }

  function deleteItem(id: string) {
    if (!confirm('Xóa patch này?')) return;
    const updated = patches.filter(p => p.id !== id);
    savePatches(updated);
    setPatches(updated);
  }

  function handleDownload(p: Patch) {
    incrementDownload('patch', p.id);
    setPatches(getPatches());
    if (p.downloadUrl && p.downloadUrl !== '#') window.open(p.downloadUrl, '_blank');
    else alert('Link tải sẽ được cập nhật sớm!');
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 16px' }}>
      <div className="section-header">
        <h2 style={{ color: borderColor, textShadow: `0 0 20px ${borderColor}60` }}>MINECRAFT PATCH</h2>
        <div className="section-header-line" style={{ background: `linear-gradient(90deg, ${borderColor}80, transparent)` }} />
        {user?.level === 'admin' && (
          <button className="btn-cyber" onClick={openAdd}>+ Thêm Patch</button>
        )}
      </div>

      <div style={{ marginBottom: 16, padding: '12px 16px', background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.2)', borderRadius: 8, color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>
        🔧 Các bản patch đã được chỉnh sửa, tối ưu hóa FPS và PvP cho Minecraft Java Edition.
      </div>

      <div className="pack-grid">
        {patches.map(patch => (
          <div key={patch.id} className="card-cyber" style={{ borderColor: `${borderColor}25` }}>
            {patch.previewImage && (
              <div style={{ height: 140, overflow: 'hidden', borderRadius: '6px 6px 0 0', margin: '-1px -1px 0', position: 'relative' }}>
                <img src={patch.previewImage} alt={patch.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent, rgba(10,10,20,0.9))' }} />
                <div style={{ position: 'absolute', top: 8, left: 8 }}>
                  <span style={{ background: `${borderColor}25`, border: `1px solid ${borderColor}50`, color: borderColor, padding: '2px 8px', borderRadius: 3, fontSize: '0.7rem', fontWeight: 700 }}>
                    MC {patch.mcVersion}
                  </span>
                </div>
              </div>
            )}
            <div style={{ padding: 16 }}>
              <h3 style={{ color: 'white', fontWeight: 700, fontSize: '1rem', marginBottom: 8 }}>{patch.name}</h3>
              <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.82rem', marginBottom: 12, lineHeight: 1.5 }}>{patch.description}</p>
              {!patch.previewImage && (
                <div style={{ marginBottom: 12 }}>
                  <span style={{ background: `${borderColor}25`, border: `1px solid ${borderColor}50`, color: borderColor, padding: '2px 8px', borderRadius: 3, fontSize: '0.75rem', fontWeight: 700 }}>
                    MC {patch.mcVersion}
                  </span>
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="download-count">📥 {patch.downloads?.toLocaleString() || 0} lượt tải</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {user?.level === 'admin' && (
                    <>
                      <button onClick={() => openEdit(patch)} style={{ background: 'none', border: '1px solid rgba(255,165,0,0.4)', color: 'orange', padding: '4px 8px', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem' }}>Sửa</button>
                      <button onClick={() => deleteItem(patch.id)} style={{ background: 'none', border: '1px solid rgba(255,60,60,0.4)', color: '#ff6464', padding: '4px 8px', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem' }}>Xóa</button>
                    </>
                  )}
                  <button onClick={() => handleDownload(patch)} className="btn-cyber" style={{ fontSize: '0.75rem', padding: '4px 12px' }}>📥 Tải</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {patches.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'rgba(255,255,255,0.3)' }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>🔧</div>
          <div>Chưa có patch nào</div>
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-cyber">
            <h3 style={{ color: borderColor, fontWeight: 700, marginBottom: 20 }}>{editItem ? 'Sửa Patch' : 'Thêm Patch'}</h3>
            {(['name', 'description', 'mcVersion', 'previewImage', 'downloadUrl'] as const).map(field => (
              <div key={field} style={{ marginBottom: 12 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>
                  {field === 'name' ? 'Tên Patch' : field === 'description' ? 'Mô tả' : field === 'mcVersion' ? 'Phiên bản MC' : field === 'previewImage' ? 'Link Preview' : 'Link Download'}
                </label>
                <input className="input-cyber" value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} />
              </div>
            ))}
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
