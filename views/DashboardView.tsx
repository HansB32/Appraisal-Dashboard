
import React from 'react';
import { PlusIcon, ExternalLinkIcon } from '../components/Icons';
import RevenueLineChart from '../components/RevenueLineChart';
import { Order, ClientInfo, OrderStatus } from '../types';

interface DashboardViewProps {
    dashboardMetrics: any;
    finAnalytics: any;
    activeOrdersList: Order[];
    clients: ClientInfo[];
    setIsAddModalOpen: (open: boolean) => void;
    setEditingOrder: (order: Order | null) => void;
    setView: (view: any) => void;
    setSelectedOrder: (order: Order | null) => void;
    openInGoogleMaps: (address: string, city: string, state: string, zip: string) => void;
    getStatusColor: (status: OrderStatus) => string;
}

const DashboardView: React.FC<DashboardViewProps> = ({
    dashboardMetrics,
    finAnalytics,
    activeOrdersList,
    clients,
    setIsAddModalOpen,
    setEditingOrder,
    setView,
    setSelectedOrder,
    openInGoogleMaps,
    getStatusColor
}) => {
    return (
        <div className="view-container animate-fade">
            <header className="view-header">
                <div>
                    <h1>Business Intelligence</h1>
                    <p>Operational snapshot for {dashboardMetrics.currentYear}</p>
                </div>
                <button className="add-order-btn" style={{marginTop:0, width:'auto', padding:'10px 20px', fontSize:'0.9rem'}} onClick={() => { setEditingOrder(null); setIsAddModalOpen(true); }}>
                    <PlusIcon /> Quick Add
                </button>
            </header>
            
            <div className="annual-overview-grid">
                <div className="annual-card"><label>Paid Revenue</label><div className="val">${dashboardMetrics.totalPaidAnnual.toLocaleString()}</div><div className="sub">Collected YTD</div></div>
                <div className="annual-card"><label>Pipeline Revenue</label><div className="val">${dashboardMetrics.pipelineRevenueAnnual.toLocaleString()}</div><div className="sub">Active potential</div></div>
                <div className="annual-card"><label>Assignments</label><div className="val">{dashboardMetrics.totalOrdersAnnual}</div><div className="sub">Total volume</div></div>
                <div className="annual-card warning"><label>Outstanding A/R</label><div className="val">${dashboardMetrics.totalARAnnual.toLocaleString()}</div><div className="sub">Unpaid invoices</div></div>
                <div className="annual-card success"><label>Reports Delivered</label><div className="val">{dashboardMetrics.deliveredAnnual}</div><div className="sub">Production volume</div></div>
            </div>

            <section className="section-card mb-24">
                <div className="section-header-flex">
                    <h3>Current Workflow <span className="count-pill">{activeOrdersList.length}</span></h3>
                    <button className="text-link" onClick={() => setView('orders')}>View All Orders</button>
                </div>
                <div className="table-container">
                    <table className="pro-table">
                        <thead>
                            <tr>
                                <th>Status</th>
                                <th>Address</th>
                                <th>Client Partner</th>
                                <th>Scheduled</th>
                                <th>Due Date</th>
                                <th>Fee</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {activeOrdersList.length === 0 ? (
                                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No active assignments in your workflow.</td></tr>
                            ) : (
                                activeOrdersList.slice(0, 8).map(o => {
                                    const clientData = clients.find(c => c.name === o.client);
                                    return (
                                        <tr key={o.id}>
                                            <td><span className="status-indicator"><span className="status-dot" style={{ backgroundColor: getStatusColor(o.status) }}></span><span className="status-label">{o.status}</span></span></td>
                                            <td className="addr-cell"><button onClick={() => openInGoogleMaps(o.address, o.city, o.state || '', o.zipCode || '')} title="Open in Maps">{o.address}</button></td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {o.client}
                                                    {clientData?.loginUrl && (<a href={clientData.loginUrl} target="_blank" rel="noopener noreferrer" className="text-link" style={{ padding: 0 }} title="Open Client Portal"><ExternalLinkIcon /></a>)}
                                                </div>
                                            </td>
                                            <td>{o.inspectionDate || 'TBD'}</td>
                                            <td><span style={{ fontWeight: 600 }}>{o.dueDate}</span></td>
                                            <td className="fee-cell">${o.fee}</td>
                                            <td style={{ textAlign: 'right' }}>
                                                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                                    <button className="text-link" onClick={() => setSelectedOrder(o)}>Details</button>
                                                    <button className="text-link" onClick={() => { setEditingOrder(o); setIsAddModalOpen(true); }}>Edit</button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            <div className="dashboard-main-grid">
                <div className="dash-left">
                    <section className="section-card mb-24">
                        <div className="section-header-flex">
                            <h3>Weekly Schedule</h3>
                            <button className="text-link" onClick={() => setView('calendar')}>Full Calendar</button>
                        </div>
                        <div className="weekly-snapshot-grid mt-24">
                            {dashboardMetrics.weekDays.map((day: any) => (
                                <div key={day.label} className={`snapshot-day ${day.isToday ? 'is-today' : ''}`} style={{height: '180px', display: 'flex', flexDirection: 'column'}}>
                                    <span className="s-day-name">{day.label}</span>
                                    <span className="s-day-num">{day.day}</span>
                                    <div className="s-day-events" style={{flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '8px'}}>
                                        {day.inspections.map((i: Order) => (
                                            <div key={i.id} className="mini-inspection-card" onClick={(e) => { e.stopPropagation(); setSelectedOrder(i); }} style={{fontSize: '0.65rem', background: 'var(--accent-glow)', color: 'var(--accent)', padding: '4px', borderRadius: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: 600, textAlign: 'left', cursor: 'pointer'}}>
                                                {i.address.split(' ')[0]} {i.address.split(' ')[1]}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
                <div className="dash-right">
                    <section className="section-card">
                        <h3>Revenue Trends</h3>
                        <RevenueLineChart data={finAnalytics.monthlyData} maxRev={finAnalytics.maxRev} />
                    </section>
                </div>
            </div>
        </div>
    );
};

export default DashboardView;
