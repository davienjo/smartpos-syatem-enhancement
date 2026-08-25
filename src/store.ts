// ── MISTER HOGS — Enhanced Data Store ──
import { useSyncExternalStore } from 'react';

// ── TYPES ──
export type OrderStatus = 'open' | 'paid' | 'voided' | 'cancelled' | 'closed' | 'archived';
export type OrderType = 'ready' | 'special';
export type PayMethod = 'cash' | 'mpesa' | 'split';
export type MeatType = 'beef' | 'goat' | 'pork' | 'chicken';
export type UserRole = 'owner' | 'cashier' | 'waiter' | 'butchery';
export type KitchenStatus = 'preparing' | 'ready' | 'served' | 'cancelled';

export interface MenuItem {
  id: number; name: string; category: string;
  price: number; unit: string; portionKg?: number; active: boolean;
}

export interface OrderItem {
  menuItemId: number; name: string; category: string;
  quantity: number; price: number; portionKg?: number;
}

export interface SpecialInstruction {
  meat: string; style: string; kg: number;
  sides: string[]; notes: string; price: number;
}

export interface Order {
  id: number; orderNum: number; tableId: number; type: OrderType;
  items: OrderItem[]; specialInstructions?: SpecialInstruction;
  total: number; status: OrderStatus;
  kitchenStatus?: KitchenStatus;
  paymentMethod?: PayMethod; cashAmount?: number; mpesaAmount?: number;
  waiter: string; createdAt: string; paidAt?: string;
  voidedAt?: string; voidedBy?: string; voidReason?: string;
  closedAt?: string; archivedAt?: string;
  saleCategory: 'butchery' | 'ready_made' | 'special';
}

export interface MeatStock {
  id: number; date: string; meatType: MeatType;
  openingKg: number; receivedKg: number; toKitchenKg: number;
  butcherySoldKg: number; wasteKg: number; adjustmentsKg: number;
  closingKg: number; wasteNotes?: string;
}

export interface MeatWaste {
  id: number; date: string; meatType: MeatType;
  kg: number; reason: string; userId: number; userName: string;
}

export interface DrinkStock {
  id: number; date: string; name: string;
  opening: number; purchased: number; sold: number;
  damaged: number; expired: number; closing: number; notes?: string;
}

export interface Expense {
  id: number; date: string; title: string; amount: number; category: string;
}

export interface Supplier {
  id: number; name: string; phone: string; category: string;
}

export interface Purchase {
  id: number; supplierId: number; date: string; description: string;
  totalAmount: number; amountPaid: number; balance: number; notes: string;
}

export interface SupplierPayment {
  id: number; date: string; supplierId: number; amount: number;
  method: 'cash' | 'mpesa' | 'bank'; reference?: string;
  userId: number; userName: string; notes?: string;
}

export interface BankDeposit {
  id: number; date: string; amount: number; bank: string;
  reference?: string; userId: number; userName: string; notes?: string;
}

export interface CashRecord {
  id: number; date: string; openingFloat: number;
  cashSales: number; mpesaSales: number; expensesPaid: number;
  supplierPayments: number; bankDeposits: number;
  refunds: number; voidedTotal: number;
  expected: number; actual: number; variance: number;
  checkedBy: string;
}

export interface User {
  id: number; name: string; role: UserRole; pin: string; active: boolean;
}

export interface CustomDishPrice {
  id: number; meat: string; style: string; portionKg: number; price: number; active: boolean;
}

export interface KitchenInstructionPreset {
  id: number; text: string; active: boolean;
}

export interface Consumable {
  id: number; name: string; category: string; unit: string; active: boolean;
}

export interface ConsumableStock {
  id: number; date: string; consumableId: number;
  opening: number; purchased: number; used: number;
  waste: number; closing: number; variance: number; notes?: string;
}

export interface AuditEntry {
  id: number; date: string; userId: number; userName: string;
  action: string; entityType: string; entityId: number;
  details: string; reason?: string;
  previousStatus?: string; newStatus?: string;
}

export interface Settings {
  setupCompleted: boolean;
  businessName: string; address: string; phone: string; email: string;
  currency: string; taxRate: number; eTimsEnabled: boolean;
  receiptFooter: string; receiptHeader: string;
  tableCount: number; theme: 'light' | 'middle' | 'dark';
  customMeatTypes: string[];
}

export interface CurrentUser {
  id: number; name: string; role: UserRole;
}

