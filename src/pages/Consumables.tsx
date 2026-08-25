import { useState } from 'react';
import { useStore, setState, todayStr, nextId, printReport } from '../store';

export default function ConsumablesPage() {
  const consumables = useStore(d => d.consumables);
  const consumableStock = useStore(d => d.consumableStock);
  const settings = useStore(d => d.settings);
  const today = todayStr();
  const todayStock = consumableStock.filter(s => s.date === today);
  const [showAdd, setShowAdd] = useState(false);
  const [cName, setCName] = useState('');
  const [cCat, setCCat] = useState('Packaging');
  const [cUnit, setCUnit] = useState('pieces');

  function addConsumable() {
    if (!cName.trim()) return;
    setState(d => { d.consumables.push({ id: nextId(), name: cName.trim(), category: cCat, unit: cUnit, active: true }); });
    setShowAdd(false); setCName('');
  }

  function setStockField(consumableId: number, field: string, val: string) {
    setState(d => {
      let s = d.consumableStock.find(x => x.date === today && x.consumableId === consumableId);
      if (!s) { s = { id: nextId(), date: today, consumableId, opening: 0, purchased: 0, used: 0, waste: 0, closing: 0, variance: 0 }; d.consumableStock.push(s); }
      (s as any)[field] = parseFloat(val) || 0;
      s.variance = s.closing > 0 ? s.closing - (s.opening + s.purchased - s.used - s.waste) : 0;
    });
  }

  function printReport_() {
    const html = `<h1>${settings.businessName}</h1><h2>Consumables Stock — ${today}</h2><table><tr><th>Item</th><th>Opening</th><th>Purchased</th><th>Used</th><th>Waste</th><th>Expected</th><th>Actual</th><th>Variance</th></tr>
    ${todayStock.map(s => { const c = consumables.find(x => x.id === s.consumableId); const expected = s.opening+s.purchased-s.used-s.waste; return `<tr><td><b>${c?.name||'?'}</b></td><td>${s.opening}</td><td>${s.purchased}</td><td>${s.used}</td><td>${s.waste}</td><td>${expected}</td><td>${s.closing}</td><td>${s.variance}</td></tr>`; }).join('')}</table>`;
    printReport(html, 'Consumables Report');
  }

  const activeConsumables = consumables.filter(c => c.active);

  return (
    <div>
      <div className="page-header"><div><div className="page-title">📦 Consumables</div><div className="page-subtitle">Business supplies — packaging, cleaning, etc.</div></div>
        <div style={{display:'flex',gap:8}}><button className="btn btn-outline btn-sm" onClick={()=>setShowAdd(true)}>➕ Add</button><button className="btn btn-outline btn-sm" onClick={printReport_}>🖨️ Print</button></div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:14}}>
        {activeConsumables.map(c => {
          const s = todayStock.find(x => x.consumableId === c.id);
          const op=s?.opening||0, pur=s?.purchased||0, used=s?.used||0, w=s?.waste||0, cl=s?.closing||0;
          const expected = op + pur - used - w;
          const variance = cl > 0 ? cl - expected : 0;
          return (
            <div key={c.id} className="card">
              <div className="card-header"><div className="card-title">📦 {c.name}</div><span className="badge badge-gray">{c.unit}</span></div>
              <div className="card-body">
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Opening</label><input className="form-control" type="number" value={op||''} onChange={e=>setStockField(c.id,'opening',e.target.value)}/></div>
                  <div className="form-group"><label className="form-label">Purchased</label><input className="form-control" type="number" value={pur||''} onChange={e=>setStockField(c.id,'purchased',e.target.value)}/></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Used</label><input className="form-control" type="number" value={used||''} onChange={e=>setStockField(c.id,'used',e.target.value)}/></div>
                  <div className="form-group"><label className="form-label">Waste</label><input className="form-control" type="number" value={w||''} onChange={e=>setStockField(c.id,'waste',e.target.value)}/></div>
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,margin:'8px 0'}}>
                  <div style={{background:'var(--info-bg)',padding:8,borderRadius:6,textAlign:'center'}}><div style={{fontSize:10,color:'var(--text-muted)'}}>Expected</div><div style={{fontSize:14,fontWeight:800,color:'var(--info)'}}>{expected}</div></div>
                  <div style={{background:Math.abs(variance)<5?'var(--success-bg)':'var(--danger-bg)',padding:8,borderRadius:6,textAlign:'center'}}><div style={{fontSize:10,color:'var(--text-muted)'}}>Variance</div><div style={{fontSize:14,fontWeight:800,color:Math.abs(variance)<5?'var(--success)':'var(--danger)'}}>{variance}</div></div>
                </div>
                <div className="form-group" style={{marginBottom:0}}><label className="form-label">Closing</label><input className="form-control" type="number" value={cl||''} onChange={e=>setStockField(c.id,'closing',e.target.value)}/></div>
              </div>
            </div>
          );
        })}
      </div>
      {showAdd&&(<div className="modal-overlay" onClick={()=>setShowAdd(false)}><div className="modal" style={{maxWidth:380}} onClick={e=>e.stopPropagation()}><div className="modal-header"><span className="modal-title">➕ Consumable</span><button className="modal-close" onClick={()=>setShowAdd(false)}>✕</button></div><div className="modal-body">
        <div className="form-group"><label className="form-label">Name</label><input className="form-control" value={cName} onChange={e=>setCName(e.target.value)} autoFocus/></div>
        <div className="form-row"><div className="form-group"><label className="form-label">Category</label><select className="form-control" value={cCat} onChange={e=>setCCat(e.target.value)}><option>Packaging</option><option>Cleaning</option><option>Fuel</option><option>Other</option></select></div><div className="form-group"><label className="form-label">Unit</label><select className="form-control" value={cUnit} onChange={e=>setCUnit(e.target.value)}><option>pieces</option><option>packs</option><option>boxes</option><option>bags</option><option>items</option></select></div></div>
      </div><div className="modal-footer"><button className="btn btn-outline" onClick={()=>setShowAdd(false)}>Cancel</button><button className="btn btn-primary" onClick={addConsumable}>💾</button></div></div></div>)}
    </div>
  );
}
