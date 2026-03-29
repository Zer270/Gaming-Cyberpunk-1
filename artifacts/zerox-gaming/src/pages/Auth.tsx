import { useState } from 'react';
import { useLocation } from 'wouter';
import { login, register } from '../lib/auth';

export default function Auth() {
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = login(form.username || form.email, form.password);
    setLoading(false);
    if (res.success) {
      navigate('/dashboard');
      window.location.reload();
    } else {
      setError(res.error || 'Đăng nhập thất bại');
    }
  }

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.username.trim()) { setError('Vui lòng nhập tên đăng nhập'); return; }
    if (!form.email.trim()) { setError('Vui lòng nhập email'); return; }
    if (!form.password) { setError('Vui lòng nhập mật khẩu'); return; }
    if (form.password !== form.confirmPassword) { setError('Mật khẩu không khớp'); return; }
    if (form.password.length < 6) { setError('Mật khẩu phải có ít nhất 6 ký tự'); return; }
    setLoading(true);
    const res = register(form.username.trim(), form.email.trim(), form.password);
    setLoading(false);
    if (res.success) {
      navigate('/dashboard');
      window.location.reload();
    } else {
      setError(res.error || 'Đăng ký thất bại');
    }
  }

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px' }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div className="rgb-text" style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 8 }}>ZeroxGaming</div>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem' }}>
            {tab === 'login' ? 'Đăng nhập vào tài khoản' : 'Tạo tài khoản mới'}
          </div>
        </div>

        <div className="card-cyber" style={{ padding: 32 }}>
          <div className="tabs-cyber" style={{ marginBottom: 24 }}>
            <button className={`tab-btn ${tab === 'login' ? 'active' : ''}`} onClick={() => { setTab('login'); setError(''); }}>
              Đăng nhập
            </button>
            <button className={`tab-btn ${tab === 'register' ? 'active' : ''}`} onClick={() => { setTab('register'); setError(''); }}>
              Đăng ký
            </button>
          </div>

          {error && (
            <div style={{ background: 'rgba(255,60,60,0.1)', border: '1px solid rgba(255,60,60,0.3)', color: '#ff8080', padding: '10px 14px', borderRadius: 6, marginBottom: 16, fontSize: '0.85rem' }}>
              ⚠️ {error}
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLogin}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', display: 'block', marginBottom: 6 }}>
                  Tên đăng nhập hoặc Email
                </label>
                <input
                  className="input-cyber"
                  type="text"
                  value={form.username}
                  onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                  placeholder="ZeroxGaming hoặc email@..."
                  autoComplete="username"
                  required
                />
              </div>
              <div style={{ marginBottom: 24 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', display: 'block', marginBottom: 6 }}>
                  Mật khẩu
                </label>
                <input
                  className="input-cyber"
                  type="password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
              </div>
              <button type="submit" className="btn-cyber" style={{ width: '100%', padding: '10px', fontSize: '0.9rem' }} disabled={loading}>
                {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </button>
              <div style={{ textAlign: 'center', marginTop: 16, color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem' }}>
                Admin: ZeroxGaming / 19032010
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', display: 'block', marginBottom: 6 }}>Tên đăng nhập</label>
                <input className="input-cyber" type="text" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} placeholder="Tên của bạn" required />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', display: 'block', marginBottom: 6 }}>Email</label>
                <input className="input-cyber" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="email@example.com" required />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', display: 'block', marginBottom: 6 }}>Mật khẩu</label>
                <input className="input-cyber" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Ít nhất 6 ký tự" required />
              </div>
              <div style={{ marginBottom: 24 }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', display: 'block', marginBottom: 6 }}>Xác nhận mật khẩu</label>
                <input className="input-cyber" type="password" value={form.confirmPassword} onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))} placeholder="Nhập lại mật khẩu" required />
              </div>
              <button type="submit" className="btn-cyber" style={{ width: '100%', padding: '10px', fontSize: '0.9rem' }} disabled={loading}>
                {loading ? 'Đang đăng ký...' : 'Đăng ký'}
              </button>
              <div style={{ marginTop: 12, color: 'rgba(0,255,136,0.7)', fontSize: '0.8rem', textAlign: 'center' }}>
                ✓ Sau khi đăng ký, bạn sẽ tự động vào bảng xếp hạng PvP hạng Đồng
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