export interface DB {
  menu: MenuItem[]; orders: Order[];
  meatStock: MeatStock[]; meatWaste: MeatWaste[];
  drinkStock: DrinkStock[];
  expenses: Expense[]; suppliers: Supplier[];
  purchases: Purchase[]; supplierPayments: SupplierPayment[];
  bankDeposits: BankDeposit[];
  cashRecords: CashRecord[]; users: User[];
  settings: Settings; customPrices: CustomDishPrice[];
  instructionPresets: KitchenInstructionPreset[];
  consumables: Consumable[]; consumableStock: ConsumableStock[];
  audit: AuditEntry[];
  seq: number; dailyOrderCount: number; lastOrderDate: string;
  currentUser: CurrentUser | null;
  dayClosed: boolean; lastDayClosedDate: string;
}

// ── HELPERS ──
const today = () => new Date().toISOString().slice(0, 10);
const now = () => new Date().toISOString();

// ── SEED DATA ──
function seed(): DB {
  const menu: MenuItem[] = [
    { id: 1, name: 'Beef ¼ kg', category: 'beef', price: 380, unit: 'portion', portionKg: 0.25, active: true },
    { id: 2, name: 'Beef ½ kg', category: 'beef', price: 700, unit: 'portion', portionKg: 0.5, active: true },
    { id: 3, name: 'Beef ¾ kg', category: 'beef', price: 1000, unit: 'portion', portionKg: 0.75, active: true },
    { id: 4, name: 'Beef 1 kg', category: 'beef', price: 1300, unit: 'portion', portionKg: 1, active: true },
    { id: 5, name: 'Goat ¼ kg', category: 'goat', price: 400, unit: 'portion', portionKg: 0.25, active: true },
    { id: 6, name: 'Goat ½ kg', category: 'goat', price: 750, unit: 'portion', portionKg: 0.5, active: true },
    { id: 7, name: 'Goat ¾ kg', category: 'goat', price: 1100, unit: 'portion', portionKg: 0.75, active: true },
    { id: 8, name: 'Goat 1 kg', category: 'goat', price: 1400, unit: 'portion', portionKg: 1, active: true },
    { id: 9, name: 'Pork ¼ kg', category: 'pork', price: 350, unit: 'portion', portionKg: 0.25, active: true },
    { id: 10, name: 'Pork ½ kg', category: 'pork', price: 650, unit: 'portion', portionKg: 0.5, active: true },
    { id: 11, name: 'Pork ¾ kg', category: 'pork', price: 950, unit: 'portion', portionKg: 0.75, active: true },
    { id: 12, name: 'Pork 1 kg', category: 'pork', price: 1200, unit: 'portion', portionKg: 1, active: true },
    { id: 13, name: 'Chicken ¼ kg', category: 'chicken', price: 400, unit: 'portion', portionKg: 0.25, active: true },
    { id: 14, name: 'Chicken ½ kg', category: 'chicken', price: 750, unit: 'portion', portionKg: 0.5, active: true },
    { id: 15, name: 'Chicken ¾ kg', category: 'chicken', price: 1050, unit: 'portion', portionKg: 0.75, active: true },
    { id: 16, name: 'Chicken 1 kg', category: 'chicken', price: 1350, unit: 'portion', portionKg: 1, active: true },
    { id: 20, name: 'Ugali', category: 'sides', price: 50, unit: 'piece', active: true },
    { id: 21, name: 'Soup', category: 'sides', price: 30, unit: 'cup', active: true },
    { id: 22, name: 'Spinach', category: 'sides', price: 50, unit: 'piece', active: true },
    { id: 23, name: 'Cabbage', category: 'sides', price: 50, unit: 'piece', active: true },
    { id: 24, name: 'Potatoes', category: 'sides', price: 80, unit: 'piece', active: true },
    { id: 25, name: 'Bananas', category: 'sides', price: 60, unit: 'piece', active: true },
    { id: 26, name: 'Chapati', category: 'sides', price: 30, unit: 'piece', active: true },
    { id: 27, name: 'Rice', category: 'sides', price: 80, unit: 'piece', active: true },
    { id: 30, name: 'Soda 500ml', category: 'drinks', price: 80, unit: 'bottle', active: true },
    { id: 31, name: 'Soda 300ml', category: 'drinks', price: 60, unit: 'bottle', active: true },
    { id: 32, name: 'Water 500ml', category: 'drinks', price: 50, unit: 'bottle', active: true },
    { id: 33, name: 'Water 1L', category: 'drinks', price: 80, unit: 'bottle', active: true },
    { id: 34, name: 'Juice', category: 'drinks', price: 100, unit: 'bottle', active: true },
    { id: 35, name: 'Beer 500ml', category: 'drinks', price: 200, unit: 'bottle', active: true },
  ];

  const users: User[] = [
    { id: 1, name: 'Owner', role: 'owner', pin: '1234', active: true },
    { id: 2, name: 'John', role: 'waiter', pin: '1111', active: true },
    { id: 3, name: 'Mary', role: 'waiter', pin: '2222', active: true },
    { id: 4, name: 'Peter', role: 'cashier', pin: '3333', active: true },
    { id: 5, name: 'Grace', role: 'butchery', pin: '4444', active: true },
  ];

  const t = today();
  const meatStock: MeatStock[] = [
    { id: 1, date: t, meatType: 'beef', openingKg: 50, receivedKg: 0, toKitchenKg: 10, butcherySoldKg: 0, wasteKg: 0, adjustmentsKg: 0, closingKg: 0 },
    { id: 2, date: t, meatType: 'goat', openingKg: 25, receivedKg: 0, toKitchenKg: 5, butcherySoldKg: 0, wasteKg: 0, adjustmentsKg: 0, closingKg: 0 },
    { id: 3, date: t, meatType: 'pork', openingKg: 20, receivedKg: 0, toKitchenKg: 3, butcherySoldKg: 0, wasteKg: 0, adjustmentsKg: 0, closingKg: 0 },
    { id: 4, date: t, meatType: 'chicken', openingKg: 15, receivedKg: 0, toKitchenKg: 3, butcherySoldKg: 0, wasteKg: 0, adjustmentsKg: 0, closingKg: 0 },
  ];

  const drinkStock: DrinkStock[] = [
    { id: 1, date: t, name: 'Soda 500ml', opening: 48, purchased: 0, sold: 0, damaged: 0, expired: 0, closing: 0 },
    { id: 2, date: t, name: 'Soda 300ml', opening: 24, purchased: 0, sold: 0, damaged: 0, expired: 0, closing: 0 },
    { id: 3, date: t, name: 'Water 500ml', opening: 48, purchased: 0, sold: 0, damaged: 0, expired: 0, closing: 0 },
    { id: 4, date: t, name: 'Water 1L', opening: 24, purchased: 0, sold: 0, damaged: 0, expired: 0, closing: 0 },
    { id: 5, date: t, name: 'Juice', opening: 12, purchased: 0, sold: 0, damaged: 0, expired: 0, closing: 0 },
    { id: 6, date: t, name: 'Beer 500ml', opening: 48, purchased: 0, sold: 0, damaged: 0, expired: 0, closing: 0 },
  ];

  const suppliers: Supplier[] = [
    { id: 1, name: 'Omo Meats', phone: '0722 100 200', category: 'Meat' },
    { id: 2, name: 'Coca-Cola', phone: '0733 300 400', category: 'Drinks' },
    { id: 3, name: 'LPG Gas', phone: '0711 500 600', category: 'Gas' },
    { id: 4, name: 'Peter Meats', phone: '0713 040 040', category: 'Meat' },
  ];

  const customPrices: CustomDishPrice[] = [];
  let cpId = 1;
  const MEAT_TYPES = ['beef', 'goat', 'pork', 'chicken'];
  const COOK_STYLES = ['Tumbukiza', 'Chemsha', 'Nyama Choma', 'Grilled', 'Roast', 'Fried'];
  const PORTIONS = [0.25, 0.5, 0.75, 1];
  for (const meat of MEAT_TYPES) {
    for (const style of COOK_STYLES) {
      for (const portion of PORTIONS) {
        const basePrices: Record<string, number> = { beef: 1300, goat: 1400, pork: 1200, chicken: 1350 };
        const base = (basePrices[meat] || 1300) * portion;
        customPrices.push({ id: cpId++, meat, style, portionKg: portion, price: Math.round(base + 50), active: true });
      }
    }
  }

  const instructionPresets: KitchenInstructionPreset[] = [
    { id: 1, text: 'Minimal salt', active: true }, { id: 2, text: 'No salt', active: true },
    { id: 3, text: 'No onions', active: true }, { id: 4, text: 'No tomatoes', active: true },
    { id: 5, text: 'Well cooked', active: true }, { id: 6, text: 'Medium cooked', active: true },
    { id: 7, text: 'Extra spicy', active: true }, { id: 8, text: 'Extra soup', active: true },
    { id: 9, text: 'Extra cabbage', active: true }, { id: 10, text: 'No carrots', active: true },
  ];

  const consumables: Consumable[] = [
    { id: 1, name: 'Serviettes', category: 'Packaging', unit: 'packs', active: true },
    { id: 2, name: 'Toothpicks', category: 'Packaging', unit: 'boxes', active: true },
    { id: 3, name: 'Takeaway Bags', category: 'Packaging', unit: 'pieces', active: true },
    { id: 4, name: 'Food Containers', category: 'Packaging', unit: 'pieces', active: true },
    { id: 5, name: 'Disposable Cups', category: 'Packaging', unit: 'pieces', active: true },
    { id: 6, name: 'Disposable Plates', category: 'Packaging', unit: 'pieces', active: true },
    { id: 7, name: 'Cleaning Supplies', category: 'Cleaning', unit: 'items', active: true },
    { id: 8, name: 'Charcoal', category: 'Fuel', unit: 'bags', active: true },
  ];

  return {
    menu, orders: [], meatStock, meatWaste: [], drinkStock, customPrices, instructionPresets,
    consumables, consumableStock: [],
    expenses: [
      { id: 1, date: t, title: 'LPG Gas', amount: 2500, category: 'Gas' },
      { id: 2, date: t, title: 'Charcoal', amount: 800, category: 'Charcoal' },
    ],
    suppliers, supplierPayments: [], bankDeposits: [],
    purchases: [
      { id: 1, supplierId: 1, date: t, description: 'Beef 50kg, Goat 25kg', totalAmount: 45000, amountPaid: 30000, balance: 15000, notes: 'Balance on Friday' },
    ],
    cashRecords: [], users, audit: [],
    settings: {
      setupCompleted: true, businessName: 'Mister Hogs',
      address: 'Koinange Street, Nyahururu', phone: '0748 022 913', email: 'info@misterhogs.co.ke',
      currency: 'KSh', taxRate: 0, eTimsEnabled: false,
      receiptFooter: 'Thank you for dining with us! 🐷', receiptHeader: '',
      tableCount: 20, theme: 'dark', customMeatTypes: [],
    },
    seq: 100, dailyOrderCount: 0, lastOrderDate: t,
    currentUser: null, dayClosed: false, lastDayClosedDate: '',
  };
}

