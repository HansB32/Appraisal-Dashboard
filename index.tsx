
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useMemo } from 'react';
import ReactDOM from 'react-dom/client';
import { 
    Order, 
    ViewMode, 
    OrderStatus, 
    ClientInfo,
    Expense,
    ExpenseCategory,
    BusinessProfile
} from './types';
import { 
    INITIAL_ORDERS, 
    INITIAL_CLIENTS, 
    INITIAL_EXPENSES, 
    INITIAL_PROFILE, 
    EXPENSE_CATEGORIES
} from './constants';
import { generateId } from './utils';
import DottedGlowBackground from './components/DottedGlowBackground';
import Sidebar from './components/Sidebar';
import OrderCreationModal from './components/OrderCreationModal';
import OrderDetailsModal from './components/OrderDetailsModal';
import ClientModal from './components/ClientModal';
import { MenuIcon } from './components/Icons';

// Modular Views
import DashboardView from './views/DashboardView';
import OrdersView from './views/OrdersView';
import CalendarView from './views/CalendarView';
import FinancialsView from './views/FinancialsView';
import ARView from './views/ARView';
import ClientsView from './views/ClientsView';
import ProfileView from './views/ProfileView';

// --- Helper Functions ---
const getComplianceStatus = (dateStr?: string) => {
    if (!dateStr) return 'unknown';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expDate = new Date(dateStr);
    const diffTime = expDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'expired';
    if (diffDays <= 90) return 'warning';
    return 'good';
};

const formatDateForId = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

