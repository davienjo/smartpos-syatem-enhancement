import { useState } from 'react';
import { useStore, setState, getState, fmt, todayStr, nextId, printReport } from '../store';

export default function CashCountPage() {
  const orders = useStore(d => d.orders);
  const expenses = useStore(d => d.expenses);
  const cashRecords = useStore(d => d.cashRecords);
  const supplierPayments = useStore(d => d.supplierPayments);
  const bankDeposits = useStore(d => d.bankDeposits);
  const settings = useStore(d => d.settings);
  const today = todayStr();

  const paid = orders.filter(o => o.status === 'paid' && (o.paidAt || o.createdAt).startsWith(today));
  const voidedToday = orders.filter(o => o.status === 'voided' && o.voidedAt && o.voidedAt.startsWith(today));
  const cashS = paid.reduce((s, o) => s + (o.cashAmount || 0), 0);
  const mpesaS = paid.reduce((s, o) => s + (o.mpesaAmount || 0), 0);
  const expT = expenses.filter(e => e.date === today).reduce((s, e) => s + e.amount, 0);
  const supPayToday = supplierPayments.filter(p => p.date === today && p.method === 'cash').reduce((s, p) => s + p.amount, 0);
  const bankDepToday = bankDeposits.filter(b => b.date === today).reduce((s, b) => s + b.amount, 0);
  const voidedTotal = voidedToday.reduce((s, o) => s + o.total, 0);

  const [openingFloat, setOpeningFloat] = useState('0');
  const [actualCash, setActualCash] = useState('');
  const [actualMpesa, setActualMpesa] = useState('');

  const expectedCash = cashS - expT - supPayToday - bankDepToday + voidedTotal;
  const variance = (parseFloat(actualCash) || 0) - expectedCash;

  function saveRecord() {
    const user = getState().currentUser;
    setState(d => {
      d.cashRecords.push({
        id: nextId(), date: today, openingFloat: parseFloat(openingFloat) || 0,
        cashSales: cashS, mpesaSales: mpesaS, expensesPaid: expT,
        supplierPayments: supPayToday, bankDeposits: bankDepToday,
        refunds: 0, voidedTotal, expected: expectedCash,
        actual: parseFloat(actualCash) || 0, variance,
        checkedBy: user?.name || 'Unknown',
      });
    });
    alert('Cash count saved!');
  }

  function printReconciliation() {
    const html = `<h1>${settings.businessName}</h1><h2>Cash Reconciliation — ${today}</h2>
    <div class="hr"></div>
    <div class="r"><span>Opening Float:</span><span>${fmt(parseFloat(openingFloat)||0)}</span></div>
    <div class="r"><span>Cash Sales:</span><span>${fmt(cashS)}</span></div>
    <div class="r"><span>M-Pesa Sales:</span><span>${fmt(mpesaS)}</span></div>
    <div class="r"><span>Expenses:</span><span>-${fmt(expT)}</span></div>
    <div class="r"><span>Supplier Payments:</span><span>-${fmt(supPayToday)}</span></div>
    <div class="r"><span>Bank Deposits:</span><span>-${fmt(bankDepToday)}</span></div>
    <div class="r"><span>Voided Total:</span><span>+${fmt(voidedTotal)}</span></div>
    <div class="hr"></div>
    <div class="r b"><span>Expected Closing:</span><span>${fmt(expectedCash)}</span></div>
    <div class="r b"><span>Actual Cash:</span><span>${fmt(parseFloat(actualCash)||0)}</span></div>
    <div class="r b lg"><span>Variance:</span><span>${fmt(variance)}</span></div>
    <div class="hr"></div>
    <div class="sm">Checked by: ${getState().currentUser?.name || ''}</div>`;
    printReport(html, 'Cash Reconciliation');
  }

  return (
    <div>
      <div className="page-header"><div><div className="page-title">💰 Cash Count</div><div className="page-subtitle">Reconcile cash at end of day</div></div>
        <button className="btn btn-outline btn-sm" onClick={printReconciliation}>🖨️ Print</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="card"><div className="card-header"><div className="card-title">📊 Today Summary</div></div><div className="card-body">
          {[['Total Sales',cashS+mpesaS,'var(--success)'],['Cash Sales',cashS,'var(--success)'],['M-Pesa',mpesaS,'var(--info)'],['Expenses',expT,'var(--danger)'],['Supplier Payments',supPayToday,'var(--danger)'],['Bank Deposits',bankDepToday,'var(--info)'],['Voided',voidedTotal,'var(--warning)'],['Orders',paid.length,'var(--text)']].map(([l,v,c],i)=>(
            <div key={i} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:i<7?'1px solid var(--border)':'none',fontWeight:i===0?800:400}}>
              <span>{l as string}</span><span style={{color:c as string,fontWeight:700}}>{typeof v==='number'&&((v as number)>99||(v as number)===0)?fmt(v as number):(v as any)}</span>
            </div>
          ))}
        </div></div>
        <div className="card"><div className="card-header"><div className="card-title">💰 Cash Reconciliation</div></div><div className="card-body">
          <div className="form-group"><label className="form-label">Opening Float</label><input className="form-control" type="number" value={openingFloat} onChange={e=>setOpeningFloat(e.target.value)}/></div>
          <div className="form-group"><label className="form-label">Expected Cash (Sales − Expenses − Supplier Pay − Bank Deposits + Voided)</label><div style={{fontSize:24,fontWeight:900,color:'var(--primary)'}}>{fmt(expectedCash)}</div></div>
          <div className="form-group"><label className="form-label">Actual Cash Counted</label><input className="form-control" type="number" value={actualCash} onChange={e=>setActualCash(e.target.value)} placeholder="0"/></div>
          <div className="form-group"><label className="form-label">M-Pesa Statement</label><input className="form-control" type="number" value={actualMpesa} onChange={e=>setActualMpesa(e.target.value)} placeholder="0"/></div>
          <div style={{padding:12,borderRadius:'var(--radius-sm)',background:Math.abs(variance)<10?'var(--success-bg)':'var(--danger-bg)',textAlign:'center',margin:'12px 0'}}>
            <div style={{fontSize:11,color:'var(--text-muted)'}}>Cash Variance</div>
            <div style={{fontSize:24,fontWeight:900,color:Math.abs(variance)<10?'var(--success)':'var(--danger)'}}>{fmt(variance)}</div>
            <div>{Math.abs(variance)<10?'✅ Balanced':'⚠️ Check cash!'}</div>
          </div>
          <button className="btn btn-primary" style={{width:'100%'}} onClick={saveRecord}>💾 Save Cash Count</button>
        </div></div>
      </div>
      {cashRecords.length>0&&(<div className="card" style={{marginTop:16}}><div className="card-header"><div className="card-title">📋 Previous Counts</div></div><table><thead><tr><th>Date</th><th>Float</th><th>Cash</th><th>M-Pesa</th><th>Expenses</th><th>Expected</th><th>Actual</th><th>Variance</th><th>By</th></tr></thead><tbody>
        {cashRecords.slice(-10).reverse().map(r=>(<tr key={r.id}><td>{r.date}</td><td>{fmt(r.openingFloat)}</td><td>{fmt(r.cashSales)}</td><td>{fmt(r.mpesaSales)}</td><td>{fmt(r.expensesPaid)}</td><td>{fmt(r.expected)}</td><td>{fmt(r.actual)}</td><td style={{fontWeight:700,color:Math.abs(r.variance)<10?'var(--success)':'var(--danger)'}}>{fmt(r.variance)}</td><td>{r.checkedBy}</td></tr>))}
      </tbody></table></div>)}
    </div>
  );
}
