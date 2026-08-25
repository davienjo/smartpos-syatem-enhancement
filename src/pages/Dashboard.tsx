import { useStore, fmt, todayStr } from '../store';

export default function DashboardPage() {
  const orders = useStore(d => d.orders);
  const expenses = useStore(d => d.expenses);
  const purchases = useStore(d => d.purchases);
  const meatStock = useStore(d => d.meatStock);
  const today = todayStr(); const month = today.slice(0, 7);

  const monthPaid = orders.filter(o => o.status === 'paid' && (o.paidAt || o.createdAt).startsWith(month));
  const todayPaid = orders.filter(o => o.status === 'paid' && (o.paidAt || o.createdAt).startsWith(today));
  const monthExp = expenses.filter(e => e.date.startsWith(month)).reduce((s,e)=>s+e.amount,0);
  const monthPurch = purchases.filter(p => p.date.startsWith(month)).reduce((s,p)=>s+p.totalAmount,0);
  const openOrders = orders.filter(o => o.status === 'open');

  const tSales = todayPaid.reduce((s,o)=>s+o.total,0);
  const mSales = monthPaid.reduce((s,o)=>s+o.total,0);
  const mCash = monthPaid.reduce((s,o)=>s+(o.cashAmount||0),0);
  const mMpesa = monthPaid.reduce((s,o)=>s+(o.mpesaAmount||0),0);
  const butcheryM = monthPaid.filter(o=>o.saleCategory==='butchery').reduce((s,o)=>s+o.total,0);
  const readyM = monthPaid.filter(o=>o.saleCategory==='ready_made').reduce((s,o)=>s+o.total,0);
  const specialM = monthPaid.filter(o=>o.saleCategory==='special').reduce((s,o)=>s+o.total,0);
  const approxGP = mSales - monthPurch;
  const approxNP = approxGP - monthExp;
  const todayStock = meatStock.filter(s => s.date === today);
  const supplierDebt = purchases.reduce((s,p)=>s+p.balance,0);

  const itemCounts: Record<string,{name:string;qty:number;rev:number}> = {};
  monthPaid.forEach(o=>o.items.forEach(i=>{if(!itemCounts[i.name])itemCounts[i.name]={name:i.name,qty:0,rev:0};itemCounts[i.name].qty+=i.quantity;itemCounts[i.name].rev+=i.price*i.quantity;}));
  const top = Object.values(itemCounts).sort((a,b)=>b.qty-a.qty).slice(0,8);

  return (
    <div>
      <div className="page-header"><div><div className="page-title">📊 Dashboard</div><div className="page-subtitle">{new Date().toLocaleDateString('en-KE',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div></div></div>
      <div className="stat-grid" style={{gridTemplateColumns:'repeat(4,1fr)',marginBottom:16}}>
        <div className="stat-card"><div className="stat-label">Today Sales</div><div className="stat-value" style={{color:'var(--success)'}}>{fmt(tSales)}</div><div className="stat-sub">{todayPaid.length} orders</div></div>
        <div className="stat-card"><div className="stat-label">Month Sales</div><div className="stat-value" style={{color:'var(--primary)'}}>{fmt(mSales)}</div><div className="stat-sub">{monthPaid.length} orders</div></div>
        <div className="stat-card"><div className="stat-label">Open Tables</div><div className="stat-value" style={{color:openOrders.length>0?'var(--warning)':'var(--success)'}}>{new Set(openOrders.map(o=>o.tableId)).size}</div><div className="stat-sub">{openOrders.length} unpaid orders</div></div>
        <div className="stat-card"><div className="stat-label">Supplier Debt</div><div className="stat-value" style={{color:'var(--danger)'}}>{fmt(supplierDebt)}</div></div>
      </div>

      <div className="stat-grid" style={{gridTemplateColumns:'repeat(3,1fr)',marginBottom:16}}>
        <div className="stat-card"><div className="stat-label">🥩 Butchery Sales</div><div className="stat-value" style={{color:'var(--accent)',fontSize:20}}>{fmt(butcheryM)}</div><div className="stat-sub">{monthPaid.filter(o=>o.saleCategory==='butchery').length} sales</div></div>
        <div className="stat-card"><div className="stat-label">📋 Ready-Made Sales</div><div className="stat-value" style={{color:'var(--success)',fontSize:20}}>{fmt(readyM)}</div><div className="stat-sub">{monthPaid.filter(o=>o.saleCategory==='ready_made').length} sales</div></div>
        <div className="stat-card"><div className="stat-label">🔥 Special Sales</div><div className="stat-value" style={{color:'var(--primary)',fontSize:20}}>{fmt(specialM)}</div><div className="stat-sub">{monthPaid.filter(o=>o.saleCategory==='special').length} sales</div></div>
      </div>

      <div className="stat-grid" style={{gridTemplateColumns:'1fr 1fr',marginBottom:16}}>
        <div className="stat-card"><div className="stat-label">💵 Cash Sales (Month)</div><div className="stat-value" style={{color:'var(--success)'}}>{fmt(mCash)}</div></div>
        <div className="stat-card"><div className="stat-label">📱 M-Pesa Sales (Month)</div><div className="stat-value" style={{color:'var(--info)'}}>{fmt(mMpesa)}</div></div>
      </div>

      <div className="card" style={{marginBottom:16}}>
        <div className="card-header"><div className="card-title">📋 Approx. Monthly Profit — {month}</div></div>
        <div className="card-body">
          <div className="alert alert-info" style={{fontSize:11,marginBottom:12}}>ℹ️ Approximate — based on sales minus purchases and recorded expenses.</div>
          {[['Total Sales',mSales,'var(--success)','+'],['Less: Purchases',monthPurch,'var(--danger)','-'],['Approx. Gross Profit',approxGP,approxGP>=0?'var(--success)':'var(--danger)',''],['Less: Expenses',monthExp,'var(--danger)','-'],['APPROX. NET PROFIT',approxNP,approxNP>=0?'var(--success)':'var(--danger)','']].map(([l,v,c,p],i)=>(
            <div key={i} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:i<4?'1px solid var(--border)':'none',fontWeight:i===2||i===4?800:400,fontSize:i===4?16:13}}>
              <span>{l as string}</span><span style={{color:c as string}}>{p}{fmt(v as number)}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="card"><div className="card-header"><div className="card-title">🏆 Top Items — {month}</div></div><div className="card-body">
          {top.length===0?<div className="empty-state"><div className="empty-state-icon">🏆</div><div className="empty-state-title">No data</div></div>:top.map((t,i)=>(
            <div key={i} style={{display:'flex',alignItems:'center',gap:8,padding:'5px 0',borderBottom:'1px solid var(--border)',fontSize:13}}>
              <span style={{fontWeight:800,color:i<3?'var(--primary)':'var(--text-muted)',width:20}}>{i+1}</span>
              <span style={{flex:1}}>{t.name}</span><span className="badge badge-gray">{t.qty}x</span><span style={{fontWeight:700}}>{fmt(t.rev)}</span>
            </div>
          ))}
        </div></div>
        <div className="card"><div className="card-header"><div className="card-title">⚖️ Today Meat</div></div><div className="card-body">
          {todayStock.length===0?<div className="empty-state"><div className="empty-state-icon">⚖️</div><div className="empty-state-title">No stock data</div></div>
          :<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>{todayStock.map(s=>(
            <div key={s.id} style={{background:'var(--primary-bg)',padding:12,borderRadius:8,textAlign:'center'}}>
              <div style={{fontWeight:800,textTransform:'capitalize'}}>{s.meatType}</div>
              <div style={{fontSize:11,color:'var(--text-muted)'}}>Open: {s.openingKg}kg → Kitchen: {s.toKitchenKg}kg</div>
              <div style={{fontSize:16,fontWeight:800,color:'var(--primary)'}}>Sold: {s.butcherySoldKg}kg</div>
            </div>
          ))}</div>}
        </div></div>
      </div>
    </div>
  );
}
