
import React from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '../components/Icons';
import { Order } from '../types';
import { DAYS_OF_WEEK_SHORT } from '../constants';

interface CalendarViewProps {
    calendarPivotDate: Date;
    calendarDays: Date[];
    orders: Order[];
    navigateCalendar: (direction: 'prev' | 'next' | 'today') => void;
    setSelectedOrder: (order: Order | null) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({
    calendarPivotDate,
    calendarDays,
    orders,
    navigateCalendar,
    setSelectedOrder
}) => {
    const formatDateForId = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    return (
        <div className="view-container animate-fade">
            <header className="view-header">
                <div style={{display:'flex', gap:'20px', alignItems:'center'}}>
                    <div>
                        <h1>Calendar</h1>
                        <p>{calendarPivotDate.toLocaleDateString('default', {month:'long', year:'numeric'})}</p>
                    </div>
                    <div style={{display:'flex', gap:'8px'}}>
                        <button className="submit-btn" style={{width:'auto', padding:'8px 12px', marginTop:0}} onClick={() => navigateCalendar('prev')}><ChevronLeftIcon /></button>
                        <button className="submit-btn" style={{width:'auto', padding:'8px 12px', marginTop:0}} onClick={() => navigateCalendar('today')}>Today</button>
                        <button className="submit-btn" style={{width:'auto', padding:'8px 12px', marginTop:0}} onClick={() => navigateCalendar('next')}><ChevronRightIcon /></button>
                    </div>
                </div>
            </header>
            <div className="calendar-grid">
                {DAYS_OF_WEEK_SHORT.map(d => <div key={d} className="calendar-weekday-header">{d}</div>)}
                {calendarDays.map((date, i) => {
                    const dateKey = formatDateForId(date);
                    const dayOrders = orders.filter(o => o.inspectionDate === dateKey && o.status !== 'cancelled');
                    return (
                        <div key={i} className={`calendar-day-cell ${date.getMonth() !== calendarPivotDate.getMonth() ? 'other-month' : ''} ${dateKey === new Date().toISOString().split('T')[0] ? 'is-today' : ''}`}>
                            <span className="day-number">{date.getDate()}</span>
                            <div className="calendar-events-wrapper">
                                {dayOrders.map(o => (
                                    <div key={o.id} className="cal-event-card" onClick={() => setSelectedOrder(o)}>
                                        <div className="cal-title">{o.address.split(',')[0]}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default CalendarView;
