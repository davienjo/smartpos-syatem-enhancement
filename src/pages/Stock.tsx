import { useState } from 'react';
import { useStore, setState, todayStr, fmtTime, nextId, printReport, addAudit } from '../store';
import type { MeatType } from '../store';

const MEATS: { key: MeatType; label: string; icon: string }[] = [
  { key: 'beef', label: 'Beef', icon: '🐄' }, { key: 'goat', label: 'Goat', icon: '🐐' },
  { key: 'pork', label: 'Pork', icon: '🐷' }, { key: 'chicken', label: 'Chicken', icon: '🐔' },
];

export default function StockPage() {
  const stock = useStore(d => d.meatStock);
  const meatWaste = useStore(d => d.meatWaste);
  const settings = useStore(d => d.settings);
  const today = todayStr();
  const todayStock = stock.filter(s => s.date === today);
  const [showWaste, setShowWaste] = useState(false);
  const [wasteMeat, setWasteMeat] = useState<MeatType>('beef');
  const [wasteKg, setWasteKg] = useState('');
  const [wasteReason, setWasteReason] = useState('');

  function setField(mt: MeatType, field: string, val: string) {
    setState(d => {
      let s = d.meatStock.find(x => x.date === today && x.meatType === mt);
      if (!s) { s = { id: ++d.seq, date: today, meatType: mt, openingKg: 0, receivedKg: 0, toKitchenKg: 0, butcherySoldKg: 0, wasteKg: 0, adjustmentsKg: 0, closingKg: 0 }; d.meatStock.push(s); }
      (s as any)[field] = parseFloat(val) || 0;
    });
  }

  function recordWaste() {
    const kg = parseFloat(wasteKg);
    if (!kg || kg <= 0) return;
    setState(d => {
      const user = d.currentUser;
      d.meatWaste.push({ id: nextId(), date: today, meatType: wasteMeat, kg, reason: wasteReason, userId: user?.id || 0, userName: user?.name || 'System' });
      let s = d.meatStock.find(x => x.date === today && x.meatType === wasteMeat);
      if (!s) { s = { id: ++d.seq, date: today, meatType: wasteMeat, openingKg: 0, receivedKg: 0, toKitchenKg: 0, butcherySoldKg: 0, wasteKg: 0, adjustmentsKg: 0, closingKg: 0 }; d.meatStock.push(s); }
      s.wasteKg = Math.round((s.wasteKg + kg) * 1000) / 1000;
      addAudit('record_waste', 'meat_stock', s.id, `${kg}kg ${wasteMeat} waste: ${wasteReason}`);
    });
    setShowWaste(false); setWasteKg(''); setWasteReason('');
  }

  function printStockReport() {
    const html = `<h1>${settings.businessName}</h1><h2>Daily Meat Stock — ${today}</h2><table><tr><th>Item</th><th>Opening</th><th>Received</th><th>To Kitchen</th><th>Sold</th><th>Waste</th><th>Expected</th><th>Actual</th><th>Variance</th></tr>
    ${MEATS.map(m => { const s = todayStock.find(x => x.meatType === m.key); const op=s?.openingKg||0,rec=s?.receivedKg||0,tk=s?.toKitchenKg||0,bs=s?.butcherySoldKg||0,w=s?.wasteKg||0,cl=s?.closingKg||0; const expected=op+rec-tk-bs-w; const variance=cl>0?cl-expected:0; return `<tr><td><b>${m.label}</b></td><td>${op}kg</td><td>${rec}kg</td><td>${tk}kg</td><td>${bs}kg</td><td>${w}kg</td><td>${expected.toFixed(1)}kg</td><td>${cl}kg</td><td>${variance.toFixed(1)}kg</td></tr>`; }).join('')}</table>`;
    printReport(html, 'Meat Stock Report');
  }

  return (
    <div>
      <div className="page-header"><div><div className="page-title">⚖️ Daily Meat Stock</div><div className="page-subtitle">Opening + Received − Sold − Waste = Expected Closing</div></div>
        <div style={{display:'flex',gap:8}}><button className="btn btn-danger btn-sm" onClick={()=>setShowWaste(true)}>🗑️ Record Waste</button><button className="btn btn-outline btn-sm" onClick={printStockReport}>🖨️ Print</button></div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:14}}>
        {MEATS.map(m => {
          const s = todayStock.find(x => x.meatType === m.key);
          const op=s?.openingKg||0,rec=s?.receivedKg||0,tk=s?.toKitchenKg||0,bs=s?.butcherySoldKg||0,w=s?.wasteKg||0,cl=s?.closingKg||0;
          const expected = op + rec - tk - bs - w;
          const variance = cl > 0 ? Math.round((cl - expected) * 100) / 100 : 0;
          return (
            <div key={m.key} className="card">
              <div className="card-header"><div className="card-title">{m.icon} {m.label}</div></div>
              <div className="card-body">
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Morning (kg)</label><input className="form-control" type="number" step="0.1" value={op||''} onChange={e=>setField(m.key,'openingKg',e.target.value)}/></div>
                  <div className="form-group"><label className="form-label">Received (kg)</label><input className="form-control" type="number" step="0.1" value={rec||''} onChange={e=>setField(m.key,'receivedKg',e.target.value)}/></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">To Kitchen (kg)</label><input className="form-control" type="number" step="0.1" value={tk||''} onChange={e=>setField(m.key,'toKitchenKg',e.target.value)}/></div>
                  <div className="form-group"><label className="form-label">Adjustments (kg)</label><input className="form-control" type="number" step="0.1" value={(s?.adjustmentsKg||0)||''} onChange={e=>setField(m.key,'adjustmentsKg',e.target.value)}/></div>
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,margin:'10px 0'}}>
                  <div style={{background:'var(--primary-bg)',padding:10,borderRadius:8,textAlign:'center'}}><div style={{fontSize:10,color:'var(--text-muted)'}}>Butchery Sold</div><div style={{fontSize:16,fontWeight:800,color:'var(--primary)'}}>{bs} kg</div></div>
                  <div style={{background:'var(--warning-bg)',padding:10,borderRadius:8,textAlign:'center'}}><div style={{fontSize:10,color:'var(--text-muted)'}}>Waste</div><div style={{fontSize:16,fontWeight:800,color:'var(--warning)'}}>{w} kg</div></div>
                  <div style={{background:'var(--info-bg)',padding:10,borderRadius:8,textAlign:'center'}}><div style={{fontSize:10,color:'var(--text-muted)'}}>Expected</div><div style={{fontSize:16,fontWeight:800,color:'var(--info)'}}>{expected.toFixed(1)} kg</div></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Evening Close (kg)</label><input className="form-control" type="number" step="0.1" value={cl||''} onChange={e=>setField(m.key,'closingKg',e.target.value)}/></div>
                  <div className="form-group"><label className="form-label">Variance</label><div style={{padding:9,borderRadius:'var(--radius-sm)',background:Math.abs(variance)<1?'var(--success-bg)':'var(--danger-bg)',textAlign:'center',fontWeight:800,fontSize:16,color:Math.abs(variance)<1?'var(--success)':'var(--danger)'}}>{variance} kg</div></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {meatWaste.filter(w=>w.date===today).length>0&&(<div className="card" style={{marginTop:16}}><div className="card-header"><div className="card-title">🗑️ Today's Waste</div></div><table><thead><tr><th>Meat</th><th>Qty</th><th>Reason</th><th>By</th><th>Time</th></tr></thead><tbody>
        {meatWaste.filter(w=>w.date===today).map(w=>(<tr key={w.id}><td style={{fontWeight:600}}>{w.meatType}</td><td style={{color:'var(--danger)',fontWeight:700}}>{w.kg} kg</td><td>{w.reason}</td><td>{w.userName}</td><td style={{fontSize:12,color:'var(--text-muted)'}}>{fmtTime(w.date)}</td></tr>))}
      </tbody></table></div>)}
      {showWaste&&(<div className="modal-overlay" onClick={()=>setShowWaste(false)}><div className="modal" style={{maxWidth:380}} onClick={e=>e.stopPropagation()}><div className="modal-header"><span className="modal-title">🗑️ Record Waste</span><button className="modal-close" onClick={()=>setShowWaste(false)}>✕</button></div><div className="modal-body">
        <div className="form-group"><label className="form-label">Meat Type</label><select className="form-control" value={wasteMeat} onChange={e=>setWasteMeat(e.target.value as MeatType)}>{MEATS.map(m=><option key={m.key} value={m.key}>{m.label}</option>)}</select></div>
        <div className="form-group"><label className="form-label">Quantity (kg)</label><input className="form-control" type="number" step="0.1" value={wasteKg} onChange={e=>setWasteKg(e.target.value)} autoFocus/></div>
        <div className="form-group"><label className="form-label">Reason</label><input className="form-control" value={wasteReason} onChange={e=>setWasteReason(e.target.value)} placeholder="e.g. Spoilage, Trimming"/></div>
      </div><div className="modal-footer"><button className="btn btn-outline" onClick={()=>setShowWaste(false)}>Cancel</button><button className="btn btn-danger" onClick={recordWaste}>🗑️ Record</button></div></div></div>)}
    </div>
  );
}
