import { useState } from 'react';
import { useStore, setState, fmt, fmtDate, nextId } from '../store';

export default function SuppliersPage() {
  const suppliers = useStore(d => d.suppliers);
  const purchases = useStore(d => d.purchases);
  const [showS, setShowS] = useState(false); const [showP, setShowP] = useState(false);
  const [sName, setSName] = useState(''); const [sPhone, setSPhone] = useState(''); const [sCat, setSCat] = useState('Meat');
  const [pSup, setPSup] = useState(''); const [pDesc, setPDesc] = useState(''); const [pTotal, setPTotal] = useState(''); const [pPaid, setPPaid] = useState(''); const [pNotes, setPNotes] = useState('');
  const totalOwed = purchases.reduce((s, p) => s + p.balance, 0);

  function saveS() { if (!sName.trim()) return; setState(d => { d.suppliers.push({ id: nextId(), name: sName.trim(), phone: sPhone.trim(), category: sCat }); }); setShowS(false); setSName(''); }
  function saveP() { if (!pSup || !pTotal) return; const t = parseFloat(pTotal) || 0, p = parseFloat(pPaid) || 0; setState(d => { d.purchases.push({ id: nextId(), supplierId: parseInt(pSup), date: new Date().toISOString().slice(0, 10), description: pDesc, totalAmount: t, amountPaid: p, balance: t - p, notes: pNotes }); }); setShowP(false); setPDesc(''); setPTotal(''); setPPaid(''); setPNotes(''); }
  function pay(id: number) { const a = prompt('Amount:'); if (!a) return; setState(d => { const p = d.purchases.find(x => x.id === id); if (p) { p.amountPaid += parseFloat(a); p.balance = Math.max(0, p.totalAmount - p.amountPaid); } }); }

  return (
    <div>
      <div className="page-header"><div><div className="page-title">🏭 Suppliers</div><div className="page-subtitle">Owed: <strong style={{ color: 'var(--danger)' }}>{fmt(totalOwed)}</strong></div></div>
        <div style={{ display: 'flex', gap: 8 }}><button className="btn btn-outline" onClick={() => setShowS(true)}>➕ Supplier</button><button className="btn btn-primary" onClick={() => { setShowP(true); setPSup(suppliers[0]?.id.toString() || ''); }}>📦 Purchase</button></div></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12, marginBottom: 20 }}>
        {suppliers.map(s => { const owed = purchases.filter(p => p.supplierId === s.id).reduce((sum, p) => sum + p.balance, 0); return (
          <div key={s.id} className="card"><div className="card-body"><div style={{ fontWeight: 700, fontSize: 15 }}>{s.name}</div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.phone} • {s.category}</div><div style={{ fontWeight: 700, color: owed > 0 ? 'var(--danger)' : 'var(--success)', marginTop: 6 }}>{owed > 0 ? `Owes ${fmt(owed)}` : '✅ Clear'}</div></div></div>); })}
      </div>
      <div className="card"><div className="card-header"><div className="card-title">📦 Purchases</div></div><table><thead><tr><th>Date</th><th>Supplier</th><th>Description</th><th>Total</th><th>Paid</th><th>Balance</th><th></th></tr></thead><tbody>
        {purchases.map(p => { const s = suppliers.find(x => x.id === p.supplierId); return (
          <tr key={p.id}><td style={{ fontSize: 12 }}>{fmtDate(p.date)}</td><td style={{ fontWeight: 600 }}>{s?.name || '?'}</td><td style={{ fontSize: 12 }}>{p.description}</td><td style={{ fontWeight: 700 }}>{fmt(p.totalAmount)}</td><td style={{ color: 'var(--success)' }}>{fmt(p.amountPaid)}</td><td style={{ fontWeight: 700, color: p.balance > 0 ? 'var(--danger)' : 'var(--success)' }}>{p.balance > 0 ? fmt(p.balance) : '✅'}</td><td>{p.balance > 0 && <button className="btn btn-outline btn-sm" onClick={() => pay(p.id)}>💵</button>}</td></tr>); })}
      </tbody></table></div>
      {showS && (<div className="modal-overlay" onClick={() => setShowS(false)}><div className="modal" onClick={e => e.stopPropagation()}><div className="modal-header"><span className="modal-title">➕ Supplier</span><button className="modal-close" onClick={() => setShowS(false)}>✕</button></div><div className="modal-body"><div className="form-group"><label className="form-label">Name</label><input className="form-control" value={sName} onChange={e => setSName(e.target.value)} autoFocus /></div><div className="form-row"><div className="form-group"><label className="form-label">Phone</label><input className="form-control" value={sPhone} onChange={e => setSPhone(e.target.value)} /></div><div className="form-group"><label className="form-label">Category</label><select className="form-control" value={sCat} onChange={e => setSCat(e.target.value)}><option>Meat</option><option>Drinks</option><option>Gas</option><option>General</option></select></div></div></div><div className="modal-footer"><button className="btn btn-outline" onClick={() => setShowS(false)}>Cancel</button><button className="btn btn-primary" onClick={saveS}>💾</button></div></div></div>)}
      {showP && (<div className="modal-overlay" onClick={() => setShowP(false)}><div className="modal" onClick={e => e.stopPropagation()}><div className="modal-header"><span className="modal-title">📦 Purchase</span><button className="modal-close" onClick={() => setShowP(false)}>✕</button></div><div className="modal-body"><div className="form-group"><label className="form-label">Supplier</label><select className="form-control" value={pSup} onChange={e => setPSup(e.target.value)}>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div><div className="form-group"><label className="form-label">Items</label><input className="form-control" value={pDesc} onChange={e => setPDesc(e.target.value)} placeholder="e.g. Beef 50kg" /></div><div className="form-row"><div className="form-group"><label className="form-label">Total</label><input className="form-control" type="number" value={pTotal} onChange={e => setPTotal(e.target.value)} /></div><div className="form-group"><label className="form-label">Paid</label><input className="form-control" type="number" value={pPaid} onChange={e => setPPaid(e.target.value)} /></div></div><div className="form-group"><label className="form-label">Notes</label><input className="form-control" value={pNotes} onChange={e => setPNotes(e.target.value)} /></div></div><div className="modal-footer"><button className="btn btn-outline" onClick={() => setShowP(false)}>Cancel</button><button className="btn btn-primary" onClick={saveP}>💾</button></div></div></div>)}
    </div>
  );
}