// ── STORE ENGINE ──
const KEY = 'misterhogs_v3';
let state: DB = load();
const listeners = new Set<() => void>();

function load(): DB {
  try {
    const r = localStorage.getItem(KEY);
    if (r) {
      const parsed = JSON.parse(r);
      // Migration: ensure new fields exist
      if (!parsed.meatWaste) parsed.meatWaste = [];
      if (!parsed.supplierPayments) parsed.supplierPayments = [];
      if (!parsed.bankDeposits) parsed.bankDeposits = [];
      if (!parsed.consumables) parsed.consumables = [];
      if (!parsed.consumableStock) parsed.consumableStock = [];
      if (!parsed.audit) parsed.audit = [];
      if (!parsed.settings.setupCompleted) parsed.settings.setupCompleted = true;
      if (!parsed.settings.email) parsed.settings.email = '';
      if (!parsed.settings.taxRate) parsed.settings.taxRate = 0;
      if (!parsed.settings.eTimsEnabled) parsed.settings.eTimsEnabled = false;
      if (!parsed.settings.receiptHeader) parsed.settings.receiptHeader = '';
      if (!parsed.settings.customMeatTypes) parsed.settings.customMeatTypes = [];
      if (parsed.currentUser === undefined) parsed.currentUser = null;
      if (parsed.dayClosed === undefined) parsed.dayClosed = false;
      if (parsed.lastDayClosedDate === undefined) parsed.lastDayClosedDate = '';
      // Migrate meatStock to new format
      parsed.meatStock.forEach((s: any) => {
        if (s.receivedKg === undefined) s.receivedKg = 0;
        if (s.wasteKg === undefined) s.wasteKg = 0;
        if (s.adjustmentsKg === undefined) s.adjustmentsKg = 0;
      });
      // Migrate drinkStock
      parsed.drinkStock.forEach((d: any) => {
        if (d.purchased === undefined) d.purchased = 0;
        if (d.damaged === undefined) d.damaged = 0;
        if (d.expired === undefined) d.expired = 0;
      });
      // Migrate orders
      parsed.orders.forEach((o: any) => {
        if (o.saleCategory === undefined) o.saleCategory = o.tableId === 0 ? 'butchery' : (o.type === 'special' ? 'special' : 'ready_made');
        if (o.voidedAt === undefined) o.voidedAt = undefined;
        if (o.voidedBy === undefined) o.voidedBy = undefined;
        if (o.voidReason === undefined) o.voidReason = undefined;
      });
      return parsed;
    }
    return seed();
  } catch { return seed(); }
}

