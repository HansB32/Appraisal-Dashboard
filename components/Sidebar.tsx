
import React from 'react';
import { 
    DashboardIcon, OrdersIcon, CalendarIcon, 
    FinancialsIcon, ARIcon, ClientsIcon, 
    UserIcon 
} from './Icons';
import { ViewMode } from '../types';

interface SidebarProps {
    view: ViewMode;
    setView: (view: ViewMode) => void;
    isOpen?: boolean;
    onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ view, setView, isOpen, onClose }) => {
    const handleNav = (v: ViewMode) => {
        setView(v);
        if (onClose) onClose();
    };

    return (
        <nav className={`sidebar ${isOpen ? 'open' : ''}`}>
            <div className="logo">AppraiserPro</div>
            <div className="nav-items">
                <button className={view === 'dashboard' ? 'active' : ''} onClick={() => handleNav('dashboard')}><DashboardIcon /> Dashboard</button>
                <button className={view === 'orders' ? 'active' : ''} onClick={() => handleNav('orders')}><OrdersIcon /> Orders</button>
                <button className={view === 'calendar' ? 'active' : ''} onClick={() => handleNav('calendar')}><CalendarIcon /> Calendar</button>
                <button className={view === 'financials' ? 'active' : ''} onClick={() => handleNav('financials')}><FinancialsIcon /> Financials</button>
                <button className={view === 'ar' ? 'active' : ''} onClick={() => handleNav('ar')}><ARIcon /> A/R Management</button>
                <button className={view === 'clients' ? 'active' : ''} onClick={() => handleNav('clients')}><ClientsIcon /> Client Partners</button>
            </div>
            
            <div className="sidebar-footer" style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button className={`add-order-btn ${view === 'profile' ? 'active' : ''}`} onClick={() => handleNav('profile')} style={{ background: view === 'profile' ? 'var(--accent-glow)' : '', color: view === 'profile' ? 'var(--accent)' : '' }}>
                    <UserIcon /> My Profile
                </button>
            </div>
        </nav>
    );
};

export default Sidebar;
