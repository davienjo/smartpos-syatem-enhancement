import { useState } from 'react';
import { useStore, setState, resetDemo, nextId } from '../store';

const MEATS = ['beef', 'goat', 'pork', 'chicken'];
const STYLES = ['Tumbukiza', 'Chemsha', 'Nyama Choma', 'Grilled', 'Roast', 'Fried'];
const PORTIONS = [0.25, 0.5, 0.75, 1];
const PORTION_LABELS: Record<number, string> = { 0.25: '¼ kg', 0.5: '½ kg', 0.75: '¾ kg', 1: '1 kg' };

export default function SettingsPage() {
  const settings = useStore(d => d.settings);
  const users = useStore(d => d.users);
  const menu = useStore(d => d.menu);
  const customPrices = useStore(d => d.customPrices);
  const instructionPresets = useStore(d => d.instructionPresets);

  const [s, setS] = useState({ ...settings });
  const [tab, setTab] = useState<'business' | 'menu' | 'custom' | 'instructions' | 'users' | 'theme'>('business');

  const [showMenu, setShowMenu] = useState(false);
  const [mName, setMName] = useState(''); const [mCat, setMCat] = useState('sides'); const [mPrice, setMPrice] = useState(''); const [mUnit, setMUnit] = useState('piece'); const [mKg, setMKg] = useState('');

  const [editingPrice, setEditingPrice] = useState<number | null>(null);
  const [tempPrice, setTempPrice] = useState('');
  const [newInstruction, setNewInstruction] = useState('');

  const [showUser, setShowUser] = useState(false);
  const [uName, setUName] = useState(''); const [uRole, setURole] = useState<'waiter' | 'cashier' | 'butchery' | 'owner'>('waiter'); const [uPin, setUPin] = useState('');

  function saveSettings() { setState(d => { d.settings = { ...s }; }); alert('Saved!'); }

  function setTheme(theme: 'light' | 'middle' | 'dark') {
    setState(d => { d.settings.theme = theme; });
    setS(prev => ({ ...prev, theme }));
  }

  function addUser() { if (!uName.trim() || !uPin) return; setState(d => { d.users.push({ id: nextId(), name: uName.trim(), role: uRole, pin: uPin, active: true }); }); setShowUser(false); setUName(''); setUPin(''); }
  function toggleUser(id: number) { setState(d => { const u = d.users.find(x => x.id === id); if (u) u.active = !u.active; }); }

  function addMenuItem() { if (!mName.trim() || !mPrice) return; setState(d => { d.menu.push({ id: nextId(), name: mName.trim(), category: mCat, price: parseFloat(mPrice), unit: mUnit, portionKg: mKg ? parseFloat(mKg) : undefined, active: true }); }); setShowMenu(false); setMName(''); setMPrice(''); setMKg(''); }
  function toggleMenu(id: number) { setState(d => { const m = d.menu.find(x => x.id === id); if (m) m.active = !m.active; }); }

  function updatePrice(id: number) {
    const p = parseFloat(tempPrice);
    if (!p || p <= 0) return;
    setState(d => { const cp = d.customPrices.find(x => x.id === id); if (cp) cp.price = p; });
    setEditingPrice(null); setTempPrice('');
  }

  function addInstruction() { if (!newInstruction.trim()) return; setState(d => { d.instructionPresets.push({ id: nextId(), text: newInstruction.trim(), active: true }); }); setNewInstruction(''); }
  function toggleInstruction(id: number) { setState(d => { const ip = d.instructionPresets.find(x => x.id === id); if (ip) ip.active = !ip.active; }); }
  function deleteInstruction(id: number) { if (!confirm('Delete this instruction?')) return; setState(d => { d.instructionPresets = d.instructionPresets.filter(x => x.id !== id); }); }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div className="page-header"><div><div className="page-title">⚙️ Settings</div></div></div>

      <div className="tabs" style={{ marginBottom: 16 }}>
        {([['business', '🏪 Business'], ['menu', '📋 Menu'], ['custom', '🔥 Custom Prices'], ['instructions', '📝 Instructions'], ['users', '👥 Users'], ['theme', '🎨 Theme']] as const).map(([k, l]) => (
          <button key={k} className={`tab-btn ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === 'business' && (
        <div className="card">
          <div className="card-body">
            <div className="form-group"><label className="form-label">Business Name</label><input className="form-control" value={s.businessName} onChange={e => setS({ ...s, businessName: e.target.value })} /></div>
            <div className="form-row"><div className="form-group"><label className="form-label">Address</label><input className="form-control" value={s.address} onChange={e => setS({ ...s, address: e.target.value })} /></div><div className="form-group"><label className="form-label">Phone</label><input className="form-control" value={s.phone} onChange={e => setS({ ...s, phone: e.target.value })} /></div></div>
            <div className="form-row"><div className="form-group"><label className="form-label">Currency</label><input className="form-control" value={s.currency} onChange={e => setS({ ...s, currency: e.target.value })} /></div><div className="form-group"><label className="form-label">Number of Tables</label><input className="form-control" type="number" value={s.tableCount} onChange={e => setS({ ...s, tableCount: parseInt(e.target.value) || 20 })} /></div></div>
            <div className="form-group"><label className="form-label">Receipt Footer</label><input className="form-control" value={s.receiptFooter} onChange={e => setS({ ...s, receiptFooter: e.target.value })} /></div>
            <button className="btn btn-primary" onClick={saveSettings}>💾 Save</button>
          </div>
        </div>
      )}

      {tab === 'menu' && (
        <div className="card">
          <div className="card-header"><div className="card-title">📋 Menu Items (Readymade)</div><button className="btn btn-outline btn-sm" onClick={() => setShowMenu(true)}>➕ Add Item</button></div>
          <table><thead><tr><th>Item</th><th>Category</th><th>Price</th><th>Unit</th><th>Kg</th><th></th></tr></thead><tbody>
            {menu.map(m => (<tr key={m.id} style={{ opacity: m.active ? 1 : 0.4 }}><td style={{ fontWeight: 600 }}>{m.name}</td><td><span className="badge badge-gray">{m.category}</span></td><td style={{ fontWeight: 700, color: 'var(--primary)' }}>{m.price}</td><td>{m.unit}</td><td>{m.portionKg || '—'}</td><td><button className="btn btn-ghost btn-sm" onClick={() => toggleMenu(m.id)}>{m.active ? '⏸️' : '▶️'}</button></td></tr>))}
          </tbody></table>
        </div>
      )}

      {tab === 'custom' && (
        <div>
          <div className="alert alert-info" style={{ marginBottom: 12, fontSize: 12 }}>
            ℹ️ Set the selling price for each meat × cooking style × portion. When a waiter selects these in a Special Order, the price auto-fills.
          </div>
          {MEATS.map(meat => (
            <div key={meat} className="card" style={{ marginBottom: 12 }}>
              <div className="card-header"><div className="card-title" style={{ textTransform: 'capitalize' }}>{meat === 'beef' ? '🐄' : meat === 'goat' ? '🐐' : meat === 'pork' ? '🐷' : '🐔'} {meat}</div></div>
              <table><thead><tr><th>Style</th>{PORTIONS.map(p => <th key={p} style={{ textAlign: 'center' }}>{PORTION_LABELS[p]}</th>)}</tr></thead><tbody>
                {STYLES.map(style => (
                  <tr key={style}><td style={{ fontWeight: 600, fontSize: 12 }}>{style}</td>
                    {PORTIONS.map(portion => {
                      const cp = customPrices.find(x => x.meat === meat && x.style === style && x.portionKg === portion);
                      if (!cp) return <td key={portion} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>—</td>;
                      return (
                        <td key={portion} style={{ textAlign: 'center' }}>
                          {editingPrice === cp.id ? (
                            <div style={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                              <input className="form-control" style={{ width: 70, padding: '4px 6px', fontSize: 11 }} type="number" value={tempPrice} onChange={e => setTempPrice(e.target.value)} autoFocus onKeyDown={e => e.key === 'Enter' && updatePrice(cp.id)} />
                              <button className="btn btn-primary btn-sm" style={{ padding: '2px 6px' }} onClick={() => updatePrice(cp.id)}>✓</button>
                            </div>
                          ) : (
                            <button className="btn btn-ghost btn-sm" style={{ fontWeight: 700, color: cp.active ? 'var(--primary)' : 'var(--text-muted)', padding: '2px 6px', opacity: cp.active ? 1 : 0.4 }} onClick={() => { setEditingPrice(cp.id); setTempPrice(cp.price.toString()); }}>
                              {cp.price}
                            </button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody></table>
            </div>
          ))}
        </div>
      )}

      {tab === 'instructions' && (
        <div className="card">
          <div className="card-header"><div className="card-title">📝 Kitchen Instructions</div></div>
          <div className="card-body">
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <input className="form-control" value={newInstruction} onChange={e => setNewInstruction(e.target.value)} placeholder="Add new instruction..." onKeyDown={e => e.key === 'Enter' && addInstruction()} />
              <button className="btn btn-primary" onClick={addInstruction}>➕</button>
            </div>
            {instructionPresets.map(ip => (
              <div key={ip.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ opacity: ip.active ? 1 : 0.4, fontWeight: 600 }}>{ip.text}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => toggleInstruction(ip.id)}>{ip.active ? '⏸️' : '▶️'}</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => deleteInstruction(ip.id)} style={{ color: 'var(--danger)' }}>🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="card">
          <div className="card-header"><div className="card-title">👥 Users</div><button className="btn btn-outline btn-sm" onClick={() => setShowUser(true)}>➕ Add</button></div>
          <table><thead><tr><th>Name</th><th>Role</th><th>PIN</th><th>Status</th><th></th></tr></thead><tbody>
            {users.map(u => (<tr key={u.id} style={{ opacity: u.active ? 1 : 0.4 }}><td style={{ fontWeight: 600 }}>{u.name}</td><td><span className="badge badge-gray">{u.role}</span></td><td style={{ fontFamily: 'monospace' }}>{u.pin}</td><td>{u.active ? '✅' : '⏸️'}</td><td><button className="btn btn-ghost btn-sm" onClick={() => toggleUser(u.id)}>{u.active ? 'Disable' : 'Enable'}</button></td></tr>))}
          </tbody></table>
        </div>
      )}

      {tab === 'theme' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
            {([
              ['light', '☀️ Light', '#f8f7f5', '#2d2a26'],
              ['middle', '🌗 Warm Gray', '#2a2724', '#f0ebe7'],
              ['dark', '🌙 Dark', '#0f0f14', '#f0f0f5'],
            ] as const).map(([key, label, bg, fg]) => (
              <button key={key} className={`theme-btn ${settings.theme === key ? 'active' : ''}`} onClick={() => setTheme(key as any)}>
                <div className="theme-preview" style={{ background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>Aa</div>
                <div className="theme-label">{label}</div>
              </button>
            ))}
          </div>
          <div className="card">
            <div className="card-body">
              <div className="alert alert-warning" style={{ marginBottom: 12 }}>⚠️ Reset will erase all data and reload demo data.</div>
              <button className="btn btn-danger" onClick={() => { if (confirm('Reset all data?')) resetDemo(); }}>🗑️ Reset Demo Data</button>
            </div>
          </div>
        </div>
      )}

      {showMenu && (<div className="modal-overlay" onClick={() => setShowMenu(false)}><div className="modal" onClick={e => e.stopPropagation()}><div className="modal-header"><span className="modal-title">➕ Menu Item</span><button className="modal-close" onClick={() => setShowMenu(false)}>✕</button></div><div className="modal-body">
        <div className="form-group"><label className="form-label">Name</label><input className="form-control" value={mName} onChange={e => setMName(e.target.value)} autoFocus /></div>
        <div className="form-row"><div className="form-group"><label className="form-label">Category</label><select className="form-control" value={mCat} onChange={e => setMCat(e.target.value)}><option>beef</option><option>goat</option><option>pork</option><option>chicken</option><option>sides</option><option>drinks</option></select></div><div className="form-group"><label className="form-label">Unit</label><select className="form-control" value={mUnit} onChange={e => setMUnit(e.target.value)}><option>portion</option><option>piece</option><option>bottle</option><option>cup</option></select></div></div>
        <div className="form-row"><div className="form-group"><label className="form-label">Price</label><input className="form-control" type="number" value={mPrice} onChange={e => setMPrice(e.target.value)} /></div><div className="form-group"><label className="form-label">Portion Kg (optional)</label><input className="form-control" type="number" step="0.25" value={mKg} onChange={e => setMKg(e.target.value)} placeholder="e.g. 0.5" /></div></div>
      </div><div className="modal-footer"><button className="btn btn-outline" onClick={() => setShowMenu(false)}>Cancel</button><button className="btn btn-primary" onClick={addMenuItem}>💾 Add</button></div></div></div>)}

      {showUser && (<div className="modal-overlay" onClick={() => setShowUser(false)}><div className="modal" onClick={e => e.stopPropagation()}><div className="modal-header"><span className="modal-title">➕ User</span><button className="modal-close" onClick={() => setShowUser(false)}>✕</button></div><div className="modal-body">
        <div className="form-group"><label className="form-label">Name</label><input className="form-control" value={uName} onChange={e => setUName(e.target.value)} autoFocus /></div>
        <div className="form-row"><div className="form-group"><label className="form-label">Role</label><select className="form-control" value={uRole} onChange={e => setURole(e.target.value as any)}><option value="waiter">Waiter</option><option value="cashier">Cashier</option><option value="butchery">Butchery</option><option value="owner">Owner</option></select></div><div className="form-group"><label className="form-label">PIN</label><input className="form-control" value={uPin} onChange={e => setUPin(e.target.value)} maxLength={4} /></div></div>
      </div><div className="modal-footer"><button className="btn btn-outline" onClick={() => setShowUser(false)}>Cancel</button><button className="btn btn-primary" onClick={addUser}>💾 Add</button></div></div></div>)}
    </div>
  );
}
