import { useRef, useState } from 'react';

interface ImageUploadProps {
  value: string;
  onChange: (base64: string) => void;
  onError?: (msg: string) => void;
  maxMB?: number;
  label?: string;
  previewHeight?: number;
  color?: string;
}

export default function ImageUpload({
  value,
  onChange,
  onError,
  maxMB = 3,
  label = 'Kéo thả ảnh vào đây hoặc click để chọn file',
  previewHeight = 120,
  color = '#00ffff',
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);

  function processFile(file: File) {
    if (!file.type.startsWith('image/')) {
      onError?.('Chỉ hỗ trợ file ảnh (JPG, PNG, GIF, WebP)');
      return;
    }
    if (file.size > maxMB * 1024 * 1024) {
      onError?.(`Ảnh quá lớn (tối đa ${maxMB}MB)`);
      return;
    }
    setLoading(true);
    const reader = new FileReader();
    reader.onload = ev => {
      onChange(ev.target?.result as string);
      setLoading(false);
    };
    reader.onerror = () => { onError?.('Lỗi đọc file'); setLoading(false); };
    reader.readAsDataURL(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  }

  return (
    <div>
      {value && (
        <div style={{ position: 'relative', marginBottom: 8, borderRadius: 8, overflow: 'hidden', height: previewHeight, background: '#111' }}>
          <img
            src={value}
            alt="preview"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
          <button
            onClick={() => onChange('')}
            style={{
              position: 'absolute', top: 6, right: 6,
              background: 'rgba(0,0,0,0.7)', border: '1px solid rgba(255,80,80,0.5)',
              color: '#ff6464', borderRadius: 4, padding: '2px 8px',
              cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700,
            }}
          >
            ✕ Xóa
          </button>
        </div>
      )}

      <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleChange} />

      <div
        className={`img-drop-zone${dragging ? ' drag-over' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        style={{ borderColor: dragging ? color : undefined }}
      >
        {loading ? (
          <div style={{ color, fontSize: '0.85rem' }}>⏳ Đang xử lý...</div>
        ) : (
          <>
            <div style={{ fontSize: '2rem', marginBottom: 6 }}>🖼️</div>
            <div style={{ color, fontWeight: 600, fontSize: '0.85rem', marginBottom: 4 }}>
              {value ? 'Thay đổi ảnh' : label}
            </div>
            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem' }}>
              JPG · PNG · GIF · WebP — tối đa {maxMB}MB
            </div>
          </>
        )}
      </div>
    </div>
  );
}
