
import React from 'react';
import { Order } from '../types';
import { MapPinIcon } from './Icons';

interface OrderDetailsModalProps {
    order: Order;
    onClose: () => void;
    onEdit: (order: Order) => void;
    openInGoogleMaps: (address: string, city: string, state: string, zip: string) => void;
    getStatusColor: (status: any) => string;
}

const OrderDetailsModal: React.FC<OrderDetailsModalProps> = ({ 
    order, 
    onClose, 
    onEdit, 
    openInGoogleMaps, 
    getStatusColor 
}) => {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content wide animate-fade" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <div>
                        <h2 style={{ margin: 0 }}>Assignment Details</h2>
                        <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>File: {order.customOrderNumber}</p>
                    </div>
                    <button className="close-x" onClick={onClose}>&times;</button>
                </div>
                
                <div className="grid-2-col" style={{ gap: '32px' }}>
                    <div>
                        <h4 style={{ color: 'var(--accent)', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em', marginBottom: '12px' }}>Property Information</h4>
                        <div style={{ background: 'var(--bg-input)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '16px' }}>
                                <MapPinIcon />
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: '1.1rem' }}>{order.address}</div>
                                    <div style={{ color: 'var(--text-secondary)' }}>{order.city}, {order.state} {order.zipCode}</div>
                                    <button className="text-link" style={{ marginTop: '8px' }} onClick={() => openInGoogleMaps(order.address, order.city, order.state || '', order.zipCode || '')}>
                                        Get Directions
                                    </button>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.9rem' }}>
                                <div><span style={{ color: 'var(--text-muted)' }}>Borrower:</span><br/>{order.borrowerFirst} {order.borrowerLast}</div>
                                <div><span style={{ color: 'var(--text-muted)' }}>Loan Type:</span><br/>{order.loanType}</div>
                            </div>
                        </div>

                        <h4 style={{ color: 'var(--accent)', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em', margin: '24px 0 12px 0' }}>Assignment Logic</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <div style={{ background: 'var(--bg-input)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>FEE</div>
                                <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>${order.fee}</div>
                            </div>
                            <div style={{ background: 'var(--bg-input)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>FORM</div>
                                <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{order.formTypes}</div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 style={{ color: 'var(--accent)', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em', marginBottom: '12px' }}>Production Status</h4>
                        <div style={{ background: 'var(--bg-input)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                                <span>Status</span>
                                <span className="aging-pill aging-tier-0" style={{ background: getStatusColor(order.status), color: 'white' }}>{order.status}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '0.9rem' }}>
                                <span style={{ color: 'var(--text-muted)' }}>Inspection:</span>
                                <span>{order.inspectionDate || 'Not Scheduled'}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '0.9rem' }}>
                                <span style={{ color: 'var(--text-muted)' }}>Due Date:</span>
                                <span style={{ fontWeight: 600 }}>{order.dueDate}</span>
                            </div>
                        </div>

                        <h4 style={{ color: 'var(--accent)', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em', margin: '24px 0 12px 0' }}>Notes</h4>
                        <div style={{ background: 'var(--bg-input)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', minHeight: '100px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            {order.notes || 'No notes entered for this file.'}
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: '32px', display: 'flex', gap: '12px', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
                    <button className="submit-btn" style={{ flex: 1, margin: 0 }} onClick={onClose}>Done</button>
                    <button className="submit-btn" style={{ flex: 1, margin: 0, background: 'var(--bg-input)', color: 'var(--text-main)', border: '1px solid var(--border-color)' }} onClick={() => onEdit(order)}>Edit File</button>
                </div>
            </div>
        </div>
    );
};

export default OrderDetailsModal;
