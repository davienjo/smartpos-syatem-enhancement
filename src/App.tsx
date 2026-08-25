import { useState, useEffect } from 'react';
import { useStore, logout, hasPermission } from './store';
import { soundNav, soundTap } from './sounds';
import LoginPage from './pages/Login';
import SetupPage from './pages/Setup';
import TablesPage from './pages/Tables';
import ButcheryPage from './pages/Butchery';
import KitchenPage from './pages/Kitchen';
import StockPage from './pages/Stock';
import DrinksPage from './pages/Drinks';
import ConsumablesPage from './pages/Consumables';
import ExpensesPage from './pages/Expenses';
import SuppliersPage from './pages/Suppliers';
import CashCountPage from './pages/CashCount';
import SalesPage from './pages/Sales';
import DashboardPage from './pages/Dashboard';
import SettingsPage from './pages/Settings';
import AuditTrailPage from './pages/AuditTrail';

const SECTIONS = [
  { label: 'OPERATIONS', items: [
    { key: 'tables', icon: '🍽️', label: 'Tables', perm: 'pos' },
    { key: 'butchery', icon: '🥩', label: 'Butchery', perm: 'butchery' },
    { key: 'kitchen', icon: '🔥', label: 'Kitchen', perm: 'kitchen_view' },
  ]},
  { label: 'STOCK', items: [
    { key: 'stock', icon: '⚖️', label: 'Meat Stock', perm: 'stock_view' },
    { key: 'drinks', icon: '🍶', label: 'Drinks', perm: 'drinks_view' },
    { key: 'consumables', icon: '📦', label: 'Consumables', perm: 'stock_view' },
  ]},
  { label: 'FINANCE', items: [
    { key: 'sales', icon: '🧾', label: 'Sales', perm: 'sales' },
    { key: 'expenses', icon: '💸', label: 'Expenses', perm: 'expenses_view' },
    { key: 'suppliers', icon: '🏭', label: 'Suppliers', perm: 'sales' },
    { key: 'cash', icon: '💰', label: 'Cash Count', perm: 'cash_count' },
  ]},
  { label: 'MANAGEMENT', items: [
    { key: 'dashboard', icon: '📊', label: 'Dashboard', perm: 'dashboard' },
    { key: 'audit', icon: '🔍', label: 'Audit Trail', perm: 'dashboard' },
    { key: 'settings', icon: '⚙️', label: 'Settings', perm: 'settings' },
  ]},
];

export default function App() {
  const [page, setPage] = useState('tables');
  const settings = useStore(d => d.settings);
  const orders = useStore(d => d.orders);
  const currentUser = useStore(d => d.currentUser);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  if (!settings.setupCompleted) return <SetupPage />;
  if (!currentUser) return <LoginPage />;

  const occupiedTables = new Set(orders.filter(o => o.status === 'open').map(o => o.tableId)).size;
  const kitchenPending = orders.filter(o => o.type === 'special' && o.status === 'open' && !o.paidAt).length;
  const allItems = SECTIONS.flatMap(s => s.items);
  const current = allItems.find(n => n.key === page);

  function handleLogout() {
    soundTap();
    if (confirm('Log out?')) logout();
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <h1><div className="logo">🐷</div> {settings.businessName}</h1>
          <p>Restaurant & Butchery POS</p>
        </div>
        <nav className="sidebar-nav">
          {SECTIONS.map(section => {
            const visibleItems = section.items.filter(i => hasPermission(i.perm) || currentUser.role === 'owner');
            if (visibleItems.length === 0) return null;
            return (
              <div key={section.label}>
                <div className="sidebar-section">{section.label}</div>
                {visibleItems.map(n => (
                  <button key={n.key} className={`sidebar-link ${page === n.key ? 'active' : ''}`} onClick={() => { soundNav(); setPage(n.key); }}>
                    <span className="icon">{n.icon}</span>
                    <span>{n.label}</span>
                    {n.key === 'tables' && occupiedTables > 0 && <span className="badge-count">{occupiedTables}</span>}
                    {n.key === 'kitchen' && kitchenPending > 0 && <span className="badge-count">{kitchenPending}</span>}
                  </button>
                ))}
              </div>
            );
          })}
        </nav>
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">{currentUser.name.charAt(0)}</div>
          <div style={{ flex: 1 }}>
            <div className="sidebar-user-name">{currentUser.name}</div>
            <div className="sidebar-user-role">{currentUser.role}</div>
          </div>
          <button className="btn btn-ghost" onClick={handleLogout} title="Logout" style={{ padding: '6px 8px', fontSize: 16 }}>⏻</button>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <div>
            <div className="topbar-title">{current?.icon} {current?.label}</div>
            <div className="topbar-sub">{settings.businessName} — {settings.address}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
            {occupiedTables > 0 && <span className="badge badge-red">{occupiedTables} tables open</span>}
            {kitchenPending > 0 && <span className="badge badge-orange">{kitchenPending} in kitchen</span>}
            <span className="badge badge-gray">{new Date().toLocaleDateString('en-KE', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
          </div>
        </header>
        <main className="content">
          {page === 'tables' && <TablesPage />}
          {page === 'butchery' && <ButcheryPage />}
          {page === 'kitchen' && <KitchenPage />}
          {page === 'stock' && <StockPage />}
          {page === 'drinks' && <DrinksPage />}
          {page === 'consumables' && <ConsumablesPage />}
          {page === 'sales' && <SalesPage />}
          {page === 'expenses' && <ExpensesPage />}
          {page === 'suppliers' && <SuppliersPage />}
          {page === 'cash' && <CashCountPage />}
          {page === 'dashboard' && <DashboardPage />}
          {page === 'audit' && <AuditTrailPage />}
          {page === 'settings' && <SettingsPage />}
        </main>
      </div>
    </div>
  );
}
