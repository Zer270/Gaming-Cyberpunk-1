import { useState, useEffect } from 'react';
import { isEditMode, toggleEditMode, onEditModeChange } from '../lib/editMode';
import { getCurrentUser } from '../lib/storage';

export default function EditModeBar() {
  const [active, setActive] = useState(isEditMode());
  const user = getCurrentUser();

  useEffect(() => {
    return onEditModeChange(setActive);
  }, []);

  if (!user || user.level !== 'admin') return null;

  return (
    <div style={{
      position: 'fixed', bottom: 80, right: 16, zIndex: 999,
      display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8,
    }}>
      {active && (
        <div style={{
          background: 'rgba(255,215,0,0.1)',
          border: '1px solid rgba(255,215,0,0.4)',
          borderRadius: 8, padding: '6px 12px',
          color: 'rgba(255,215,0,0.8)', fontSize: '0.72rem', fontWeight: 600,
          backdropFilter: 'blur(12px)',
          boxShadow: '0 0 14px rgba(255,215,0,0.15)',
          animation: 'pulse-gold 2s ease-in-out infinite',
        }}>
          ✏️ Edit Mode đang bật — click vào nội dung để sửa
        </div>
      )}
      <button
        onClick={toggleEditMode}
        title={active ? 'Tắt Edit Mode' : 'Bật Edit Mode'}
        style={{
          width: 46, height: 46, borderRadius: '50%', cursor: 'pointer',
          border: active ? '2px solid gold' : '2px solid rgba(255,215,0,0.3)',
          background: active ? 'rgba(255,215,0,0.18)' : 'rgba(4,4,12,0.9)',
          color: active ? 'gold' : 'rgba(255,215,0,0.5)',
          fontSize: '1.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: active ? '0 0 18px rgba(255,215,0,0.5)' : '0 0 8px rgba(0,0,0,0.5)',
          transition: 'all 0.25s',
          backdropFilter: 'blur(12px)',
        }}
      >
        {active ? '✏️' : '✏️'}
      </button>
    </div>
  );
}
