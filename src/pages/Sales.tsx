import { useState } from 'react';
import { useStore, setState, fmt, fmtTime, todayStr, addAudit } from '../store';

export default function SalesPage() {
  const orders = useStore(d => d.orders);
  const [period, setPeriod] = useState('today');
  const [view, setView] = useState<'all'|'butchery'|'ready_made'|'special'>('all');
  const [voidingId, setVoidingId] = useState<number|null>(null);
  const [voidReason, setVoidReason] = useState('');
  const today = todayStr(); const month = today.slice(0, 7);
  const yesterday = new Date(Date.now()-864e5).toISOString().slice(0,10);
  const weekStart = (()=>{const d=new Date();d.setDate(d.getDate()-d.getDay()+1);return d.toISOString().slice(0,10);})();

  const byPeriod = orders.filter(o => {
    if (o.status !== 'paid' && o.status !== 'voided') return false;
    const d = (o.paidAt||o.createdAt).slice(0,10);
    if (period==='today') return d===today;
    if (period==='yesterday') return d===yesterday;
    if (period==='week') return d>=weekStart;
    if (period==='month') return d.startsWith(month);
    return true;
  });

  const filtered = byPeriod.filter(o => view === 'all' || o.saleCategory === view);
  const activeOrders = filtered.filter(o => o.status === 'paid');
  const voidedOrders = filtered.filter(o => o.status === 'voided');

  const totalSales = activeOrders.reduce((s,o)=>s+o.total,0);
  const cashSales = activeOrders.reduce((s,o)=>s+(o.cashAmount||0),0);
  const mpesaSales = activeOrders.reduce((s,o)=>s+(o.mpesaAmount||0),0);
  const openOrders = orders.filter(o=>o.status==='open');
  const butcheryTotal = activeOrders.filter(o=>o.saleCategory==='butchery').reduce((s,o)=>s+o.total,0);
  const readyTotal = activeOrders.filter(o=>o.saleCategory==='ready_made').reduce((s,o)=>s+o.total,0);
  const specialTotal = activeOrders.filter(o=>o.saleCategory==='special').reduce((s,o)=>s+o.total,0);

  function voidSale() {
    if (!voidingId || !voidReason.trim()) return;
    setState(d => {
      const o = d.orders.find(x => x.id === voidingId);
      if (o) {
        const prev = o.status;
        o.status = 'voided'; o.voidedAt = new Date().toISOString();
        o.voidedBy = d.currentUser?.name || 'Unknown'; o.voidReason = voidReason.trim();
        addAudit('void_sale', 'order', o.id, `Voided order #${o.orderNum} - ${fmt(o.total)}`, voidReason.trim(), prev, 'voided');
      }
    });
    setVoidingId(null); setVoidReason('');
  }

  return (
    <div>
      <div className="page-header"><div><div className="page-title">🧾 Sales</div><div className="page-subtitle">{activeOrders.length} transactions • {voidedOrders.length} voided</div></div></div>
      <div className="filter-bar">
        {[['today','Today'],['yesterday','Yesterday'],['week','This Week'],['month','This Month'],['all','All Time']].map(([k,l])=>(<button key={k} className={`filter-btn ${period===k?'active':''}`} onClick={()=>setPeriod(k)}>{l}</button>))}
      </div>
      <div className="filter-bar" style={{marginBottom:16}}>
        {[['all','All Sales'],['butchery','🥩 Butchery'],['ready_made','📋 Ready-Made'],['special','🔥 Specials']].map(([k,l])=>(<button key={k} className={`filter-btn ${view===k?'active':''}`} onClick={()=>setView(k as any)}>{l}</button>))}
      </div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)',marginBottom:16}}>
        <div className="stat-card"><div className="stat-label">Total Sales</div><div className="stat-value" style={{color:'var(--success)'}}>{fmt(totalSales)}</div><div className="stat-sub">{activeOrders.length} orders</div></div>
        <div className="stat-card"><div className="stat-label">Cash</div><div className="stat-value">{fmt(cashSales)}</div></div>
        <div className="stat-card"><div className="stat-label">M-Pesa</div><div className="stat-value" style={{color:'var(--info)'}}>{fmt(mpesaSales)}</div></div>
        <div className="stat-card"><div className="stat-label">Open Orders</div><div className="stat-value" style={{color:openOrders.length>0?'var(--warning)':'var(--success)'}}>{openOrders.length}</div></div>
      </div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(3,1fr)',marginBottom:16}}>
        <div className="stat-card"><div className="stat-label">🥩 Butchery</div><div className="stat-value" style={{color:'var(--accent)'}}>{fmt(butcheryTotal)}</div><div className="stat-sub">{activeOrders.filter(o=>o.saleCategory==='butchery').length} sales</div></div>
        <div className="stat-card"><div className="stat-label">📋 Ready-Made</div><div className="stat-value" style={{color:'var(--success)'}}>{fmt(readyTotal)}</div><div className="stat-sub">{activeOrders.filter(o=>o.saleCategory==='ready_made').length} sales</div></div>
        <div className="stat-card"><div className="stat-label">🔥 Specials</div><div className="stat-value" style={{color:'var(--primary)'}}>{fmt(specialTotal)}</div><div className="stat-sub">{activeOrders.filter(o=>o.saleCategory==='special').length} sales</div></div>
      </div>
      <div className="card"><table><thead><tr><th>Order#</th><th>Table</th><th>Category</th><th>Type</th><th>Items</th><th>Total</th><th>Pay</th><th>Time</th><th></th></tr></thead><tbody>
        {filtered.slice(0,80).map(o=>(<tr key={o.id} style={{opacity:o.status==='voided'?0.4:1}}>
          <td style={{fontWeight:700}}>#{o.orderNum}</td>
          <td>{o.tableId>0?`T${o.tableId}`:'Counter'}</td>
          <td><span className={`badge ${o.saleCategory==='butchery'?'badge-gold':o.saleCategory==='special'?'badge-orange':'badge-blue'}`}>{o.saleCategory==='ready_made'?'Ready':o.saleCategory==='butchery'?'Butchery':'Special'}</span></td>
          <td><span className={`badge ${o.type==='special'?'badge-orange':'badge-blue'}`}>{o.type}</span></td>
          <td style={{fontSize:12}}>{o.items.map(i=>`${i.quantity}x ${i.name}`).join(', ').slice(0,35)}</td>
          <td style={{fontWeight:800,color:'var(--primary)'}}>{fmt(o.total)}</td>
          <td>{o.status==='voided'?<span className="badge badge-red">VOIDED</span>:<span className={`badge ${o.paymentMethod==='mpesa'?'badge-blue':'badge-green'}`}>{o.paymentMethod}</span>}</td>
          <td style={{fontSize:12,color:'var(--text-muted)'}}>{fmtTime(o.paidAt||o.createdAt)}</td>
          <td>{o.status==='paid'&&<button className="btn btn-ghost btn-sm" onClick={()=>setVoidingId(o.id)} style={{color:'var(--danger)'}}>Void</button>}</td>
        </tr>))}
      </tbody></table></div>

      {voidingId&&(<div className="modal-overlay" onClick={()=>setVoidingId(null)}><div className="modal" style={{maxWidth:400}} onClick={e=>e.stopPropagation()}><div className="modal-header"><span className="modal-title">⚠️ Void Sale</span><button className="modal-close" onClick={()=>setVoidingId(null)}>✕</button></div><div className="modal-body">
        <div className="alert alert-danger" style={{marginBottom:12}}>Voiding a sale cannot be undone. The sale will be marked as VOIDED and stock will not be automatically adjusted.</div>
        <div className="form-group"><label className="form-label">Reason for Voiding (required)</label><input className="form-control" value={voidReason} onChange={e=>setVoidReason(e.target.value)} placeholder="e.g. Wrong item entered" autoFocus/></div>
      </div><div className="modal-footer"><button className="btn btn-outline" onClick={()=>setVoidingId(null)}>Cancel</button><button className="btn btn-danger" onClick={voidSale} disabled={!voidReason.trim()}>⚠️ Confirm Void</button></div></div></div>)}
    </div>
  );
}
