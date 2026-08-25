import { useStore, setState, todayStr, printReport } from '../store';

export default function DrinksPage() {
  const drinkStock = useStore(d => d.drinkStock);
  const settings = useStore(d => d.settings);
  const today = todayStr();
  const todayDrinks = drinkStock.filter(d => d.date === today);

  function setField(name: string, field: string, val: string) {
    setState(d => {
      let s = d.drinkStock.find(x => x.date === today && x.name === name);
      if (!s) { s = { id: ++d.seq, date: today, name, opening: 0, purchased: 0, sold: 0, damaged: 0, expired: 0, closing: 0 }; d.drinkStock.push(s); }
      (s as any)[field] = parseFloat(val) || 0;
    });
  }

  function printDrinksReport() {
    const html = `<h1>${settings.businessName}</h1><h2>Drinks Stock — ${today}</h2><table><tr><th>Drink</th><th>Opening</th><th>Purchased</th><th>Sold</th><th>Damaged</th><th>Expired</th><th>Expected</th><th>Actual</th><th>Variance</th></tr>
    ${todayDrinks.map(d => { const expected=d.opening+d.purchased-d.sold-d.damaged-d.expired; const variance=d.closing>0?d.closing-expected:0; return `<tr><td><b>${d.name}</b></td><td>${d.opening}</td><td>${d.purchased}</td><td>${d.sold}</td><td>${d.damaged}</td><td>${d.expired}</td><td>${expected}</td><td>${d.closing}</td><td>${variance}</td></tr>`; }).join('')}</table>`;
    printReport(html, 'Drinks Stock Report');
  }

  return (
    <div>
      <div className="page-header"><div><div className="page-title">🍶 Drinks Stock</div><div className="page-subtitle">Track opening, purchased, sold, damaged, and closing</div></div>
        <button className="btn btn-outline btn-sm" onClick={printDrinksReport}>🖨️ Print</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:14}}>
        {todayDrinks.map((d: any) => {
          const expected = d.opening + d.purchased - d.sold - d.damaged - d.expired;
          const variance = d.closing > 0 ? d.closing - expected : 0;
          return (
            <div key={d.id} className="card">
              <div className="card-header"><div className="card-title">🍶 {d.name}</div></div>
              <div className="card-body">
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Opening</label><input className="form-control" type="number" value={d.opening||''} onChange={e=>setField(d.name,'opening',e.target.value)}/></div>
                  <div className="form-group"><label className="form-label">Purchased</label><input className="form-control" type="number" value={d.purchased||''} onChange={e=>setField(d.name,'purchased',e.target.value)}/></div>
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,margin:'8px 0'}}>
                  <div style={{background:'var(--primary-bg)',padding:8,borderRadius:6,textAlign:'center'}}><div style={{fontSize:10,color:'var(--text-muted)'}}>Sold</div><div style={{fontSize:16,fontWeight:800,color:'var(--primary)'}}>{d.sold}</div></div>
                  <div style={{background:'var(--danger-bg)',padding:8,borderRadius:6,textAlign:'center'}}><div style={{fontSize:10,color:'var(--text-muted)'}}>Damaged</div><div style={{fontSize:16,fontWeight:800,color:'var(--danger)'}}>{d.damaged}</div></div>
                  <div style={{background:'var(--warning-bg)',padding:8,borderRadius:6,textAlign:'center'}}><div style={{fontSize:10,color:'var(--text-muted)'}}>Expired</div><div style={{fontSize:16,fontWeight:800,color:'var(--warning)'}}>{d.expired}</div></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Closing</label><input className="form-control" type="number" value={d.closing||''} onChange={e=>setField(d.name,'closing',e.target.value)}/></div>
                  <div className="form-group"><label className="form-label">Variance</label><div style={{padding:9,borderRadius:'var(--radius-sm)',background:variance===0?'var(--success-bg)':'var(--danger-bg)',textAlign:'center',fontWeight:800,fontSize:16,color:variance===0?'var(--success)':'var(--danger)'}}>{variance}</div></div>
                </div>
              </div>
            </div>
          );
        })}
        {todayDrinks.length===0&&<div className="card"><div className="card-body"><div className="empty-state"><div className="empty-state-icon">🍶</div><div className="empty-state-title">No drinks tracked today</div></div></div></div>}
      </div>
    </div>
  );
}