function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
function emit() { persist(); listeners.forEach(l => l()); }

export function subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; }
export const getState = () => state;

export function setState(fn: (d: DB) => void) {
  const n = structuredClone(state);
  fn(n);
  state = n;
  emit();
}

export function useStore<T>(sel: (d: DB) => T): T {
  return useSyncExternalStore(subscribe, () => sel(state), () => sel(state));
}

export const nextId = () => { state.seq++; return state.seq; };

// ── DAILY ORDER NUMBER ──
export function nextOrderNumber(): number {
  const t = new Date().toISOString().slice(0, 10);
  if (state.lastOrderDate !== t) { state.dailyOrderCount = 0; state.lastOrderDate = t; }
  state.dailyOrderCount++;
  return state.dailyOrderCount;
}

// ── FORMAT ──
export const fmt = (n: number, cur?: string) => `${cur || state.settings.currency} ${Number(n || 0).toLocaleString('en-KE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
export const fmt2 = (n: number, cur?: string) => `${cur || state.settings.currency} ${Number(n || 0).toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const fmtTime = (s: string) => new Date(s).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' });
export const fmtDate = (s: string) => new Date(s).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtShort = (s: string) => new Date(s).toLocaleDateString('en-KE', { day: 'numeric', month: 'short' });
export const todayStr = () => new Date().toISOString().slice(0, 10);
export const resetDemo = () => { state = seed(); emit(); };

// ── AUTH ──
export function login(name: string, pin: string): boolean {
  const user = state.users.find(u => u.name.toLowerCase() === name.toLowerCase() && u.pin === pin && u.active);
  if (user) { state.currentUser = { id: user.id, name: user.name, role: user.role }; emit(); return true; }
  return false;
}

export function logout() { state.currentUser = null; emit(); }

export function hasPermission(action: string): boolean {
  const user = state.currentUser;
  if (!user) return false;
  if (user.role === 'owner') return true;
  const cashierActions = ['pos', 'sales', 'void_sale', 'kitchen_view', 'butchery', 'stock_view', 'cash_count', 'expenses_view', 'drinks_view'];
  if (user.role === 'cashier') return cashierActions.includes(action);
  if (user.role === 'waiter') return ['pos', 'kitchen_view', 'sales'].includes(action);
  if (user.role === 'butchery') return ['butchery', 'stock_view', 'sales'].includes(action);
  return false;
}

// ── AUDIT ──
export function addAudit(action: string, entityType: string, entityId: number, details: string, reason?: string, prev?: string, next?: string) {
  const user = state.currentUser;
  state.audit.push({
    id: nextId(), date: now(), userId: user?.id || 0, userName: user?.name || 'System',
    action, entityType, entityId, details, reason, previousStatus: prev, newStatus: next,
  });
}

// ── STOCK DEDUCT HELPERS ──
export function deductButcherySold(meatType: MeatType, kg: number) {
  const d = todayStr();
  let s = state.meatStock.find(x => x.date === d && x.meatType === meatType);
  if (!s) {
    // Carry forward from last known stock
    const lastStock = state.meatStock.filter(x => x.meatType === meatType && x.date < d).sort((a, b) => b.date.localeCompare(a.date))[0];
    const carryForward = lastStock ? (lastStock.openingKg + lastStock.receivedKg - lastStock.toKitchenKg - lastStock.butcherySoldKg - lastStock.wasteKg + lastStock.adjustmentsKg) : 0;
    s = { id: nextId(), date: d, meatType, openingKg: Math.max(0, carryForward), receivedKg: 0, toKitchenKg: 0, butcherySoldKg: 0, wasteKg: 0, adjustmentsKg: 0, closingKg: 0 };
    state.meatStock.push(s);
  }
  s.butcherySoldKg = Math.round((s.butcherySoldKg + kg) * 1000) / 1000;
}

export function deductDrinkSold(drinkName: string, count: number) {
  const d = todayStr();
  let s = state.drinkStock.find(x => x.date === d && x.name === drinkName);
  if (!s) {
    const lastStock = state.drinkStock.filter(x => x.name === drinkName && x.date < d).sort((a, b) => b.date.localeCompare(a.date))[0];
    const carryForward = lastStock ? (lastStock.opening + lastStock.purchased - lastStock.sold - lastStock.damaged - lastStock.expired) : 0;
    s = { id: nextId(), date: d, name: drinkName, opening: Math.max(0, carryForward), purchased: 0, sold: 0, damaged: 0, expired: 0, closing: 0 };
    state.drinkStock.push(s);
  }
  s.sold += count;
}

// ── RECEIPT PRINTING ──
export function printReceipt(html: string, title = 'Receipt') {
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(f);
  const d = f.contentDocument!;
  d.open();
  d.write(`<!DOCTYPE html><html><head><title>${title}</title><style>
@page{size:58mm auto;margin:0} *{box-sizing:border-box} body{font-family:"Courier New",monospace;font-size:9px;line-height:1.15;margin:0;width:54mm;padding:1mm 2mm;color:#000} .c{text-align:center} .b{font-weight:700} .r{display:flex;justify-content:space-between;gap:4px} .r>:last-child{text-align:right;margin-left:auto;white-space:nowrap} .hr{border-top:1px dashed #000;margin:3px 0} .lg{font-size:11px} .sm{font-size:8px} .item{margin:2px 0} .notes{font-style:italic;padding:2px 0 2px 4px;font-size:8px}
</style></head><body>${html}</body></html>`);
  d.close();
  const cleanup = () => setTimeout(() => f.remove(), 300);
  f.contentWindow!.addEventListener('afterprint', cleanup, { once: true });
  setTimeout(() => { f.contentWindow!.focus(); f.contentWindow!.print(); setTimeout(cleanup, 1200); }, 120);
}

// ── A4 REPORT PRINTING ──
export function printReport(html: string, title = 'Report') {
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(f);
  const d = f.contentDocument!;
  d.open();
  d.write(`<!DOCTYPE html><html><head><title>${title}</title><style>
@page{size:A4;margin:15mm} *{box-sizing:border-box} body{font-family:"Courier New",monospace;font-size:10px;line-height:1.4;color:#000} h1{font-size:16px;text-align:center} h2{font-size:13px} .c{text-align:center} .b{font-weight:700} table{width:100%;border-collapse:collapse;margin:8px 0} th,td{border:1px solid #000;padding:4px 8px;font-size:9px} th{background:#eee;font-weight:700} .r{display:flex;justify-content:space-between} .hr{border-top:1px solid #000;margin:6px 0} .sm{font-size:8px}
</style></head><body>${html}</body></html>`);
  d.close();
  const cleanup = () => setTimeout(() => f.remove(), 300);
  f.contentWindow!.addEventListener('afterprint', cleanup, { once: true });
  setTimeout(() => { f.contentWindow!.focus(); f.contentWindow!.print(); setTimeout(cleanup, 1200); }, 120);
}

// ── TABLE HELPERS ──
export function getTableOrders(tableId: number): Order[] {
  return state.orders.filter(o => o.tableId === tableId && o.status === 'open');
}
export function getTableTotal(tableId: number): number {
  return getTableOrders(tableId).reduce((s, o) => s + o.total, 0);
}
export function isTableOccupied(tableId: number): boolean {
  return getTableOrders(tableId).length > 0;
}

// ── MEAT STOCK CARRY FORWARD ──
export function getOrCreateMeatStock(date: string, meatType: MeatType): MeatStock {
  let s = state.meatStock.find(x => x.date === date && x.meatType === meatType);
  if (!s) {
    const lastStock = state.meatStock.filter(x => x.meatType === meatType && x.date < date).sort((a, b) => b.date.localeCompare(a.date))[0];
    const carryForward = lastStock ? Math.max(0, lastStock.openingKg + lastStock.receivedKg - lastStock.toKitchenKg - lastStock.butcherySoldKg - lastStock.wasteKg + lastStock.adjustmentsKg - lastStock.closingKg) : 0;
    const opening = lastStock ? (lastStock.closingKg > 0 ? lastStock.closingKg : carryForward) : 0;
    s = { id: nextId(), date, meatType, openingKg: Math.max(0, opening), receivedKg: 0, toKitchenKg: 0, butcherySoldKg: 0, wasteKg: 0, adjustmentsKg: 0, closingKg: 0 };
    state.meatStock.push(s);
  }
  return s;
}
