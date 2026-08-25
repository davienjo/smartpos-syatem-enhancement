import { useState } from 'react';
import { useStore, fmtDate, fmtTime } from '../store';

export default function AuditTrailPage() {
  const audit = useStore(d => d.audit);
  const [filter, setFilter] = useState('all');

  const actions = [...new Set(audit.map(a => a.action))];
  const filtered = filter === 'all' ? audit : audit.filter(a => a.action === filter);
  const recent = filtered.slice(-100).reverse();

  return (
    <div>
      <div className="page-header"><div><div className="page-title">🔍 Audit Trail</div><div className="page-subtitle">{audit.length} recorded actions</div></div></div>
      <div className="filter-bar">
        <button className={`filter-btn ${filter==='all'?'active':''}`} onClick={()=>setFilter('all')}>All</button>
        {actions.slice(0, 8).map(a=>(<button key={a} className={`filter-btn ${filter===a?'active':''}`} onClick={()=>setFilter(a)}>{a}</button>))}
      </div>
      <div className="card"><table><thead><tr><th>Date</th><th>Time</th><th>User</th><th>Action</th><th>Entity</th><th>Details</th><th>Reason</th></tr></thead><tbody>
        {recent.length===0?<tr><td colSpan={7}><div className="empty-state"><div className="empty-state-icon">🔍</div><div className="empty-state-title">No audit records</div></div></td></tr>
        :recent.map(e=>(<tr key={e.id}><td style={{fontSize:12}}>{fmtDate(e.date)}</td><td style={{fontSize:12}}>{fmtTime(e.date)}</td><td style={{fontWeight:600}}>{e.userName}</td><td><span className="badge badge-blue">{e.action}</span></td><td style={{fontSize:12}}>{e.entityType} #{e.entityId}</td><td style={{fontSize:12,maxWidth:200,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{e.details}</td><td style={{fontSize:12,color:'var(--warning)'}}>{e.reason||'—'}</td></tr>))}
      </tbody></table></div>
    </div>
  );
}
