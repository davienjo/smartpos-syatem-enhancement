import { useState } from 'react';
import { useStore, setState, fmt, nextId, printReceipt, deductButcherySold } from '../store';
import { soundAdd, soundSuccess } from '../sounds';

export default function ButcheryPage() {
  const menu = useStore(d => d.menu);
  const settings = useStore(d => d.settings);
  const [meat, setMeat] = useState('beef');
  const [cart, setCart] = useState<{ name: string; price: number; qty: number; kg: number }[]>([]);
  const [payMethod, setPayMethod] = useState<'cash' | 'mpesa'>('cash');
  const [showByAmount, setShowByAmount] = useState(false);
  const [amountVal, setAmountVal] = useState('');
  const [showDone, setShowDone] = useState(false);
  const [lastTotal, setLastTotal] = useState(0);

  const meats = ['beef', 'goat', 'pork', 'chicken'];
  const items = menu.filter(m => m.category === meat && m.active && m.portionKg);
  const pricePerKg = items.find(m => m.portionKg === 1)?.price || 600;
  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);

  function add(item: typeof menu[0]) {
    soundAdd();
    const e = cart.find(c => c.name === item.name);
    if (e) setCart(cart.map(c => c === e ? { ...c, qty: c.qty + 1 } : c));
    else setCart([...cart, { name: item.name, price: item.price, qty: 1, kg: item.portionKg || 0.25 }]);
  }

  function addByAmt() {
    const a = parseFloat(amountVal);
    if (!a) return;
    const kg = Math.round((a / pricePerKg) * 1000) / 1000;
    setCart([...cart, { name: `${meat.charAt(0).toUpperCase() + meat.slice(1)} (${fmt(a)} worth)`, price: a, qty: 1, kg }]);
    setShowByAmount(false); setAmountVal(''); soundAdd();
  }

  function checkout(doPrint: boolean) {
    if (!cart.length) return;
    soundSuccess();
    const today = new Date().toISOString().slice(0, 10);
    setState(d => {
      if (d.lastOrderDate !== today) { d.dailyOrderCount = 0; d.lastOrderDate = today; }
      const id = nextId(); d.dailyOrderCount++;
      d.orders.push({
        id, orderNum: d.dailyOrderCount, tableId: 0, type: 'ready',
        items: cart.map(c => ({ menuItemId: 0, name: c.name, category: meat, quantity: c.qty, price: c.price, portionKg: c.kg })),
        total, status: 'paid', paymentMethod: payMethod,
        cashAmount: payMethod === 'cash' ? total : 0, mpesaAmount: payMethod === 'mpesa' ? total : 0,
        waiter: 'Counter', createdAt: new Date().toISOString(), paidAt: new Date().toISOString(),
        saleCategory: 'butchery',
      });
      cart.forEach(c => deductButcherySold(meat as any, c.kg * c.qty));
    });
    if (doPrint) {
      printReceipt(`<div class="c b lg">${settings.businessName.toUpperCase()}</div><div class="c sm">${settings.address}</div><div class="c sm">Tel: ${settings.phone}</div><div class="hr"></div><div class="c b">BUTCHERY</div><div class="r"><span>${new Date().toLocaleDateString('en-KE')}</span><span>${new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}</span></div><div class="hr"></div>${cart.map(c => `<div class="r"><span>${c.qty}x ${c.name}</span><span>${fmt(c.price * c.qty)}</span></div>`).join('')}<div class="hr"></div><div class="r b lg"><span>TOTAL</span><span>${fmt(total)}</span></div><div class="r"><span>Payment</span><span>${payMethod.toUpperCase()}</span></div><div class="hr"></div><div class="c sm">${settings.receiptFooter}</div>`, 'Butchery');
    }
    setLastTotal(total); setCart([]); setShowDone(true);
  }

  return (
    <div>
      <div className="page-header"><div><div className="page-title">🥩 Butchery</div><div className="page-subtitle">Raw meat counter — receipt optional</div></div></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16 }}>
        <div>
          <div className="menu-tabs">{meats.map(m => (<button key={m} className={`menu-tab ${meat === m ? 'active' : ''}`} onClick={() => setMeat(m)}>{m.charAt(0).toUpperCase() + m.slice(1)}</button>))}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>{meat.charAt(0).toUpperCase() + meat.slice(1)} @ {fmt(pricePerKg)}/kg</div>
          <div className="portion-grid">{items.map(i => (<button key={i.id} className="portion-btn" onClick={() => add(i)}><div className="portion-name">{i.portionKg === 0.25 ? '¼' : i.portionKg === 0.5 ? '½' : i.portionKg === 0.75 ? '¾' : i.portionKg} kg</div><div className="portion-price">{fmt(i.price)}</div></button>))}</div>
          <button className="btn btn-accent" style={{ width: '100%', marginTop: 12 }} onClick={() => { setShowByAmount(true); setAmountVal(''); }}>💵 Sell by Amount</button>
        </div>
        <div className="card" style={{ alignSelf: 'start' }}>
          <div className="card-header"><div className="card-title">🛒 Sale</div>{cart.length > 0 && <button className="btn btn-ghost btn-sm" onClick={() => setCart([])}>Clear</button>}</div>
          <div className="card-body">
            {cart.length === 0 ? <div className="empty-state" style={{ padding: '24px 8px' }}><div className="empty-state-icon">🥩</div><div className="empty-state-title">Tap portions</div></div> : <>
              {cart.map((c, i) => (<div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}><span>{c.qty}x {c.name}</span><div style={{ display: 'flex', gap: 6 }}><span style={{ fontWeight: 700, color: 'var(--primary)' }}>{fmt(c.price * c.qty)}</span><button className="btn btn-ghost btn-sm" onClick={() => setCart(cart.filter((_, j) => j !== i))} style={{ color: 'var(--danger)', padding: '1px 4px' }}>✕</button></div></div>))}
              <div style={{ fontWeight: 900, fontSize: 22, textAlign: 'right', marginTop: 10, color: 'var(--primary)' }}>{fmt(total)}</div>
              <div className="divider" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 10 }}>
                <button className={`btn ${payMethod === 'cash' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPayMethod('cash')}>💵 Cash</button>
                <button className={`btn ${payMethod === 'mpesa' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPayMethod('mpesa')}>📱 M-Pesa</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <button className="btn btn-success" onClick={() => checkout(false)}>✅ No Receipt</button>
                <button className="btn btn-primary" onClick={() => checkout(true)}>🖨️ + Receipt</button>
              </div>
            </>}
          </div>
        </div>
      </div>
      {showByAmount && (<div className="modal-overlay" onClick={() => setShowByAmount(false)}><div className="modal" style={{ maxWidth: 380 }} onClick={e => e.stopPropagation()}><div className="modal-header"><span className="modal-title">💵 Sell by Amount</span><button className="modal-close" onClick={() => setShowByAmount(false)}>✕</button></div><div className="modal-body"><div className="form-group"><label className="form-label">Amount (KSh)</label><input className="amount-input" type="number" value={amountVal} onChange={e => setAmountVal(e.target.value)} placeholder="0" autoFocus /></div>{parseFloat(amountVal) > 0 && <div style={{ background: 'var(--primary-bg)', padding: 14, borderRadius: 'var(--radius-sm)', textAlign: 'center' }}><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Customer gets</div><div style={{ fontSize: 24, fontWeight: 900, color: 'var(--primary)' }}>{(parseFloat(amountVal) / pricePerKg).toFixed(3)} kg</div></div>}</div><div className="modal-footer"><button className="btn btn-outline" onClick={() => setShowByAmount(false)}>Cancel</button><button className="btn btn-primary" onClick={addByAmt}>➕ Add</button></div></div></div>)}
      {showDone && <div className="modal-overlay" onClick={() => setShowDone(false)}><div className="modal" style={{ maxWidth: 320 }} onClick={e => e.stopPropagation()}><div className="modal-body" style={{ textAlign: 'center', padding: 32 }}><div style={{ fontSize: 48 }}>✅</div><div style={{ fontSize: 24, fontWeight: 900, color: 'var(--primary)', marginTop: 8 }}>{fmt(lastTotal)}</div><div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Sale complete!</div><button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setShowDone(false)}>OK</button></div></div></div>}
    </div>
  );
}
