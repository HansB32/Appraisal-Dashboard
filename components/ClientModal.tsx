
import React, { useState, useEffect } from 'react';
import { ClientInfo } from '../types';
import { EyeIcon, EyeOffIcon } from './Icons';

interface ClientModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (client: ClientInfo) => void;
    editingClient: ClientInfo | null;
    initialType?: 'amc' | 'lender';
}

const ClientModal: React.FC<ClientModalProps> = ({ 
    isOpen, 
    onClose, 
    onSave, 
    editingClient,
    initialType = 'amc'
}) => {
    const [form, setForm] = useState<Partial<ClientInfo>>({
        name: '',
        clientType: initialType,
        loginUrl: '',
        username: '',
        password: '',
        contactName: '',
        contactPhone: '',
        contactEmail: '',
        eoExpiration: '',
        licenseExpiration: ''
    });

    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (editingClient) {
            setForm({ ...editingClient });
        } else {
            setForm({
                name: '',
                clientType: initialType,
                loginUrl: '',
                username: '',
                password: '',
                contactName: '',
                contactPhone: '',
                contactEmail: '',
                eoExpiration: '',
                licenseExpiration: ''
            });
        }
    }, [editingClient, isOpen, initialType]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(form as ClientInfo);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content wide animate-fade" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{editingClient ? 'Edit' : 'New'} Partner</h2>
                    <button className="close-x" onClick={onClose}>&times;</button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="modal-grid-3">
                        <div className="form-group span-2">
                            <label className="input-label">Company Name</label>
                            <input value={form.name || ''} onChange={e => setForm({...form, name: e.target.value})} required placeholder="Apex Valuation" />
                        </div>
                        <div className="form-group">
                            <label className="input-label">Type</label>
                            <select value={form.clientType} onChange={e => setForm({...form, clientType: e.target.value as any})}>
                                <option value="amc">AMC</option>
                                <option value="lender">Lender</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group mt-24">
                        <label className="input-label">Portal Login URL</label>
                        <input value={form.loginUrl || ''} onChange={e => setForm({...form, loginUrl: e.target.value})} placeholder="https://..." />
                    </div>

                    <h4 style={{ color: 'var(--accent)', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em', margin: '24px 0 12px 0' }}>Credentials</h4>
                    <div className="modal-grid-3">
                        <div className="form-group span-2">
                            <label className="input-label">Username / Email</label>
                            <input value={form.username || ''} onChange={e => setForm({...form, username: e.target.value})} placeholder="my@email.com" />
                        </div>
                        <div className="form-group">
                            <label className="input-label">Password</label>
                            <div style={{ position: 'relative' }}>
                                <input 
                                    type={showPassword ? 'text' : 'password'} 
                                    value={form.password || ''} 
                                    onChange={e => setForm({...form, password: e.target.value})} 
                                    placeholder="••••••••"
                                    style={{ paddingRight: '40px' }}
                                />
                                <button 
                                    type="button" 
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}
                                >
                                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                                </button>
                            </div>
                        </div>
                    </div>

                    <h4 style={{ color: 'var(--accent)', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em', margin: '24px 0 12px 0' }}>Primary Contact</h4>
                    <div className="modal-grid-3">
                        <div className="form-group">
                            <label className="input-label">Contact Name</label>
                            <input value={form.contactName || ''} onChange={e => setForm({...form, contactName: e.target.value})} placeholder="Jane Smith" />
                        </div>
                        <div className="form-group">
                            <label className="input-label">Phone</label>
                            <input value={form.contactPhone || ''} onChange={e => setForm({...form, contactPhone: e.target.value})} placeholder="(555) 000-0000" />
                        </div>
                        <div className="form-group">
                            <label className="input-label">Email</label>
                            <input value={form.contactEmail || ''} onChange={e => setForm({...form, contactEmail: e.target.value})} placeholder="contact@client.com" />
                        </div>
                    </div>

                    <h4 style={{ color: 'var(--accent)', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em', margin: '24px 0 12px 0' }}>Compliance Tracking</h4>
                    <div className="modal-grid-3">
                        <div className="form-group">
                            <label className="input-label">E&O Expiration</label>
                            <input type="date" value={form.eoExpiration || ''} onChange={e => setForm({...form, eoExpiration: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label className="input-label">License Expiration</label>
                            <input type="date" value={form.licenseExpiration || ''} onChange={e => setForm({...form, licenseExpiration: e.target.value})} />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
                        <button type="button" className="add-order-btn theme-toggle" onClick={onClose} style={{ flex: 1, background: 'var(--bg-card)' }}>Cancel</button>
                        <button type="submit" className="submit-btn" style={{ flex: 2, marginTop: 0 }}>
                            {editingClient ? 'Update Partner' : 'Create Partner'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ClientModal;
