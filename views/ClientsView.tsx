
import React, { useState } from 'react';
import { PlusIcon, SearchIcon, UserIcon, MailIcon, PhoneIcon, GlobeIcon, LockIcon, EyeIcon, EyeOffIcon, CheckCircleIcon } from '../components/Icons';
import { ClientInfo } from '../types';

interface ClientsViewProps {
    filteredClients: ClientInfo[];
    activeClientTab: 'amc' | 'lender';
    setActiveClientTab: (tab: 'amc' | 'lender') => void;
    searchTermClients: string;
    setSearchTermClients: (term: string) => void;
    handleAddClient: () => void;
    handleEditClient: (client: ClientInfo) => void;
    handleSyncClientCompliance: (clientId: string) => void;
    getComplianceStatus: (dateStr?: string) => string;
}

const ClientsView: React.FC<ClientsViewProps> = ({
    filteredClients,
    activeClientTab,
    setActiveClientTab,
    searchTermClients,
    setSearchTermClients,
    handleAddClient,
    handleEditClient,
    handleSyncClientCompliance,
    getComplianceStatus
}) => {
    const [visibleCredentials, setVisibleCredentials] = useState<Record<string, boolean>>({});

    const toggleCredentials = (id: string) => {
        setVisibleCredentials(prev => ({ ...prev, [id]: !prev[id] }));
    };

    return (
        <div className="view-container animate-fade">
            <header className="view-header">
                <div>
                    <h1>Client Partners</h1>
                    <p>Manage your direct lenders and AMC relationships</p>
                </div>
                <button className="submit-btn" style={{ width: 'auto', marginTop: 0, padding: '10px 20px' }} onClick={handleAddClient}>
                    <PlusIcon /> New {activeClientTab === 'amc' ? 'Client' : 'Lender'}
                </button>
            </header>

            <div className="orders-sub-nav">
                <div className="tabs-left">
                    <button 
                        className={`sub-tab ${activeClientTab === 'amc' ? 'active' : ''}`} 
                        onClick={() => setActiveClientTab('amc')}
                    >
                        AMCs / Portals
                    </button>
                    <button 
                        className={`sub-tab ${activeClientTab === 'lender' ? 'active' : ''}`} 
                        onClick={() => setActiveClientTab('lender')}
                    >
                        Direct Lenders
                    </button>
                </div>
                <div className="search-input-wrapper">
                    <SearchIcon />
                    <input placeholder="Search partners..." value={searchTermClients} onChange={e => setSearchTermClients(e.target.value)} />
                </div>
            </div>

            <div className="client-grid-v4">
                {filteredClients.map(c => {
                    const eoStat = getComplianceStatus(c.eoExpiration);
                    const licStat = getComplianceStatus(c.licenseExpiration);
                    
                    return (
                        <div key={c.id} className="client-card-v4 animate-fade">
                            <div className="client-card-left">
                                {/* Header Section */}
                                <div className="c-header">
                                    <div className="c-avatar-wrap">
                                        <div className="c-avatar">{c.name.substring(0, 1)}</div>
                                        <div className="c-type-badge">{activeClientTab.toUpperCase()}</div>
                                    </div>
                                    <div className="c-title-area">
                                        <h3>{c.name}</h3>
                                        <button className="c-edit-btn" onClick={() => handleEditClient(c)}>Edit</button>
                                    </div>
                                </div>

                                {/* Contact Module */}
                                <div className="c-section contact-module">
                                    <div className="c-section-label">PRIMARY CONTACT</div>
                                    <div className="c-contact-grid">
                                        <div className="c-contact-item">
                                            <UserIcon />
                                            <span>{c.contactName || 'No contact assigned'}</span>
                                        </div>
                                        <div className="c-contact-item">
                                            <MailIcon />
                                            <span className="truncate">{c.contactEmail || 'No email provided'}</span>
                                        </div>
                                        <div className="c-contact-item">
                                            <PhoneIcon />
                                            <span>{c.contactPhone || 'No phone on file'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Stacked Tiles */}
                            <div className="client-card-right">
                                {/* Access Tile */}
                                <div className="c-tile access-tile">
                                    <div className="c-tile-header">
                                        <span className="tile-title"><LockIcon /> ACCESS</span>
                                        {c.loginUrl && (
                                            <a href={c.loginUrl} target="_blank" rel="noopener noreferrer" className="portal-btn" title="Open Portal">
                                                <GlobeIcon />
                                            </a>
                                        )}
                                    </div>
                                    <div className="c-tile-content">
                                        {c.username ? (
                                            <div className="credentials-block">
                                                <div className="cred-row">
                                                    <span className="lbl">U:</span>
                                                    <span className="val">{visibleCredentials[c.id] ? c.username : '••••••••'}</span>
                                                </div>
                                                <div className="cred-row">
                                                    <span className="lbl">P:</span>
                                                    <span className="val">{visibleCredentials[c.id] ? c.password : '••••••••'}</span>
                                                </div>
                                                <button className="cred-toggle" onClick={() => toggleCredentials(c.id)}>
                                                    {visibleCredentials[c.id] ? <EyeOffIcon /> : <EyeIcon />}
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="tile-empty">No credentials saved</div>
                                        )}
                                    </div>
                                </div>

                                {/* Compliance Tile */}
                                <div className="c-tile compliance-tile">
                                    <div className="c-tile-header">
                                        <span className="tile-title"><CheckCircleIcon /> COMPLIANCE</span>
                                        <button className="sync-btn" onClick={() => handleSyncClientCompliance(c.id)}>Sync</button>
                                    </div>
                                    <div className="c-tile-content">
                                        <div className="comp-row">
                                            <span className="lbl">E&O:</span>
                                            <span className={`status-text ${eoStat}`}>{c.eoExpiration || 'N/A'}</span>
                                        </div>
                                        <div className="comp-row">
                                            <span className="lbl">LIC:</span>
                                            <span className={`status-text ${licStat}`}>{c.licenseExpiration || 'N/A'}</span>
                                        </div>
                                        <div className="comp-indicator-bar">
                                            <div className={`comp-dot ${eoStat}`} title="E&O"></div>
                                            <div className={`comp-dot ${licStat}`} title="License"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
                {filteredClients.length === 0 && (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>
                        <SearchIcon />
                        <p style={{ marginTop: '12px' }}>No client partners found matching "{searchTermClients}"</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ClientsView;
