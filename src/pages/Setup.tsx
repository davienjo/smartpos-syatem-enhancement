import { useState } from 'react';
import { setState } from '../store';

export default function SetupPage() {
  const [step, setStep] = useState(0);
  const [biz, setBiz] = useState({ name: '', address: '', phone: '', email: '', currency: 'KSh', tables: '20', footer: 'Thank you for dining with us! 🐷' });
  const [ownerPin, setOwnerPin] = useState('1234');

  function completeSetup() {
    setState(d => {
      d.settings.setupCompleted = true;
      d.settings.businessName = biz.name || 'My Restaurant';
      d.settings.address = biz.address;
      d.settings.phone = biz.phone;
      d.settings.email = biz.email;
      d.settings.currency = biz.currency;
      d.settings.tableCount = parseInt(biz.tables) || 20;
      d.settings.receiptFooter = biz.footer;
      d.users = [{ id: 1, name: 'Owner', role: 'owner', pin: ownerPin, active: true }];
      d.currentUser = { id: 1, name: 'Owner', role: 'owner' };
    });
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'linear-gradient(135deg, #0f0f14 0%, #1a1a24 50%, #0f0f14 100%)' }}>
      <div className="card" style={{ width: 520 }}>
        <div className="card-header" style={{ justifyContent: 'center' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {['Business', 'Menu', 'Users', 'Finish'].map((s, i) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 28, height: 28, borderRadius: 14, background: i <= step ? 'var(--primary)' : 'var(--bg-elevated)', color: i <= step ? '#fff' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800 }}>{i + 1}</div>
                <span style={{ fontSize: 11, fontWeight: 600, color: i <= step ? 'var(--text)' : 'var(--text-muted)' }}>{s}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card-body" style={{ padding: 24 }}>
          {step === 0 && (
            <>
              <h2 style={{ fontSize: 18, fontWeight: 900, marginBottom: 4 }}>🏪 Business Information</h2>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>Configure your business details</p>
              <div className="form-group"><label className="form-label">Business Name</label><input className="form-control" value={biz.name} onChange={e => setBiz({...biz, name: e.target.value})} placeholder="e.g. Mister Hogs" autoFocus /></div>
              <div className="form-row"><div className="form-group"><label className="form-label">Address</label><input className="form-control" value={biz.address} onChange={e => setBiz({...biz, address: e.target.value})} placeholder="Street, Town" /></div><div className="form-group"><label className="form-label">Phone</label><input className="form-control" value={biz.phone} onChange={e => setBiz({...biz, phone: e.target.value})} placeholder="07XX XXX XXX" /></div></div>
              <div className="form-row"><div className="form-group"><label className="form-label">Email</label><input className="form-control" value={biz.email} onChange={e => setBiz({...biz, email: e.target.value})} placeholder="info@business.co.ke" /></div><div className="form-group"><label className="form-label">Currency</label><input className="form-control" value={biz.currency} onChange={e => setBiz({...biz, currency: e.target.value})} /></div></div>
              <div className="form-row"><div className="form-group"><label className="form-label">Number of Tables</label><input className="form-control" type="number" value={biz.tables} onChange={e => setBiz({...biz, tables: e.target.value})} /></div><div className="form-group"><label className="form-label">Owner PIN</label><input className="form-control" value={ownerPin} onChange={e => setOwnerPin(e.target.value)} maxLength={4} /></div></div>
              <div className="form-group"><label className="form-label">Receipt Footer</label><input className="form-control" value={biz.footer} onChange={e => setBiz({...biz, footer: e.target.value})} /></div>
            </>
          )}
          {step === 1 && (
            <>
              <h2 style={{ fontSize: 18, fontWeight: 900, marginBottom: 4 }}>📋 Menu & Prices</h2>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>Default menu items are pre-loaded. Customize later in Settings.</p>
              <div className="alert alert-info">✅ Default menu items (meat portions, sides, drinks) are already configured. Modify prices and add items in Settings.</div>
            </>
          )}
          {step === 2 && (
            <>
              <h2 style={{ fontSize: 18, fontWeight: 900, marginBottom: 4 }}>👥 Users</h2>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>Default accounts are created. Add more in Settings.</p>
              <div className="alert alert-info">✅ Owner account created with PIN: <strong>{ownerPin}</strong>. Default staff (John, Mary, Peter, Grace) also created.</div>
            </>
          )}
          {step === 3 && (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
              <h2 style={{ fontSize: 20, fontWeight: 900, marginBottom: 8 }}>Setup Complete!</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Your system is ready to use.</p>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
            {step > 0 && step < 3 ? <button className="btn btn-outline" onClick={() => setStep(step - 1)}>← Back</button> : <div />}
            {step < 3 ? <button className="btn btn-primary" onClick={() => setStep(step + 1)}>Next →</button> : <button className="btn btn-primary btn-lg" onClick={completeSetup} style={{ width: '100%' }}>🚀 Start Using POS</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
