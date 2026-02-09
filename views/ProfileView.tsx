
import React, { useState } from 'react';
import { UserIcon, MailIcon, PhoneIcon, MapPinIcon, LockIcon, CheckCircleIcon, SunIcon, MoonIcon, SettingsIcon } from '../components/Icons';
import { BusinessProfile } from '../types';

interface ProfileViewProps {
    profile: BusinessProfile;
    onSave: (updatedProfile: BusinessProfile) => void;
    getComplianceStatus: (dateStr?: string) => string;
    theme: 'dark' | 'light';
    toggleTheme: () => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ profile, onSave, getComplianceStatus, theme, toggleTheme }) => {
    const [formData, setFormData] = useState<BusinessProfile>({ ...profile });
    const [isSaved, setIsSaved] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setIsSaved(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
    };

    const licStatus = getComplianceStatus(formData.licenseExpiration);
    const eoStatus = getComplianceStatus(formData.eoExpiration);

    return (
        <div className="view-container animate-fade">
            <header className="view-header">
                <div>
                    <h1>My Professional Profile</h1>
                    <p>Manage your business identity and credentials</p>
                </div>
                {isSaved && (
                    <div style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                        <CheckCircleIcon /> Profile Updated
                    </div>
                )}
            </header>

            <form onSubmit={handleSubmit}>
                <div className="dashboard-main-grid">
                    <div className="dash-left" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        <section className="section-card">
                            <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <UserIcon /> Business Identity
                            </h3>
                            <div className="modal-grid-3">
                                <div className="form-group span-2">
                                    <label className="input-label">Appraiser Full Name</label>
                                    <input name="appraiserName" value={formData.appraiserName} onChange={handleChange} required />
                                </div>
                                <div className="form-group">
                                    <label className="input-label">Company Name</label>
                                    <input name="companyName" value={formData.companyName} onChange={handleChange} required />
                                </div>
                            </div>
                        </section>

                        <section className="section-card">
                            <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <LockIcon /> Professional Credentials
                            </h3>
                            <div className="modal-grid-3">
                                <div className="form-group">
                                    <label className="input-label">License Number</label>
                                    <input name="licenseNumber" value={formData.licenseNumber} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label className="input-label">License State</label>
                                    <input name="licenseState" value={formData.licenseState} onChange={handleChange} maxLength={2} />
                                </div>
                                <div className="form-group">
                                    <label className="input-label">License Expiration</label>
                                    <input 
                                        type="date" 
                                        name="licenseExpiration" 
                                        value={formData.licenseExpiration} 
                                        onChange={handleChange}
                                        style={{ borderColor: licStatus === 'expired' ? 'var(--danger)' : licStatus === 'warning' ? 'var(--warning)' : 'var(--border-color)' }}
                                    />
                                </div>
                            </div>
                            <div className="modal-grid-3" style={{ marginTop: '20px' }}>
                                <div className="form-group">
                                    <label className="input-label">E&O Provider</label>
                                    <input name="eoProvider" value={formData.eoProvider} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label className="input-label">Policy Number</label>
                                    <input name="eoPolicyNumber" value={formData.eoPolicyNumber} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label className="input-label">E&O Expiration</label>
                                    <input 
                                        type="date" 
                                        name="eoExpiration" 
                                        value={formData.eoExpiration} 
                                        onChange={handleChange}
                                        style={{ borderColor: eoStatus === 'expired' ? 'var(--danger)' : eoStatus === 'warning' ? 'var(--warning)' : 'var(--border-color)' }}
                                    />
                                </div>
                            </div>
                        </section>

                        <section className="section-card">
                            <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <MapPinIcon /> Contact Information
                            </h3>
                            <div className="form-group mb-24">
                                <label className="input-label">Office Address</label>
                                <input name="address" value={formData.address} onChange={handleChange} />
                            </div>
                            <div className="grid-2-col">
                                <div className="form-group">
                                    <label className="input-label">Business Phone</label>
                                    <div style={{ position: 'relative' }}>
                                        <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}><PhoneIcon /></div>
                                        <input name="phone" value={formData.phone} onChange={handleChange} style={{ paddingLeft: '40px' }} />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="input-label">Business Email</label>
                                    <div style={{ position: 'relative' }}>
                                        <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}><MailIcon /></div>
                                        <input name="email" value={formData.email} onChange={handleChange} style={{ paddingLeft: '40px' }} />
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>

                    <div className="dash-right" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        <section className="section-card">
                            <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <SettingsIcon /> Appearance Settings
                            </h3>
                            <div className="form-group">
                                <label className="input-label">Application Theme</label>
                                <button 
                                    type="button" 
                                    className="add-order-btn theme-toggle" 
                                    onClick={toggleTheme} 
                                    style={{ 
                                        width: '100%', 
                                        justifyContent: 'center', 
                                        background: 'var(--bg-input)', 
                                        color: 'var(--text-main)',
                                        border: '1px solid var(--border-color)',
                                        marginTop: '4px'
                                    }}
                                >
                                    {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
                                    Switch to {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                                </button>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                                    Currently using {theme === 'dark' ? 'Dark' : 'Light'} interface.
                                </p>
                            </div>
                        </section>

                        <section className="section-card">
                            <h3 style={{ marginBottom: '20px' }}>Cloud Integrations</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
                                Securely store your API keys for automated file syncing to cloud storage providers.
                            </p>
                            <div className="form-group mb-24">
                                <label className="input-label">Dropbox API Key</label>
                                <input type="password" name="dropboxKey" value={formData.dropboxKey} onChange={handleChange} placeholder="••••••••••••••••" />
                            </div>
                            <div className="form-group">
                                <label className="input-label">OneDrive Client ID</label>
                                <input type="password" name="microsoftKey" value={formData.microsoftKey} onChange={handleChange} placeholder="••••••••••••••••" />
                            </div>
                            
                            <div style={{ marginTop: '40px' }}>
                                <button type="submit" className="submit-btn" style={{ margin: 0 }}>
                                    Save Profile Changes
                                </button>
                            </div>
                        </section>
                        
                        <div className="section-card" style={{ background: 'var(--bg-input)' }}>
                            <h4 style={{ margin: '0 0 12px 0', fontSize: '0.9rem' }}>Account Status</h4>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                                <span>Plan Type:</span>
                                <span style={{ color: 'var(--accent)', fontWeight: 600 }}>Pro Enterprise</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                                <span>Compliance:</span>
                                <span style={{ color: (licStatus === 'good' && eoStatus === 'good') ? 'var(--success)' : 'var(--warning)', fontWeight: 600 }}>
                                    {(licStatus === 'good' && eoStatus === 'good') ? 'Verified' : 'Action Required'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default ProfileView;
