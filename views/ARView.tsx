
import React from 'react';
import { SearchIcon, UploadIcon, MailIcon, CheckCircleIcon } from '../components/Icons';
import { Order } from '../types';

interface ARViewProps {
    arOrders: any[];
    arAgingBuckets: any;
    searchTermAR: string;
    setSearchTermAR: (term: string) => void;
    handleMarkPaid: (id: string) => void;
}

const ARView: React.FC<ARViewProps> = ({
    arOrders,
    arAgingBuckets,
    searchTermAR,
    setSearchTermAR,
    handleMarkPaid
}) => {
    return (
        <div className="view-container animate-fade">
            <header className="view-header">
                <div>
                    <h1>A/R Management</h1>
                    <p>Track outstanding payments and collection status</p>
                </div>
                <div className="header-actions">
                    <div className="search-input-wrapper">
                        <SearchIcon />
                        <input placeholder="Search client or invoice..." value={searchTermAR} onChange={e => setSearchTermAR(e.target.value)} />
                    </div>
                    <button className="submit-btn" style={{width:'auto', marginTop:0, background:'var(--bg-input)', color:'var(--text-main)', border:'1px solid var(--border-color)'}}>
                        <UploadIcon /> Export CSV
                    </button>
                </div>
            </header>
            <div className="ar-summary-grid mb-32" style={{display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px'}}>
                <div className="ar-bucket-card highlight"><label>Total Receivable</label><div className="val">${arAgingBuckets.total.toLocaleString()}</div><div className="sub">{arOrders.length} Invoices</div></div>
                <div className="ar-bucket-card"><label>0-30 Days</label><div className="val">${arAgingBuckets.current.amount.toLocaleString()}</div><div className="sub">{arAgingBuckets.current.count} Items</div></div>
                <div className="ar-bucket-card warning"><label>31-60 Days</label><div className="val">${arAgingBuckets.thirty.amount.toLocaleString()}</div><div className="sub">{arAgingBuckets.thirty.count} Items</div></div>
                <div className="ar-bucket-card alert"><label>61-90 Days</label><div className="val">${arAgingBuckets.sixty.amount.toLocaleString()}</div><div className="sub">{arAgingBuckets.sixty.count} Items</div></div>
                <div className="ar-bucket-card delinquent"><label>91+ Days</label><div className="val">${arAgingBuckets.ninety.amount.toLocaleString()}</div><div className="sub">{arAgingBuckets.ninety.count} Items</div></div>
            </div>
            <section className="section-card">
                <div className="table-container">
                    <table className="pro-table">
                        <thead>
                            <tr>
                                <th>Status</th>
                                <th>Invoice #</th>
                                <th>Client</th>
                                <th>Delivered</th>
                                <th>Age</th>
                                <th>Amount</th>
                                <th style={{textAlign:'right'}}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {arOrders.map(o => (
                                <tr key={o.id}>
                                    <td><span className={`aging-pill ${o.daysOutstanding! > 90 ? 'aging-tier-90' : o.daysOutstanding! > 60 ? 'aging-tier-60' : o.daysOutstanding! > 30 ? 'aging-tier-30' : 'aging-tier-0'}`}>{o.daysOutstanding! > 90 ? 'Delinquent' : o.daysOutstanding! > 30 ? o.daysOutstanding! + ' Days' : 'Current'}</span></td>
                                    <td className="id-cell">{o.customOrderNumber}</td>
                                    <td><div style={{display:'flex', flexDirection:'column'}}><span style={{fontWeight:600}}>{o.client}</span><span style={{fontSize:'0.75rem', color:'var(--text-muted)'}}>{o.address}</span></div></td>
                                    <td>{o.completionDate}</td>
                                    <td><span style={{fontWeight:700, color: o.daysOutstanding! > 60 ? 'var(--danger)' : 'inherit'}}>{o.daysOutstanding} Days</span></td>
                                    <td className="fee-cell">${o.fee.toLocaleString()}</td>
                                    <td style={{textAlign:'right'}}>
                                        <div style={{display:'flex', gap:'8px', justifyContent:'flex-end'}}>
                                            <button className="text-link" title="Send Reminder Email" onClick={() => alert('Sending reminder to ' + o.client)}><MailIcon /></button>
                                            <button className="submit-btn" style={{width:'auto', padding:'6px 12px', marginTop:0, fontSize:'0.75rem'}} onClick={() => handleMarkPaid(o.id)}>Mark Paid</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {arOrders.length === 0 && (
                                <tr><td colSpan={7} style={{textAlign:'center', padding:'48px', color:'var(--text-muted)'}}><CheckCircleIcon /> All invoices are currently paid up.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};

export default ARView;
