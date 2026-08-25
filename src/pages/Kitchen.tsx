import { useState } from 'react';
import { useStore, setState, fmtTime, addAudit } from '../store';
import { soundTap, soundSuccess } from '../sounds';

export default function KitchenPage() {
  const orders = useStore(d => d.orders);
  const dayClosed = useStore(d => d.dayClosed);
  const [showHistory, setShowHistory] = useState(false);
  const [showEndDay, setShowEndDay] = useState(false);

  const activeOrders = orders.filter(o => o.type === 'special' && o.status !== 'archived' && o.status !== 'voided');
  const kitchenOrders = activeOrders.filter(o => !showHistory || o.status === 'paid');
  const unresolved = activeOrders.filter(o => o.status === 'open' || o.kitchenStatus === 'preparing' || o.kitchenStatus === 'ready');

  function markReady(orderId: number) {
    soundSuccess();
    setState(d => { const o = d.orders.find(x => x.id === orderId); if (o) { const prev = o.kitchenStatus; o.kitchenStatus = 'ready'; addAudit('kitchen_ready', 'order', orderId, `Order #${o.orderNum} marked ready`, undefined, prev, 'ready'); } });
  }

  function markServed(orderId: number) {
    soundTap();
    setState(d => { const o = d.orders.find(x => x.id === orderId); if (o) { const prev = o.kitchenStatus; o.kitchenStatus = 'served'; addAudit('kitchen_served', 'order', orderId, `Order #${o.orderNum} marked served`, undefined, prev, 'served'); } });
  }

  function endDay() {
    setState(d => {
      // Archive completed orders (paid + served)
      d.orders.filter(o => o.type === 'special' && (o.status === 'paid' && o.kitchenStatus === 'served')).forEach(o => {
        o.archivedAt = new Date().toISOString();
        o.status = 'archived';
      });
      d.dayClosed = true;
      d.lastDayClosedDate = new Date().toISOString().slice(0, 10);
      addAudit('end_of_day', 'system', 0, 'End of day process completed');
    });
    setShowEndDay(false);
  }

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">🔥 Kitchen</div><div className="page-subtitle">{activeOrders.filter(o=>o.status==='open').length} active • {activeOrders.filter(o=>o.status==='paid').length} paid</div></div>
        <div style={{display:'flex',gap:8}}>
          <button className={`btn btn-sm ${showHistory?'btn-primary':'btn-outline'}`} onClick={()=>setShowHistory(!showHistory)}>📜 History</button>
          {!dayClosed && <button className="btn btn-warning btn-sm" onClick={()=>setShowEndDay(true)}>🔒 End Day</button>}
          {dayClosed && <span className="badge badge-green">Day Closed</span>}
        </div>
      </div>

      {kitchenOrders.length === 0 ? (
        <div className="card"><div className="card-body"><div className="empty-state"><div className="empty-state-icon">🔥</div><div className="empty-state-title">No kitchen orders</div><div className="empty-state-text">Special/custom orders will appear here</div></div></div></div>
      ) : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:14}}>
          {kitchenOrders.map(o => {
            const statusColors: Record<string,string> = { preparing: 'var(--warning)', ready: 'var(--success)', served: 'var(--info)', cancelled: 'var(--danger)' };
            const statusLabels: Record<string,string> = { preparing: 'PREPARING', ready: 'READY', served: 'SERVED', cancelled: 'CANCELLED' };
            return (
              <div key={o.id} className="card" style={{borderLeft:`4px solid ${statusColors[o.kitchenStatus||'preparing']||'var(--border)'}`}}>
                <div className="card-header">
                  <div>
                    <span style={{fontWeight:800,fontSize:16}}>Order #{o.orderNum}</span>
                    {o.tableId > 0 && <span className="badge badge-red" style={{marginLeft:8}}>Table {o.tableId}</span>}
                  </div>
                  <div style={{display:'flex',alignItems:'center',gap:6}}>
                    <span style={{fontSize:11,color:'var(--text-muted)'}}>{fmtTime(o.createdAt)}</span>
                    <span className={`badge ${o.kitchenStatus==='ready'?'badge-green':o.kitchenStatus==='served'?'badge-blue':'badge-orange'}`}>{statusLabels[o.kitchenStatus||'preparing']}</span>
                    {o.status==='paid'?<span className="badge badge-green">PAID</span>:o.status==='open'?<span className="badge badge-red">UNPAID</span>:null}
                  </div>
                </div>
                <div className="card-body">
                  {o.items.map((i,idx)=>(<div key={idx} style={{fontWeight:600,fontSize:13,padding:'3px 0'}}>{i.quantity}x {i.name}</div>))}
                  {o.specialInstructions&&(<div style={{marginTop:10,padding:10,background:'var(--warning-bg)',borderRadius:'var(--radius-sm)',fontSize:12}}><div style={{fontWeight:700,marginBottom:4,color:'var(--warning)'}}>📝 Instructions:</div><div>{o.specialInstructions.kg} kg {o.specialInstructions.meat} — {o.specialInstructions.style}</div>{o.specialInstructions.notes&&<div style={{marginTop:4,fontStyle:'italic'}}>{o.specialInstructions.notes}</div>}</div>)}
                  <div className="divider"/>
                  <div style={{display:'flex',gap:8,marginTop:8}}>
                    {o.kitchenStatus==='preparing'&&<button className="btn btn-success" style={{flex:1}} onClick={()=>markReady(o.id)}>✅ Ready</button>}
                    {o.kitchenStatus==='ready'&&<button className="btn btn-primary" style={{flex:1}} onClick={()=>markServed(o.id)}>🍽️ Served</button>}
                    {o.kitchenStatus==='cancelled'&&<span style={{color:'var(--danger)',fontWeight:700}}>Cancelled</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showEndDay&&(<div className="modal-overlay" onClick={()=>setShowEndDay(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-header"><span className="modal-title">🔒 End of Day</span><button className="modal-close" onClick={()=>setShowEndDay(false)}>✕</button></div><div className="modal-body">
        {unresolved.length>0&&<div className="alert alert-warning" style={{marginBottom:12}}>⚠️ {unresolved.length} unresolved order(s) still active! Please resolve them before closing.</div>}
        <p style={{fontSize:13,color:'var(--text-secondary)'}}>This will archive completed orders (paid + served) and close the day. Orders that are still open or preparing will remain active.</p>
      </div><div className="modal-footer"><button className="btn btn-outline" onClick={()=>setShowEndDay(false)}>Cancel</button><button className="btn btn-primary" onClick={endDay}>🔒 Close Day</button></div></div></div>)}
    </div>
  );
}