function App() {
    const [view, setView] = useState<ViewMode>('dashboard');
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');
    const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
    const [clients, setClients] = useState<ClientInfo[]>(INITIAL_CLIENTS);
    const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
    const [profile, setProfile] = useState<BusinessProfile>(INITIAL_PROFILE);
    
    // UI State
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isClientModalOpen, setIsClientModalOpen] = useState(false);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [editingOrder, setEditingOrder] = useState<Order | null>(null);
    const [ordersViewMode, setOrdersViewMode] = useState<'list' | 'board'>('list');
    const [editingClient, setEditingClient] = useState<ClientInfo | null>(null);
    const [financialTab, setFinancialTab] = useState<'income' | 'expense' | 'payment' | 'volume' | 'profit'>('income');
    
    // Mobile State
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const [searchTermOrders, setSearchTermOrders] = useState('');
    const [searchTermAR, setSearchTermAR] = useState('');
    const [completedFilterYear, setCompletedFilterYear] = useState<string>('all');
    const [completedFilterMonth, setCompletedFilterMonth] = useState<string>('all');
    const [searchTermClients, setSearchTermClients] = useState('');
    const [activeClientTab, setActiveClientTab] = useState<'amc' | 'lender'>('amc');
    
    const [calendarPivotDate, setCalendarPivotDate] = useState<Date>(new Date());
    const [selectedFinYear, setSelectedFinYear] = useState<number>(new Date().getFullYear());

    const [expenseForm, setExpenseForm] = useState<Partial<Expense>>({
        date: new Date().toISOString().split('T')[0],
        category: 'Software',
        vendor: '',
        amount: 0,
        description: ''
    });

    const currentYear = useMemo(() => new Date().getFullYear(), []);

    const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

    const openInGoogleMaps = (address: string, city: string, state: string, zip: string) => {
        const parts = [address, city, state, zip].filter(Boolean);
        const fullAddress = parts.join(', ');
        const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;
        window.open(url, '_blank');
    };

    const getStatusColor = (status: OrderStatus) => {
        switch (status) {
            case 'pending': return theme === 'dark' ? '#64748b' : '#9ca3af';
            case 'scheduled': return theme === 'dark' ? '#3b82f6' : '#2563eb';
            case 'completed': return theme === 'dark' ? '#10b981' : '#059669';
            case 'on-hold': return theme === 'dark' ? '#f59e0b' : '#d97706';
            case 'cancelled': return theme === 'dark' ? '#ef4444' : '#dc2626';
            default: return theme === 'dark' ? '#64748b' : '#9ca3af';
        }
    };

    // --- Metrics & Analytics ---
    const dashboardMetrics = useMemo(() => {
        const validOrders = orders.filter(o => o.status !== 'cancelled');
        const annualOrders = validOrders.filter(o => new Date(o.loggedDate).getFullYear() === currentYear);
        const totalPaidAnnual = annualOrders.filter(o => o.isPaid).reduce((sum, o) => sum + o.fee, 0);
        const pipelineRevenueAnnual = annualOrders.filter(o => o.status !== 'completed' && o.status !== 'cancelled').reduce((sum, o) => sum + o.fee, 0);
        const totalARAnnual = annualOrders.filter(o => o.status === 'completed' && !o.isPaid).reduce((sum, o) => sum + o.fee, 0);
        const deliveredAnnual = annualOrders.filter(o => o.status === 'completed').length;
        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        const weekDays = Array.from({ length: 7 }).map((_, i) => {
            const d = new Date(startOfWeek);
            d.setDate(startOfWeek.getDate() + i);
            const key = d.toISOString().split('T')[0];
            const DAYS_OF_WEEK_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            return { label: DAYS_OF_WEEK_SHORT[i], day: d.getDate(), isToday: key === today.toISOString().split('T')[0], inspections: orders.filter(o => o.inspectionDate === key && o.status !== 'cancelled') };
        });
        return { totalPaidAnnual, pipelineRevenueAnnual, totalOrdersAnnual: annualOrders.length, totalARAnnual, deliveredAnnual, weekDays, currentYear };
    }, [orders, currentYear]);

    const arOrders = useMemo(() => {
        const today = new Date();
        return orders.filter(o => o.status === 'completed' && !o.isPaid).map(o => {
                const deliveryDate = o.completionDate ? new Date(o.completionDate) : new Date(o.loggedDate);
                const diffTime = today.getTime() - deliveryDate.getTime();
                const diffDays = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
                return { ...o, daysOutstanding: diffDays };
            }).filter(o => {
                const search = searchTermAR.toLowerCase();
                return o.client.toLowerCase().includes(search) || o.customOrderNumber.toLowerCase().includes(search) || o.address.toLowerCase().includes(search);
            }).sort((a, b) => (b.daysOutstanding || 0) - (a.daysOutstanding || 0));
    }, [orders, searchTermAR]);

    const arAgingBuckets = useMemo(() => {
        const buckets = { total: 0, current: { count: 0, amount: 0 }, thirty: { count: 0, amount: 0 }, sixty: { count: 0, amount: 0 }, ninety: { count: 0, amount: 0 } };
        arOrders.forEach(o => {
            const age = o.daysOutstanding || 0;
            buckets.total += o.fee;
            if (age <= 30) { buckets.current.count++; buckets.current.amount += o.fee; } 
            else if (age <= 60) { buckets.thirty.count++; buckets.thirty.amount += o.fee; } 
            else if (age <= 90) { buckets.sixty.count++; buckets.sixty.amount += o.fee; } 
            else { buckets.ninety.count++; buckets.ninety.amount += o.fee; }
        });
        return buckets;
    }, [arOrders]);

    const calendarDays = useMemo(() => {
        const results: Date[] = [];
        const year = calendarPivotDate.getFullYear();
        const month = calendarPivotDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const startOffset = firstDay.getDay();
        const startCalendar = new Date(firstDay);
        startCalendar.setDate(firstDay.getDate() - startOffset);
        for (let i = 0; i < 42; i++) { results.push(new Date(startCalendar)); startCalendar.setDate(startCalendar.getDate() + 1); }
        return results;
    }, [calendarPivotDate]);

    const finAnalytics = useMemo(() => {
        const yearOrders = orders.filter(o => new Date(o.loggedDate).getFullYear() === selectedFinYear && o.status !== 'cancelled');
        const yearExpenses = expenses.filter(e => new Date(e.date).getFullYear() === selectedFinYear);
        const completedYear = yearOrders.filter(o => o.status === 'completed');
        const paidOrders = completedYear.filter(o => o.isPaid);
        const totalRevenue = completedYear.reduce((sum, o) => sum + o.fee, 0);
        const totalExpenses = yearExpenses.reduce((sum, e) => sum + e.amount, 0);
        const avgFee = completedYear.length ? totalRevenue / completedYear.length : 0;
        const netIncome = totalRevenue - totalExpenses;
        let totalDaysToPay = 0, paidCount = 0;
        paidOrders.forEach(o => {
            if (o.paidDate && o.completionDate) {
                const diff = Math.max(0, Math.ceil((new Date(o.paidDate).getTime() - new Date(o.completionDate).getTime()) / (1000 * 60 * 60 * 24)));
                totalDaysToPay += diff; paidCount++;
            }
        });
        const avgDaysToPay = paidCount ? Math.round(totalDaysToPay / paidCount) : 0;
        const paidPercentage = completedYear.length ? Math.round((paidCount / completedYear.length) * 100) : 0;
        const monthlyData = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m, i) => {
            const mOrders = yearOrders.filter(o => new Date(o.loggedDate).getMonth() === i);
            const compM = mOrders.filter(o => o.status === 'completed');
            const mExpenses = yearExpenses.filter(e => new Date(e.date).getMonth() === i);
            const rev = compM.reduce((sum, o) => sum + o.fee, 0);
            const exp = mExpenses.reduce((sum, e) => sum + e.amount, 0);
            return { label: m, revenue: rev, expenses: exp, net: rev - exp, count: mOrders.length, direct: mOrders.filter(o => o.orderSource === 'direct').length, bid: mOrders.filter(o => o.orderSource === 'bid').length };
        });
        const clientStats: Record<string, any> = {};
        completedYear.forEach(o => {
            if (!clientStats[o.client]) {
                const cInfo = clients.find(c => c.name === o.client);
                clientStats[o.client] = { name: o.client, revenue: 0, count: 0, days: [], type: cInfo?.clientType || 'amc' };
            }
            clientStats[o.client].revenue += o.fee;
            clientStats[o.client].count += 1;
            if (o.isPaid && o.paidDate && o.completionDate) {
                const diff = Math.max(0, Math.ceil((new Date(o.paidDate).getTime() - new Date(o.completionDate).getTime()) / (1000 * 60 * 60 * 24)));
                clientStats[o.client].days.push(diff);
            }
        });
        const clientPerformance = Object.values(clientStats).map((c: any) => {
            const totalC = c.days.length;
            const avgD = totalC ? Math.round(c.days.reduce((acc: any, val: any) => Number(acc) + Number(val), 0) / totalC) : 0;
            const revNum = Number(c.revenue) || 0;
            const countNum = Number(c.count) || 0;
            return { ...c, avgFee: revNum / (countNum || 1), avgDays: avgD, profitability: revNum - (countNum * 100) };
        }).sort((a: any, b: any) => (Number(b.revenue) || 0) - (Number(a.revenue) || 0));
        const loanTypeMap: Record<string, number> = {};
        yearOrders.forEach(o => { loanTypeMap[o.loanType] = (loanTypeMap[o.loanType] || 0) + 1; });
        const loanTypeStats = Object.entries(loanTypeMap).map(([label, value]) => ({ label, value, percentage: Math.round((value / (yearOrders.length || 1)) * 100) })).sort((a,b) => b.value - a.value);
        const expenseCategoryData = EXPENSE_CATEGORIES.map(cat => ({ label: cat, value: yearExpenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0), color: `hsl(${EXPENSE_CATEGORIES.indexOf(cat) * 45}, 70%, 50%)` })).filter(d => d.value > 0);
        return { totalRevenue, totalExpenses, netIncome, totalOrders: yearOrders.length, avgFee, avgDaysToPay, paidPercentage, monthlyData, clientPerformance, expenseCategoryData, yearExpenses, loanTypeStats, maxRev: Math.max(...monthlyData.map(d => d.revenue), 1000), maxCount: Math.max(...monthlyData.map(d => d.count), 1) };
    }, [orders, selectedFinYear, clients, expenses]);

    const filteredOrders = useMemo(() => orders.filter(o => (o.address + o.client + o.customOrderNumber + (o.borrowerLast || '')).toLowerCase().includes(searchTermOrders.toLowerCase())), [orders, searchTermOrders]);
    const activeOrdersList = useMemo(() => filteredOrders.filter(o => o.status !== 'completed' && o.status !== 'cancelled'), [filteredOrders]);
    const completedOrdersList = useMemo(() => filteredOrders.filter(o => o.status === 'completed').filter(o => {
        if (!o.completionDate) return false;
        const date = new Date(o.completionDate);
        return (completedFilterYear === 'all' || date.getFullYear().toString() === completedFilterYear) && (completedFilterMonth === 'all' || date.getMonth().toString() === completedFilterMonth);
    }), [filteredOrders, completedFilterYear, completedFilterMonth]);

    const completedYearOptions = useMemo(() => Array.from(new Set(orders.filter(o => o.status === 'completed' && o.completionDate).map(o => new Date(o.completionDate!).getFullYear()))).sort((a, b) => b - a), [orders]);
    const filteredClients = useMemo(() => clients.filter(c => c.clientType === activeClientTab).filter(c => c.name.toLowerCase().includes(searchTermClients.toLowerCase())), [clients, activeClientTab, searchTermClients]);

    // --- Actions ---
    const handleSaveOrder = (newOrder: Order) => {
        setOrders(prev => {
            const exists = prev.find(o => o.id === newOrder.id);
            return exists ? prev.map(o => o.id === newOrder.id ? newOrder : o) : [newOrder, ...prev];
        });
        setEditingOrder(null);
    };

    const handleStatusUpdate = (id: string, newStatus: OrderStatus) => setOrders(prev => prev.map(o => id === o.id ? { ...o, status: newStatus, completionDate: newStatus === 'completed' ? new Date().toISOString().split('T')[0] : o.completionDate } : o));
    const handleMarkPaid = (id: string) => setOrders(prev => prev.map(o => o.id === id ? { ...o, isPaid: true, paidDate: new Date().toISOString().split('T')[0] } : o));
    const handleAddClient = () => { setEditingClient(null); setIsClientModalOpen(true); };
    const handleEditClient = (client: ClientInfo) => { setEditingClient(client); setIsClientModalOpen(true); };
    const handleSaveClient = (client: ClientInfo) => { 
        if (editingClient) setClients(prev => prev.map(c => c.id === editingClient.id ? { ...client, id: editingClient.id } as ClientInfo : c)); 
        else setClients([...clients, { ...client, id: generateId() } as ClientInfo]); 
        setIsClientModalOpen(false); 
    };
    const handleSaveExpense = (e: React.FormEvent) => { e.preventDefault(); setExpenses([{ ...expenseForm, id: generateId(), amount: Number(expenseForm.amount) || 0 } as Expense, ...expenses]); setIsExpenseModalOpen(false); setExpenseForm({ date: new Date().toISOString().split('T')[0], category: 'Software', vendor: '', amount: 0, description: '' }); };
    const handleDeleteExpense = (id: string) => { if (confirm('Delete this expense?')) setExpenses(prev => prev.filter(e => e.id !== id)); };
    const handleSyncClientCompliance = (clientId: string) => setClients(prev => prev.map(c => c.id === clientId ? { ...c, eoExpiration: profile.eoExpiration, licenseExpiration: profile.licenseExpiration } : c));
    const navigateCalendar = (direction: 'prev' | 'next' | 'today') => { const newDate = new Date(calendarPivotDate); if (direction === 'today') { setCalendarPivotDate(new Date()); return; } newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1)); setCalendarPivotDate(newDate); };
    const handleSaveProfile = (updatedProfile: BusinessProfile) => {
        setProfile(updatedProfile);
    };

    return (
        <div className={`appraiser-os ${theme === 'light' ? 'light-mode' : ''}`}>
            <DottedGlowBackground gap={40} radius={1} color={theme === 'dark' ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.08)"} glowColor={theme === 'dark' ? "rgba(59, 130, 246, 0.08)" : "rgba(59, 130, 246, 0.05)"} />
            
            {/* Mobile Header */}
            <div className="mobile-header">
                <button 
                    onClick={() => setIsSidebarOpen(true)} 
                    style={{ background: 'none', border: 'none', color: 'var(--text-main)', padding: '8px', cursor: 'pointer' }}
                >
                    <MenuIcon />
                </button>
                <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>AppraiserPro</div>
                <div style={{ width: 40 }}></div> {/* Spacer for balance */}
            </div>

            {/* Mobile Overlay */}
            <div className={`sidebar-overlay ${isSidebarOpen ? 'visible' : ''}`} onClick={() => setIsSidebarOpen(false)} />

            <Sidebar view={view} setView={setView} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
            
            <main className="main-content">
                {view === 'dashboard' && (
                    <DashboardView 
                        dashboardMetrics={dashboardMetrics}
                        finAnalytics={finAnalytics}
                        activeOrdersList={activeOrdersList}
                        clients={clients}
                        setIsAddModalOpen={setIsAddModalOpen}
                        setEditingOrder={setEditingOrder}
                        setView={setView}
                        setSelectedOrder={setSelectedOrder}
                        openInGoogleMaps={openInGoogleMaps}
                        getStatusColor={getStatusColor}
                    />
                )}
                
                {view === 'orders' && (
                    <OrdersView 
                        ordersViewMode={ordersViewMode}
                        setOrdersViewMode={setOrdersViewMode}
                        searchTermOrders={searchTermOrders}
                        setSearchTermOrders={setSearchTermOrders}
                        activeOrdersList={activeOrdersList}
                        completedOrdersList={completedOrdersList}
                        filteredOrders={filteredOrders}
                        completedFilterMonth={completedFilterMonth}
                        setCompletedFilterMonth={setCompletedFilterMonth}
                        completedFilterYear={completedFilterYear}
                        setCompletedFilterYear={setCompletedFilterYear}
                        completedYearOptions={completedYearOptions}
                        handleStatusUpdate={handleStatusUpdate}
                        setIsAddModalOpen={setIsAddModalOpen}
                        setEditingOrder={setEditingOrder}
                        setSelectedOrder={setSelectedOrder}
                        openInGoogleMaps={openInGoogleMaps}
                        getStatusColor={getStatusColor}
                    />
                )}

                {view === 'calendar' && (
                    <CalendarView 
                        calendarPivotDate={calendarPivotDate}
                        calendarDays={calendarDays}
                        orders={orders}
                        navigateCalendar={navigateCalendar}
                        setSelectedOrder={setSelectedOrder}
                    />
                )}

                {view === 'financials' && (
                    <FinancialsView 
                        finAnalytics={finAnalytics}
                        selectedFinYear={selectedFinYear}
                        setSelectedFinYear={setSelectedFinYear}
                        financialTab={financialTab}
                        setFinancialTab={setFinancialTab}
                        currentYear={currentYear}
                        setIsExpenseModalOpen={setIsExpenseModalOpen}
                        handleDeleteExpense={handleDeleteExpense}
                    />
                )}

                {view === 'ar' && (
                    <ARView 
                        arOrders={arOrders}
                        arAgingBuckets={arAgingBuckets}
                        searchTermAR={searchTermAR}
                        setSearchTermAR={setSearchTermAR}
                        handleMarkPaid={handleMarkPaid}
                    />
                )}

                {view === 'clients' && (
                    <ClientsView 
                        filteredClients={filteredClients}
                        activeClientTab={activeClientTab}
                        setActiveClientTab={setActiveClientTab}
                        searchTermClients={searchTermClients}
                        setSearchTermClients={setSearchTermClients}
                        handleAddClient={handleAddClient}
                        handleEditClient={handleEditClient}
                        handleSyncClientCompliance={handleSyncClientCompliance}
                        getComplianceStatus={getComplianceStatus}
                    />
                )}

                {view === 'profile' && (
                    <ProfileView 
                        profile={profile}
                        onSave={handleSaveProfile}
                        getComplianceStatus={getComplianceStatus}
                        theme={theme}
                        toggleTheme={toggleTheme}
                    />
                )}
            </main>

            {selectedOrder && (
                <OrderDetailsModal 
                    order={selectedOrder} 
                    onClose={() => setSelectedOrder(null)} 
                    onEdit={(o) => { setSelectedOrder(null); setEditingOrder(o); setIsAddModalOpen(true); }}
                    openInGoogleMaps={openInGoogleMaps}
                    getStatusColor={getStatusColor}
                />
            )}

            <OrderCreationModal isOpen={isAddModalOpen} onClose={() => { setIsAddModalOpen(false); setEditingOrder(null); }} onSave={handleSaveOrder} clients={clients} theme={theme} initialData={editingOrder} />
            
            <ClientModal 
                isOpen={isClientModalOpen} 
                onClose={() => setIsClientModalOpen(false)} 
                onSave={handleSaveClient} 
                editingClient={editingClient}
                initialType={activeClientTab}
            />

            {isExpenseModalOpen && (
                <div className="modal-overlay" onClick={() => setIsExpenseModalOpen(false)}><div className="modal-content wide" onClick={e => e.stopPropagation()}><div className="modal-header"><h2>Record New Expense</h2><button className="close-x" onClick={() => setIsExpenseModalOpen(false)}>&times;</button></div><form onSubmit={handleSaveExpense}><div className="modal-grid-3"><div className="form-group"><label className="input-label">Date</label><input type="date" value={expenseForm.date} onChange={e => setExpenseForm({...expenseForm, date: e.target.value})} required /></div><div className="form-group"><label className="input-label">Category</label><select value={expenseForm.category} onChange={e => setExpenseForm({...expenseForm, category: e.target.value as ExpenseCategory})}>{EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div><div className="form-group"><label className="input-label">Amount ($)</label><input type="number" step="0.01" value={expenseForm.amount} onChange={e => setExpenseForm({...expenseForm, amount: Number(e.target.value)})} required /></div></div><div className="form-group mt-24"><label className="input-label">Vendor / Merchant</label><input placeholder="e.g. Apple, Chevron, MLS Office" value={expenseForm.vendor} onChange={e => setExpenseForm({...expenseForm, vendor: e.target.value})} required /></div><div className="form-group mt-24"><label className="input-label">Description (Optional)</label><input placeholder="Additional details..." value={expenseForm.description} onChange={e => setExpenseForm({...expenseForm, description: e.target.value})} /></div><button type="submit" className="submit-btn" style={{ marginTop: '32px' }}>Save Expense Record</button></form></div></div>
            )}
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(<App />);
