import { useState } from 'react';
import { login } from '../store';

export default function LoginPage() {
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  function handleLogin() {
    if (login(name, pin)) {
      setError('');
    } else {
      setError('Invalid name or PIN');
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'linear-gradient(135deg, #0f0f14 0%, #1a1a24 50%, #0f0f14 100%)' }}>
      <div className="card" style={{ width: 380, overflow: 'visible' }}>
        <div className="card-body" style={{ padding: 32, textAlign: 'center' }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, margin: '0 auto 16px', boxShadow: '0 8px 24px var(--primary-glow)' }}>🐷</div>
          <h1 style={{ fontSize: 24, fontWeight: 900, letterSpacing: -1, marginBottom: 4 }}>Mister Hogs</h1>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 24, letterSpacing: 1, textTransform: 'uppercase' }}>Restaurant & Butchery POS</p>
          {error && <div className="alert alert-danger" style={{ marginBottom: 16 }}>{error}</div>}
          <div className="form-group">
            <label className="form-label">Name</label>
            <input className="form-control" value={name} onChange={e => setName(e.target.value)} placeholder="Enter your name" autoFocus onKeyDown={e => e.key === 'Enter' && handleLogin()} />
          </div>
          <div className="form-group">
            <label className="form-label">PIN</label>
            <input className="form-control" type="password" value={pin} onChange={e => setPin(e.target.value)} placeholder="Enter PIN" maxLength={4} onKeyDown={e => e.key === 'Enter' && handleLogin()} />
          </div>
          <button className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 8 }} onClick={handleLogin}>🔓 Login</button>
          <div style={{ marginTop: 20, fontSize: 11, color: 'var(--text-muted)' }}>
            <div>Default: <strong>Owner</strong> / PIN: <strong>1234</strong></div>
            <div>Cashier: <strong>Peter</strong> / PIN: <strong>3333</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}
