import { useState } from 'react';
import { useStore, setState, fmt, fmtTime, nextId, nextOrderNumber, printReceipt, deductDrinkSold, addAudit } from '../store';
import type { OrderItem, SpecialInstruction } from '../store';
import { soundTap, soundAdd, soundRemove, soundPaid, soundKitchen } from '../sounds';

const COOK_STYLES = ['Tumbukiza', 'Chemsha', 'Nyama Choma', 'Grilled', 'Roast', 'Fried'];

export default function TablesPage() {
  const menu = useStore(d => d.menu);
  const orders = useStore(d => d.orders);
  const settings = useStore(d => d.settings);
  const customPrices = useStore(d => d.customPrices);
  const instructionPresets = useStore(d => d.instructionPresets);
  const tableCount = settings.tableCount;

  const [activeTable, setActiveTable] = useState<number | null>(null);
  const [cart, setCart] = useState<(OrderItem & { portionKg?: number })[]>([]);
  const [tab, setTab] = useState<'ready' | 'special'>('ready');
  const [category, setCategory] = useState('beef');
  const [payingTable, setPayingTable] = useState<number | null>(null);
  const [payMethod, setPayMethod] = useState<'cash' | 'mpesa' | 'split'>('cash');
  const [splitCash, setSplitCash] = useState('');
  const [splitMpesa, setSplitMpesa] = useState('');
  const [waiter, setWaiter] = useState('John');

  const [spMeat, setSpMeat] = useState('beef');
  const [spStyle, setSpStyle] = useState('Tumbukiza');
  const [spKg, setSpKg] = useState(0.5);
  const [spPrice, setSpPrice] = useState('');
  const [spSides, setSpSides] = useState<(OrderItem & { portionKg?: number })[]>([]);
  const [spInstructions, setSpInstructions] = useState<string[]>([]);
  const [spCustomNote, setSpCustomNote] = useState('');
  const [spSoupCups, setSpSoupCups] = useState('0');

  function openOrders(tid: number) { return orders.filter(o => o.tableId === tid && o.status === 'open'); }
  function tableTotal(tid: number) { return openOrders(tid).reduce((s, o) => s + o.total, 0); }
  const occupiedTables = Array.from({ length: tableCount }, (_, i) => i + 1).filter(tid => openOrders(tid).length > 0);

  const categories = [...new Set(menu.filter(m => m.active).map(m => m.category))];
  const menuItems = menu.filter(m => m.category === category && m.active);
  const cartTotal = cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const activeInstructions = instructionPresets.filter(p => p.active);
  const autoPrice = customPrices.find(cp => cp.meat === spMeat && cp.style === spStyle && cp.portionKg === spKg && cp.active)?.price || 0;

  function addItem(item: typeof menu[0]) {
    soundAdd();
    const existing = cart.find(c => c.menuItemId === item.id);
    if (existing) setCart(cart.map(c => c === existing ? { ...c, quantity: c.quantity + 1 } : c));
    else setCart([...cart, { menuItemId: item.id, name: item.name, category: item.category, quantity: 1, price: item.price, portionKg: item.portionKg }]);
  }

  function removeItem(idx: number) { soundRemove(); setCart(cart.filter((_, i) => i !== idx)); }

  function placeOrder() {
    if (!cart.length || !activeTable) return;
    soundKitchen();
    const tableId = activeTable;
    setState(d => {
      const id = nextId(); const orderNum = nextOrderNumber();
      d.orders.push({ id, orderNum, tableId, type: 'ready', items: cart.map(c => ({...c})), total: cartTotal, status: 'open', kitchenStatus: 'preparing', waiter, createdAt: new Date().toISOString(), saleCategory: 'ready_made' });
      addAudit('create_order', 'order', id, `Ready order #${orderNum} for T${tableId}`);
    });
    setCart([]);
  }

  function placeSpecialOrder() {
    if (!activeTable) return;
    const meatPrice = parseFloat(spPrice) || 0;
    const sidesTotal = spSides.reduce((s, i) => s + i.price * i.quantity, 0);
    const total = meatPrice + sidesTotal;
    if (total <= 0) return;
    soundKitchen();
    const items: OrderItem[] = [];
    if (meatPrice > 0) items.push({ menuItemId: 0, name: `${spKg}kg ${spMeat} — ${spStyle}`, category: spMeat, quantity: 1, price: meatPrice, portionKg: spKg });
    spSides.forEach(s => items.push({...s}));
    const notes = [...spInstructions, spCustomNote ? spCustomNote : '', parseInt(spSoupCups) > 0 ? `${spSoupCups} cup(s) soup` : ''].filter(Boolean).join(', ');
    const specialInstructions: SpecialInstruction = { meat: spMeat, style: spStyle, kg: spKg, sides: spSides.map(s => s.name), notes, price: meatPrice };
    const tableId = activeTable;
    setState(d => {
      const id = nextId(); const orderNum = nextOrderNumber();
      d.orders.push({ id, orderNum, tableId, type: 'special', items, specialInstructions, total, status: 'open', kitchenStatus: 'preparing', waiter, createdAt: new Date().toISOString(), saleCategory: 'special' });
      addAudit('create_order', 'order', id, `Special order #${orderNum} for T${tableId}`);
    });
    setSpPrice(''); setSpSides([]); setSpInstructions([]); setSpCustomNote(''); setSpSoupCups('0');
  }

  function payTable() {
    if (!payingTable) return;
    soundPaid();
    const total = tableTotal(payingTable);
    let cashAmt = total, mpesaAmt = 0;
    if (payMethod === 'mpesa') { cashAmt = 0; mpesaAmt = total; }
    else if (payMethod === 'split') { cashAmt = parseFloat(splitCash) || 0; mpesaAmt = parseFloat(splitMpesa) || 0; }
    const pt = payingTable;
    setState(d => {
      d.orders.filter(o => o.tableId === pt && o.status === 'open').forEach(o => {
        o.status = 'paid'; o.paidAt = new Date().toISOString();
        o.paymentMethod = payMethod; o.cashAmount = cashAmt; o.mpesaAmount = mpesaAmt;
        o.items.forEach(i => { if (i.category === 'drinks') deductDrinkSold(i.name, i.quantity); });
        addAudit('pay_order', 'order', o.id, `Paid T${pt} ${fmt(total)} via ${payMethod}`);
      });
    });
    const tOrders = openOrders(payingTable);
    printReceipt(`<div class="c b lg">${settings.businessName.toUpperCase()}</div><div class="c sm">${settings.address}</div><div class="c sm">Tel: ${settings.phone}</div><div class="hr"></div><div class="r"><span>${new Date().toLocaleDateString('en-KE')}</span><span>${new Date().toLocaleTimeString('en-KE',{hour:'2-digit',minute:'2-digit'})}</span></div><div class="hr"></div>${tOrders.flatMap(o=>o.items).map(i=>`<div class="r"><span>${i.quantity}x ${i.name}</span><span>${fmt(i.price*i.quantity)}</span></div>`).join('')}<div class="hr"></div><div class="r b lg"><span>TOTAL</span><span>${fmt(total)}</span></div><div class="r"><span>Payment</span><span>${payMethod.toUpperCase()}</span></div><div class="hr"></div><div class="c sm">${settings.receiptFooter}</div>`,'Receipt');
    setPayingTable(null); setSplitCash(''); setSplitMpesa('');
  }

  if (activeTable === null) {
    return (
      <div>
        <div className="page-header">
          <div><div className="page-title">🍽️ Tables</div><div className="page-subtitle">{occupiedTables.length} of {tableCount} occupied</div></div>
          <div style={{display:'flex',gap:8,alignItems:'center'}}><span style={{fontSize:12,color:'var(--text-muted)'}}>Waiter:</span><select className="form-control" style={{width:100}} value={waiter} onChange={e=>setWaiter(e.target.value)}><option>John</option><option>Mary</option><option>Owner</option></select></div>
        </div>
        <div className="table-grid">
          {Array.from({length:tableCount},(_,i)=>i+1).map(tid=>{const tO=openOrders(tid);const tT=tO.reduce((s,o)=>s+o.total,0);const isOcc=tO.length>0;return(
            <button key={tid} className={`table-btn ${isOcc?'occupied':''}`} onClick={()=>{soundTap();setActiveTable(tid);setCart([]);setTab('ready');}}>
              <div className="table-num">T{tid}</div><div className="table-status">{isOcc?`${tO.length} order(s)`:'Empty'}</div>
              {isOcc&&<div className="table-total">{fmt(tT)}</div>}{isOcc&&<div className="table-waiter">{tO[0].waiter}</div>}
            </button>);})}
        </div>
        {occupiedTables.length>0&&(<div className="card" style={{marginTop:20}}><div className="card-header"><div className="card-title">⏳ Open / Unpaid Tables</div></div><table><thead><tr><th>Table</th><th>Orders</th><th>Total</th><th>Since</th><th></th></tr></thead><tbody>
          {occupiedTables.map(tid=>{const tO=openOrders(tid);return(<tr key={tid}><td style={{fontWeight:800}}>T{tid}</td><td>{tO.length} order(s)</td><td style={{fontWeight:700,color:'var(--primary)'}}>{fmt(tableTotal(tid))}</td><td style={{fontSize:12,color:'var(--text-muted)'}}>{fmtTime(tO[0].createdAt)}</td><td><button className="btn btn-success btn-sm" onClick={()=>{soundTap();setPayingTable(tid);setPayMethod('cash');}}>💵 Pay</button></td></tr>);})}
        </tbody></table></div>)}
        {payingTable&&(<div className="modal-overlay" onClick={()=>setPayingTable(null)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-header"><span className="modal-title">💵 Pay — Table {payingTable}</span><button className="modal-close" onClick={()=>setPayingTable(null)}>✕</button></div><div className="modal-body">
          {openOrders(payingTable).flatMap(o=>o.items).map((i,idx)=>(<div key={idx} style={{display:'flex',justifyContent:'space-between',padding:'6px 0',fontSize:13}}><span>{i.quantity}x {i.name}</span><span style={{fontWeight:700}}>{fmt(i.price*i.quantity)}</span></div>))}
          <div className="divider"/><div style={{display:'flex',justifyContent:'space-between',fontWeight:900,fontSize:18}}><span>TOTAL</span><span style={{color:'var(--primary)'}}>{fmt(tableTotal(payingTable))}</span></div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,marginTop:16}}>{(['cash','mpesa','split'] as const).map(m=>(<button key={m} className={`btn ${payMethod===m?'btn-primary':'btn-outline'}`} onClick={()=>setPayMethod(m)}>{m==='cash'?'💵':m==='mpesa'?'📱':'🔀'} {m.charAt(0).toUpperCase()+m.slice(1)}</button>))}</div>
          {payMethod==='split'&&(<div className="form-row" style={{marginTop:12}}><div className="form-group"><label className="form-label">Cash</label><input className="form-control" type="number" value={splitCash} onChange={e=>setSplitCash(e.target.value)} placeholder="0"/></div><div className="form-group"><label className="form-label">M-Pesa</label><input className="form-control" type="number" value={splitMpesa} onChange={e=>setSplitMpesa(e.target.value)} placeholder="0"/></div></div>)}
        </div><div className="modal-footer"><button className="btn btn-outline" onClick={()=>setPayingTable(null)}>Cancel</button><button className="btn btn-success" onClick={payTable}>✅ Confirm Payment</button></div></div></div>)}
      </div>
    );
  }

  const tOrders = openOrders(activeTable);
  const tTotal = tableTotal(activeTable);
  const sidesMenu = menu.filter(m => (m.category === 'sides' || m.category === 'drinks') && m.active);
  const spTotal = (parseFloat(spPrice) || 0) + spSides.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">🍽️ Table {activeTable}</div><div className="page-subtitle">{tOrders.length>0?`${tOrders.length} open order(s) — ${fmt(tTotal)}`:'No orders'}</div></div>
        <div style={{display:'flex',gap:8}}>{tOrders.length>0&&<button className="btn btn-success" onClick={()=>{soundTap();setPayingTable(activeTable);setPayMethod('cash');}}>💵 Pay</button>}<button className="btn btn-outline" onClick={()=>setActiveTable(null)}>← Back</button></div>
      </div>
      {tOrders.length>0&&(<div className="card" style={{marginBottom:16}}><div className="card-header"><div className="card-title">📋 Current Orders — Table {activeTable}</div></div><div className="card-body">
        {tOrders.map(o=>(<div key={o.id} style={{padding:'8px 0',borderBottom:'1px solid var(--border)'}}><div style={{display:'flex',justifyContent:'space-between',fontWeight:700}}><span>Order #{o.orderNum} <span className={`badge ${o.type==='special'?'badge-orange':'badge-blue'}`}>{o.type}</span></span><span style={{color:'var(--primary)'}}>{fmt(o.total)}</span></div>{o.items.map((i,idx)=>(<div key={idx} style={{fontSize:12,color:'var(--text-secondary)',padding:'2px 0'}}>{i.quantity}x {i.name} — {fmt(i.price*i.quantity)}</div>))}{o.specialInstructions&&<div style={{fontSize:11,fontStyle:'italic',color:'var(--warning)',marginTop:4}}>🔥 {o.specialInstructions.notes}</div>}</div>))}
      </div></div>)}
      <div className="tabs" style={{marginBottom:12}}><button className={`tab-btn ${tab==='ready'?'active':''}`} onClick={()=>setTab('ready')}>📋 Ready-Made</button><button className={`tab-btn ${tab==='special'?'active':''}`} onClick={()=>setTab('special')}>🔥 Special / Custom</button></div>

      {tab==='ready'&&(<div style={{display:'grid',gridTemplateColumns:'1fr 320px',gap:16}}><div>
        <div className="menu-tabs">{categories.map(c=>(<button key={c} className={`menu-tab ${category===c?'active':''}`} onClick={()=>setCategory(c)}>{c.charAt(0).toUpperCase()+c.slice(1)}</button>))}</div>
        <div className="portion-grid">{menuItems.map(item=>(<button key={item.id} className="portion-btn" onClick={()=>addItem(item)}><div className="portion-name">{item.name}</div><div className="portion-price">{fmt(item.price)}</div></button>))}</div>
      </div><div className="card" style={{alignSelf:'start'}}><div className="card-header"><div className="card-title">🛒 Order — T{activeTable}</div>{cart.length>0&&<button className="btn btn-ghost btn-sm" onClick={()=>setCart([])}>Clear</button>}</div><div className="card-body">
        {cart.length===0?<div className="empty-state" style={{padding:'24px 8px'}}><div className="empty-state-icon">🍽️</div><div className="empty-state-title">Tap items to add</div></div>:<>{cart.map((c,i)=>(<div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'6px 0',borderBottom:'1px solid var(--border)',fontSize:13}}><span>{c.quantity}x {c.name}</span><div style={{display:'flex',gap:6,alignItems:'center'}}><span style={{fontWeight:700,color:'var(--primary)'}}>{fmt(c.price*c.quantity)}</span><button className="btn btn-ghost btn-sm" onClick={()=>removeItem(i)} style={{color:'var(--danger)',padding:'1px 4px'}}>✕</button></div></div>))}<div style={{fontWeight:900,fontSize:22,textAlign:'right',marginTop:10,color:'var(--primary)'}}>{fmt(cartTotal)}</div><div className="divider"/><button className="btn btn-primary" style={{width:'100%'}} onClick={placeOrder}>🔥 Send to Kitchen</button></>}
      </div></div></div>)}

      {tab==='special'&&(<div style={{display:'grid',gridTemplateColumns:'1fr 320px',gap:16}}><div>
        <div className="card" style={{marginBottom:12}}><div className="card-header"><div className="card-title">🥩 Meat & Cooking</div></div><div className="card-body">
          <div className="form-row"><div className="form-group"><label className="form-label">Meat Type</label><div style={{display:'flex',gap:4,flexWrap:'wrap'}}>{['beef','goat','pork','chicken'].map(m=>(<button key={m} className={`choice-btn ${spMeat===m?'active':''}`} onClick={()=>setSpMeat(m)}>{m.charAt(0).toUpperCase()+m.slice(1)}</button>))}</div></div><div className="form-group"><label className="form-label">Cooking Style</label><div style={{display:'flex',gap:4,flexWrap:'wrap'}}>{COOK_STYLES.map(s=>(<button key={s} className={`choice-btn ${spStyle===s?'active':''}`} onClick={()=>setSpStyle(s)}>{s}</button>))}</div></div></div>
          <div className="form-row"><div className="form-group"><label className="form-label">Quantity (kg)</label><div style={{display:'flex',gap:4}}>{['0.25','0.5','0.75','1','1.5'].map(k=>(<button key={k} className={`choice-btn ${spKg===parseFloat(k)?'active':''}`} onClick={()=>setSpKg(parseFloat(k))}>{k}</button>))}</div></div><div className="form-group"><label className="form-label">Meat Price (KSh)</label><input className="form-control" type="number" value={spPrice} onChange={e=>setSpPrice(e.target.value)} placeholder={autoPrice>0?autoPrice.toString():'0'}/>{autoPrice>0&&<div style={{fontSize:11,color:'var(--text-muted)',marginTop:4}}>💡 Suggested: {fmt(autoPrice)} <button className="btn btn-ghost btn-sm" onClick={()=>setSpPrice(autoPrice.toString())} style={{padding:'1px 6px'}}>Apply</button></div>}</div></div>
        </div></div>
        <div className="card" style={{marginBottom:12}}><div className="card-header"><div className="card-title">🍽️ Sides & Drinks</div></div><div className="card-body"><div className="portion-grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>{sidesMenu.map(item=>{const inS=spSides.find(s=>s.menuItemId===item.id);return(<button key={item.id} className={`portion-btn ${inS?'active':''}`} style={inS?{borderColor:'var(--primary)',background:'var(--primary-bg)'}:{}} onClick={()=>{soundAdd();if(inS)setSpSides(spSides.map(s=>s.menuItemId===item.id?{...s,quantity:s.quantity+1}:s));else setSpSides([...spSides,{menuItemId:item.id,name:item.name,category:item.category,quantity:1,price:item.price,portionKg:item.portionKg}]);}}><div className="portion-name">{item.name}</div><div className="portion-price">{fmt(item.price)}{inS?` (${inS.quantity}x)`:''}</div></button>);})}</div></div></div>
        <div className="card"><div className="card-header"><div className="card-title">📝 Kitchen Instructions</div></div><div className="card-body"><div style={{display:'flex',gap:4,flexWrap:'wrap',marginBottom:12}}>{activeInstructions.map(p=>(<button key={p.id} className={`choice-btn ${spInstructions.includes(p.text)?'active':''}`} onClick={()=>{setSpInstructions(spInstructions.includes(p.text)?spInstructions.filter(i=>i!==p.text):[...spInstructions,p.text]);}}>{p.text}</button>))}</div><div className="form-row"><div className="form-group"><label className="form-label">Cups of Soup</label><input className="form-control" type="number" value={spSoupCups} onChange={e=>setSpSoupCups(e.target.value)}/></div><div className="form-group"><label className="form-label">Other Notes</label><input className="form-control" value={spCustomNote} onChange={e=>setSpCustomNote(e.target.value)} placeholder="e.g. extra cabbage..."/></div></div></div></div>
      </div>
      <div className="card" style={{alignSelf:'start'}}><div className="card-header"><div className="card-title">🔥 Special — T{activeTable}</div></div><div className="card-body">
        {parseFloat(spPrice)>0&&<div style={{display:'flex',justifyContent:'space-between',padding:'6px 0',borderBottom:'1px solid var(--border)',fontSize:13}}><span style={{fontWeight:700}}>{spKg} kg {spMeat.charAt(0).toUpperCase()+spMeat.slice(1)} — {spStyle}</span><span style={{fontWeight:700,color:'var(--primary)'}}>{fmt(parseFloat(spPrice))}</span></div>}
        {spSides.map((s,i)=>(<div key={i} style={{display:'flex',justifyContent:'space-between',padding:'6px 0',borderBottom:'1px solid var(--border)',fontSize:13}}><span>{s.quantity}x {s.name}</span><div style={{display:'flex',gap:6,alignItems:'center'}}><span style={{fontWeight:700,color:'var(--primary)'}}>{fmt(s.price*s.quantity)}</span><button className="btn btn-ghost btn-sm" onClick={()=>setSpSides(spSides.filter((_,j)=>j!==i))} style={{color:'var(--danger)',padding:'1px 4px'}}>✕</button></div></div>))}
        {spInstructions.length>0&&<div style={{fontSize:11,fontStyle:'italic',color:'var(--warning)',padding:'8px 0',borderBottom:'1px solid var(--border)'}}>📝 {spInstructions.join(' • ')}{spCustomNote?' • '+spCustomNote:''}{parseInt(spSoupCups)>0?` • ${spSoupCups} cup(s) soup`:''}</div>}
        <div style={{fontWeight:900,fontSize:22,textAlign:'right',marginTop:10,color:'var(--primary)'}}>{fmt(spTotal)}</div><div className="divider"/><button className="btn btn-primary" style={{width:'100%'}} onClick={placeSpecialOrder}>🔥 Send Special to Kitchen</button>
      </div></div></div>)}

      {payingTable&&(<div className="modal-overlay" onClick={()=>setPayingTable(null)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-header"><span className="modal-title">💵 Pay — Table {payingTable}</span><button className="modal-close" onClick={()=>setPayingTable(null)}>✕</button></div><div className="modal-body">
        {openOrders(payingTable).flatMap(o=>o.items).map((i,idx)=>(<div key={idx} style={{display:'flex',justifyContent:'space-between',padding:'6px 0',fontSize:13}}><span>{i.quantity}x {i.name}</span><span style={{fontWeight:700}}>{fmt(i.price*i.quantity)}</span></div>))}
        <div className="divider"/><div style={{display:'flex',justifyContent:'space-between',fontWeight:900,fontSize:18}}><span>TOTAL</span><span style={{color:'var(--primary)'}}>{fmt(tableTotal(payingTable))}</span></div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,marginTop:16}}>{(['cash','mpesa','split'] as const).map(m=>(<button key={m} className={`btn ${payMethod===m?'btn-primary':'btn-outline'}`} onClick={()=>setPayMethod(m)}>{m==='cash'?'💵':m==='mpesa'?'📱':'🔀'} {m.charAt(0).toUpperCase()+m.slice(1)}</button>))}</div>
        {payMethod==='split'&&(<div className="form-row" style={{marginTop:12}}><div className="form-group"><label className="form-label">Cash</label><input className="form-control" type="number" value={splitCash} onChange={e=>setSplitCash(e.target.value)} placeholder="0"/></div><div className="form-group"><label className="form-label">M-Pesa</label><input className="form-control" type="number" value={splitMpesa} onChange={e=>setSplitMpesa(e.target.value)} placeholder="0"/></div></div>)}
      </div><div className="modal-footer"><button className="btn btn-outline" onClick={()=>setPayingTable(null)}>Cancel</button><button className="btn btn-success" onClick={payTable}>✅ Confirm Payment</button></div></div></div>)}
    </div>
  );
}
