
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { SearchIcon, ListIcon, GridIcon, PlusIcon, CalendarIcon } from '../components/Icons';
import { Order, OrderStatus } from '../types';
import { MONTHS_FULL } from '../constants';

interface OrdersViewProps {
    ordersViewMode: 'list' | 'board';
    setOrdersViewMode: (mode: 'list' | 'board') => void;
    searchTermOrders: string;
    setSearchTermOrders: (term: string) => void;
    activeOrdersList: Order[];
    completedOrdersList: Order[];
    filteredOrders: Order[];
    completedFilterMonth: string;
    setCompletedFilterMonth: (month: string) => void;
    completedFilterYear: string;
    setCompletedFilterYear: (year: string) => void;
    completedYearOptions: number[];
    handleStatusUpdate: (id: string, status: OrderStatus) => void;
    setIsAddModalOpen: (open: boolean) => void;
    setEditingOrder: (order: Order | null) => void;
    setSelectedOrder: (order: Order | null) => void;
    openInGoogleMaps: (address: string, city: string, state: string, zip: string) => void;
    getStatusColor: (status: OrderStatus) => string;
}

// Fixed OrdersView component by completing its logic and adding a default export
const OrdersView: React.FC<OrdersViewProps> = ({
    ordersViewMode,
    setOrdersViewMode,
    searchTermOrders,
    setSearchTermOrders,
    activeOrdersList,
    completedOrdersList,
    filteredOrders,
    completedFilterMonth,
    setCompletedFilterMonth,
    completedFilterYear,
    setCompletedFilterYear,
    completedYearOptions,
    handleStatusUpdate,
    setIsAddModalOpen,
    setEditingOrder,
    setSelectedOrder,
    openInGoogleMaps,
    getStatusColor
}) => {
    const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');

    // Helper to check if a date is "soon" (within 2 days)
    const isUrgent = (dateStr: string) => {
        if (!dateStr) return false;
        const today = new Date();
        const due = new Date(dateStr);
        const diff = due.getTime() - today.getTime();
        return diff < (48 * 60 * 60 * 1000) && diff > 0;
    };

    return (
        <div className="view-container animate-fade">
            <header className="view-header" style={{ marginBottom: '24px' }}>
                <div>
                    <h1>Orders & Workflow</h1>
                    <p>Track production, manage deadlines, and organize your files.</p>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div className="search-input-wrapper">
                        <SearchIcon />
                        <input 
                            placeholder="Search by address, client, borrower..." 
                            value={searchTermOrders} 
                            onChange={e => setSearchTermOrders(e.target.value)} 
                        />
                    </div>
                    <button className="submit-btn" style={{ width: 'auto', marginTop: 0, padding: '10px 16px' }} onClick={() => { setEditingOrder(null); setIsAddModalOpen(true); }}>
                        <PlusIcon /> New Order
                    </button>
                </div>
            </header>

            <div className="orders-sub-nav">
                <div className="tabs-left">
                    <button 
                        className={`sub-tab ${activeTab === 'active' ? 'active' : ''}`} 
                        onClick={() => setActiveTab('active')}
                    >
                        Active Assignments
                        <span className="count-badge">{activeOrdersList.length}</span>
                    </button>
                    <button 
                        className={`sub-tab ${activeTab === 'completed' ? 'active' : ''}`} 
                        onClick={() => setActiveTab('completed')}
                    >
                        Archive / Completed
                        <span className="count-badge">{completedOrdersList.length}</span>
                    </button>
                </div>
                
                {activeTab === 'active' && (
                    <div className="view-toggle-pill">
                        <button className={ordersViewMode === 'list' ? 'active' : ''} onClick={() => setOrdersViewMode('list')} title="List View"><ListIcon /></button>
                        <button className={ordersViewMode === 'board' ? 'active' : ''} onClick={() => setOrdersViewMode('board')} title="Kanban Board"><GridIcon /></button>
                    </div>
                )}
            </div>

            {activeTab === 'active' ? (
                ordersViewMode === 'list' ? (
                    <div className="section-card no-padding" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', overflow: 'hidden' }}>
                        <div className="table-container">
                            <table className="pro-table elegant">
                                <thead>
                                    <tr>
                                        <th style={{ width: '120px' }}>Status</th>
                                        <th>Subject Property</th>
                                        <th>Client & Lender</th>
                                        <th>Borrower</th>
                                        <th>Workflow</th>
                                        <th style={{ textAlign: 'right' }}>Fee</th>
                                        <th style={{ textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {activeOrdersList.length === 0 ? (
                                        <tr><td colSpan={7} style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>No active orders matching your search.</td></tr>
                                    ) : (
                                        activeOrdersList.map(o => (
                                            <tr key={o.id} className={o.priority === 'rush' ? 'rush-row' : ''}>
                                                <td>
                                                    <select 
                                                        className="status-select-pill" 
                                                        value={o.status} 
                                                        onChange={(e) => handleStatusUpdate(o.id, e.target.value as OrderStatus)} 
                                                        style={{ backgroundColor: getStatusColor(o.status), border: 'none', color: '#fff' }}
                                                    >
                                                        <option value="pending">Pending</option>
                                                        <option value="scheduled">Scheduled</option>
                                                        <option value="completed">Completed</option>
                                                        <option value="on-hold">On-Hold</option>
                                                        <option value="cancelled">Cancelled</option>
                                                    </select>
                                                </td>
                                                <td>
                                                    <div className="property-cell">
                                                        <button className="addr-main" onClick={() => openInGoogleMaps(o.address, o.city, o.state || '', o.zipCode || '')}>{o.address}</button>
                                                        <div className="addr-sub">{o.city}, {o.state}</div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="client-lender-cell">
                                                        <div style={{ fontWeight: 600 }}>{o.client}</div>
                                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{o.lender}</div>
                                                    </div>
                                                </td>
                                                <td>{o.borrowerFirst} {o.borrowerLast}</td>
                                                <td>
                                                    <div className="workflow-cell">
                                                        <div style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                            <CalendarIcon /> {o.inspectionDate || 'TBD'}
                                                        </div>
                                                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: isUrgent(o.dueDate) ? 'var(--danger)' : 'inherit' }}>
                                                            Due: {o.dueDate}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td style={{ textAlign: 'right', fontWeight: 700 }}>${o.fee}</td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                        <button className="text-link" onClick={() => setSelectedOrder(o)}>Details</button>
                                                        <button className="text-link" onClick={() => { setEditingOrder(o); setIsAddModalOpen(true); }}>Edit</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="kanban-board">
                        {['pending', 'scheduled', 'on-hold'].map(status => (
                            <div key={status} className="kanban-column">
                                <div className="kanban-column-header">
                                    <h3 style={{ textTransform: 'capitalize' }}>{status}</h3>
                                    <span className="count-pill">{activeOrdersList.filter(o => o.status === status).length}</span>
                                </div>
                                <div className="kanban-cards">
                                    {activeOrdersList.filter(o => o.status === status).map(o => (
                                        <div key={o.id} className="kanban-card" onClick={() => setSelectedOrder(o)}>
                                            <div className="card-priority" style={{ background: o.priority === 'rush' ? 'var(--danger)' : 'var(--accent)' }}></div>
                                            <div className="card-address">{o.address}</div>
                                            <div className="card-client">{o.client}</div>
                                            <div className="card-footer">
                                                <span>{o.dueDate}</span>
                                                <span className="card-fee">${o.fee}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )
            ) : (
                <div className="section-card">
                    <div className="filter-bar mb-24" style={{ display: 'flex', gap: '12px' }}>
                        <select value={completedFilterYear} onChange={e => setCompletedFilterYear(e.target.value)} style={{ padding: '8px', borderRadius: '4px', background: 'var(--bg-input)', color: 'var(--text-main)', border: '1px solid var(--border-color)' }}>
                            <option value="all">All Years</option>
                            {completedYearOptions.map(y => <option key={y} value={y.toString()}>{y}</option>)}
                        </select>
                        <select value={completedFilterMonth} onChange={e => setCompletedFilterMonth(e.target.value)} style={{ padding: '8px', borderRadius: '4px', background: 'var(--bg-input)', color: 'var(--text-main)', border: '1px solid var(--border-color)' }}>
                            <option value="all">All Months</option>
                            {MONTHS_FULL.map((m, i) => <option key={m} value={i.toString()}>{m}</option>)}
                        </select>
                    </div>
                    <div className="table-container">
                        <table className="pro-table">
                            <thead>
                                <tr>
                                    <th>Delivered</th>
                                    <th>Subject Property</th>
                                    <th>Client</th>
                                    <th>Fee</th>
                                    <th>Payment</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {completedOrdersList.map(o => (
                                    <tr key={o.id}>
                                        <td>{o.completionDate}</td>
                                        <td>{o.address}</td>
                                        <td>{o.client}</td>
                                        <td className="fee-cell">${o.fee}</td>
                                        <td>
                                            {o.isPaid ? (
                                                <span className="status-pill success" style={{ background: 'var(--success-glow)', color: 'var(--success)', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 600 }}>Paid</span>
                                            ) : (
                                                <span className="status-pill warning" style={{ background: 'var(--warning-glow)', color: 'var(--warning)', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 600 }}>Unpaid</span>
                                            )}
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            <button className="text-link" onClick={() => setSelectedOrder(o)}>Details</button>
                                        </td>
                                    </tr>
                                ))}
                                {completedOrdersList.length === 0 && (
                                    <tr><td colSpan={6} style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>No archived orders found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrdersView;
