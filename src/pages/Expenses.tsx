import { useState } from 'react';
import { useStore, setState, fmt, fmtDate, todayStr, nextId } from '../store';

const CATS = ['Gas', 'Charcoal', 'Kitchen', 'Utilities', 'Transport', 'Salaries', 'Rent', 'Other'];

export default function ExpensesPage() {
  const expenses = useStore(d => d.expenses);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(''); const [amount, setAmount] = useState(''); const [cat, setCat] = useState('Gas');
  const today = todayStr(); const month = today.slice(0, 7);
  const todayTotal = expenses.filter(e => e.date === today).reduce((s, e) => s + e.amount, 0);
  const monthTotal = expenses.filter(e => e.date.startsWith(month)).reduce((s, e) => s + e.amount, 0);

  function save() { if (!title.trim() || !amount) return; setState(d => { d.expenses.push({ id: nextId(), date: today, title: title.trim(), amount: parseFloat(amount), category: cat }); }); setOpen(false); setTitle(''); setAmount(''); }
  function del(id: number) { if (!confirm('Delete?')) return; setState(d => { d.expenses = d.expenses.filter(e => e.id !== id); }); }

  return (
    <div>
      <div className="page-header"><div><div className="page-title">💸 Expenses</div></div><button className="btn btn-primary" onClick={() => setOpen(true)}>➕ Add</button></div>
      <div className="stat-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 16 }}>
        <div className="stat-card"><div className="stat-label">Today</div><div className="stat-value" style={{ color: 'var(--danger)' }}>{fmt(todayTotal)}</div></div>
        <div className="stat-card"><div className="stat-label">This Month</div><div className="stat-value" style={{ color: 'var(--warning)' }}>{fmt(monthTotal)}</div></div>
      </div>
      <div className="card"><table><thead><tr><th>Date</th><th>Title</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>
        {expenses.length === 0 ? <tr><td colSpan={5}><div className="empty-state"><div className="empty-state-icon">💸</div><div className="empty-state-title">No expenses</div></div></td></tr>
        : expenses.map(e => (<tr key={e.id}><td style={{ fontSize: 12 }}>{fmtDate(e.date)}</td><td style={{ fontWeight: 600 }}>{e.title}</td><td><span className="badge badge-gray">{e.category}</span></td><td style={{ fontWeight: 700, color: 'var(--danger)' }}>{fmt(e.amount)}</td><td><button className="btn btn-ghost btn-sm" onClick={() => del(e.id)}>🗑️</button></td></tr>))}
      </tbody></table></div>
      {open && (<div className="modal-overlay" onClick={() => setOpen(false)}><div className="modal" onClick={e => e.stopPropagation()}><div className="modal-header"><span className="modal-title">➕ Expense</span><button className="modal-close" onClick={() => setOpen(false)}>✕</button></div><div className="modal-body">
        <div className="form-group"><label className="form-label">Title</label><input className="form-control" value={title} onChange={e => setTitle(e.target.value)} autoFocus /></div>
        <div className="form-row"><div className="form-group"><label className="form-label">Amount</label><input className="form-control" type="number" value={amount} onChange={e => setAmount(e.target.value)} /></div>
        <div className="form-group"><label className="form-label">Category</label><select className="form-control" value={cat} onChange={e => setCat(e.target.value)}>{CATS.map(c => <option key={c}>{c}</option>)}</select></div></div>
      </div><div className="modal-footer"><button className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button><button className="btn btn-primary" onClick={save}>💾 Save</button></div></div></div>)}
    </div>
  );
}
