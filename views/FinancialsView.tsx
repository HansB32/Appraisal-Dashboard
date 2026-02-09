
import React from 'react';
import { UploadIcon, PlusIcon } from '../components/Icons';
import RevenueLineChart from '../components/RevenueLineChart';
import { DonutChart, SimpleBarChart, StackedBarChart } from '../components/FinancialCharts';

interface FinancialsViewProps {
    finAnalytics: any;
    selectedFinYear: number;
    setSelectedFinYear: (year: number) => void;
    financialTab: 'income' | 'expense' | 'payment' | 'volume' | 'profit';
    setFinancialTab: (tab: 'income' | 'expense' | 'payment' | 'volume' | 'profit') => void;
    currentYear: number;
    setIsExpenseModalOpen: (open: boolean) => void;
    handleDeleteExpense: (id: string) => void;
}

const FinancialsView: React.FC<FinancialsViewProps> = ({
    finAnalytics,
    selectedFinYear,
    setSelectedFinYear,
    financialTab,
    setFinancialTab,
    currentYear,
    setIsExpenseModalOpen,
    handleDeleteExpense
}) => {
    return (
        <div className="view-container animate-fade">
            <header className="view-header">
                <div>
                    <h1>Financial Overview</h1>
                    <p>Control center for income, expenses, and profitability</p>
                </div>
                <div className="header-actions">
                    <select value={selectedFinYear} onChange={e => setSelectedFinYear(Number(e.target.value))} style={{ width: 'auto', padding: '10px', fontSize: '0.95rem' }}>
                        <option value={currentYear}>{currentYear}</option>
                        <option value={currentYear-1}>{currentYear-1}</option>
                    </select>
                    <button className="submit-btn" style={{width:'auto', marginTop:0, background:'var(--bg-input)', color:'var(--text-main)', border:'1px solid var(--border-color)'}}>
                        <UploadIcon /> Export Report
                    </button>
                </div>
            </header>

            <div className="fin-kpi-grid-large">
                <div className="kpi-card-lg"><label>Total Revenue</label><div className="val">${finAnalytics.totalRevenue.toLocaleString()}</div><div className="sub success">Gross Income</div></div>
                <div className="kpi-card-lg"><label>Net Income</label><div className="val">${finAnalytics.netIncome.toLocaleString()}</div><div className="sub success">After Expenses</div></div>
                <div className="kpi-card-lg"><label>Total Expenses</label><div className="val">${finAnalytics.totalExpenses.toLocaleString()}</div><div className="sub warning">Overhead Total</div></div>
                <div className="kpi-card-lg"><label>Avg Fee</label><div className="val">${Math.round(finAnalytics.avgFee)}</div><div className="sub">{finAnalytics.totalOrders} Orders</div></div>
                <div className="kpi-card-lg"><label>Avg Days to Pay</label><div className="val">{finAnalytics.avgDaysToPay}</div><div className="sub">Collection Speed</div></div>
                <div className="kpi-card-lg"><label>Collection Rate</label><div className="val">{finAnalytics.paidPercentage}%</div><div className="sub success">Paid vs Billed</div></div>
            </div>

            <div className="modal-tabs" style={{ marginBottom: '32px', marginTop: '16px' }}>
                {['income', 'expense', 'payment', 'volume', 'profit'].map(tab => (
                    <button 
                        key={tab} 
                        className={`tab-btn ${financialTab === tab ? 'active' : ''}`} 
                        onClick={() => setFinancialTab(tab as any)} 
                        style={{ fontSize: '1rem', padding: '12px 24px', textTransform: 'capitalize' }}
                    >
                        {tab === 'expense' ? 'Expense Management' : tab === 'profit' ? 'Client Profitability' : `${tab} Analysis`}
                    </button>
                ))}
            </div>

            {financialTab === 'income' && (
                <div className="animate-fade">
                    <section className="section-card mb-24">
                        <h3>Monthly Revenue Trend</h3>
                        <RevenueLineChart data={finAnalytics.monthlyData} maxRev={finAnalytics.maxRev} />
                    </section>
                    <section className="section-card">
                        <h3>Top Revenue Sources</h3>
                        <div className="table-container">
                            <table className="pro-table">
                                <thead>
                                    <tr>
                                        <th>Client</th>
                                        <th>Type</th>
                                        <th>Orders</th>
                                        <th>Avg Fee</th>
                                        <th>Total Revenue</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {finAnalytics.clientPerformance.slice(0, 10).map((c: any, i: number) => (
                                        <tr key={i}>
                                            <td style={{fontWeight:600}}>{c.name}</td>
                                            <td><span className="aging-pill aging-tier-0">{c.type === 'amc' ? 'AMC' : 'Direct'}</span></td>
                                            <td>{c.count}</td>
                                            <td>${Math.round(c.avgFee)}</td>
                                            <td className="fee-cell">${c.revenue.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            )}

            {financialTab === 'expense' && (
                <div className="animate-fade">
                    <div className="grid-2-col mb-32">
                        <section className="section-card">
                            <h3>Expense Breakdown</h3>
                            <DonutChart data={finAnalytics.expenseCategoryData} size={280} />
                        </section>
                        <section className="section-card">
                            <h3>Quick Actions</h3>
                            <div style={{display:'flex', flexDirection:'column', gap:'12px', marginTop:'20px'}}>
                                <button className="submit-btn" style={{marginTop:0}} onClick={() => setIsExpenseModalOpen(true)}>
                                    <PlusIcon /> Record New Expense
                                </button>
                                <div className="kpi-card" style={{marginTop:'auto'}}>
                                    <label>Monthly Overhead Average</label>
                                    <div className="val" style={{fontSize:'1.5rem'}}>${Math.round(finAnalytics.totalExpenses / 12).toLocaleString()}</div>
                                </div>
                            </div>
                        </section>
                    </div>
                    <section className="section-card">
                        <div className="section-header-flex">
                            <h3>Expense Ledger</h3>
                        </div>
                        <div className="table-container">
                            <table className="pro-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Category</th>
                                        <th>Vendor</th>
                                        <th>Description</th>
                                        <th style={{textAlign:'right'}}>Amount</th>
                                        <th style={{textAlign:'right'}}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {finAnalytics.yearExpenses.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((e: any) => (
                                        <tr key={e.id}>
                                            <td>{e.date}</td>
                                            <td><span className="aging-pill aging-tier-0" style={{background:'var(--accent-glow)', color:'var(--accent)'}}>{e.category}</span></td>
                                            <td style={{fontWeight:600}}>{e.vendor}</td>
                                            <td style={{fontSize:'0.8rem', color:'var(--text-muted)'}}>{e.description}</td>
                                            <td className="fee-cell" style={{textAlign:'right'}}>${e.amount.toLocaleString()}</td>
                                            <td style={{textAlign:'right'}}><button className="text-link" style={{color:'var(--danger)'}} onClick={() => handleDeleteExpense(e.id)}>Delete</button></td>
                                        </tr>
                                    ))}
                                    {finAnalytics.yearExpenses.length === 0 && (
                                        <tr><td colSpan={6} style={{textAlign:'center', padding:'48px', color:'var(--text-muted)'}}>No expenses recorded for {selectedFinYear}.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            )}

            {financialTab === 'payment' && (
                <div className="animate-fade">
                    <section className="section-card mb-24">
                        <h3>Average Days to Pay by Client</h3>
                        <SimpleBarChart data={finAnalytics.clientPerformance.slice(0, 15).map((c: any) => ({ label: c.name.length > 10 ? c.name.substring(0,8)+'...' : c.name, value: c.avgDays, color: c.avgDays > 45 ? 'var(--danger)' : c.avgDays > 30 ? 'var(--warning)' : 'var(--success)' }))} />
                    </section>
                    <section className="section-card">
                        <h3>Payment Speed Insights</h3>
                        <div className="grid-2-col">
                            <div>
                                <h4 style={{color: 'var(--success)', marginBottom: '10px'}}>Fastest Payers (&lt; 30 Days)</h4>
                                {finAnalytics.clientPerformance.filter((c: any) => c.avgDays > 0 && c.avgDays <= 30).map((c: any) => (
                                    <div key={c.name} style={{display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid var(--border-color)'}}>
                                        <span>{c.name}</span>
                                        <span style={{fontWeight:600}}>{c.avgDays} Days</span>
                                    </div>
                                ))}
                            </div>
                            <div>
                                <h4 style={{color: 'var(--danger)', marginBottom: '10px'}}>Slowest Payers (&gt; 45 Days)</h4>
                                {finAnalytics.clientPerformance.filter((c: any) => c.avgDays > 45).map((c: any) => (
                                    <div key={c.name} style={{display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid var(--border-color)'}}>
                                        <span>{c.name}</span>
                                        <span style={{fontWeight:600}}>{c.avgDays} Days</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                </div>
            )}

            {financialTab === 'volume' && (
                <div className="animate-fade">
                    <div className="ar-summary-grid mb-32" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                        <div className="ar-bucket-card"><label>Total Volume</label><div className="val" style={{ fontSize: '1.8rem' }}>{finAnalytics.totalOrders}</div><div className="sub">Assignments for {selectedFinYear}</div></div>
                        <div className="ar-bucket-card"><label>Avg Monthly</label><div className="val" style={{ fontSize: '1.8rem' }}>{Math.round(finAnalytics.totalOrders / 12)}</div><div className="sub">Orders per Month</div></div>
                        <div className="ar-bucket-card success"><label>Direct Share</label><div className="val" style={{ fontSize: '1.8rem' }}>{Math.round((finAnalytics.monthlyData.reduce((s: number, d: any) => s + d.direct, 0) / (finAnalytics.totalOrders || 1)) * 100)}%</div><div className="sub">High Priority Volume</div></div>
                        <div className="ar-bucket-card highlight"><label>Peak Volume</label><div className="val" style={{ fontSize: '1.8rem' }}>{finAnalytics.maxCount}</div><div className="sub">Highest Monthly Count</div></div>
                    </div>
                    <section className="section-card mb-32">
                        <h3>Order Volume Breakdown (Direct vs Bid)</h3>
                        <div style={{ marginTop: '20px' }}>
                            <StackedBarChart data={finAnalytics.monthlyData.map((d: any) => ({ label: d.label, value: d.count, segment1: d.direct, segment2: d.bid }))} labels={['Direct', 'Bid Portal']} />
                        </div>
                    </section>
                    <section className="section-card">
                        <div className="section-header-flex">
                            <h3>Volume by Loan Type</h3>
                        </div>
                        <div className="table-container">
                            <table className="pro-table">
                                <thead>
                                    <tr>
                                        <th>Loan Purpose</th>
                                        <th>Orders</th>
                                        <th>Distribution (%)</th>
                                        <th style={{ width: '200px' }}>Relative Frequency</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {finAnalytics.loanTypeStats.map((stat: any, i: number) => (
                                        <tr key={i}>
                                            <td style={{ fontWeight: 600 }}>{stat.label}</td>
                                            <td>{stat.value}</td>
                                            <td>{stat.percentage}%</td>
                                            <td><div style={{ width: '100%', height: '8px', background: 'var(--bg-input)', borderRadius: '4px', overflow: 'hidden' }}><div style={{ width: `${stat.percentage}%`, height: '100%', background: 'var(--accent)', borderRadius: '4px' }}></div></div></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            )}

            {financialTab === 'profit' && (
                <div className="animate-fade">
                    <div className="ar-summary-grid mb-32" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                        <div className="ar-bucket-card highlight"><label>Top Partner</label><div className="val" style={{ fontSize: '1.4rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{finAnalytics.clientPerformance[0]?.name || 'N/A'}</div><div className="sub">By Total Revenue</div></div>
                        <div className="ar-bucket-card success"><label>Most Efficient</label><div className="val" style={{ fontSize: '1.4rem' }}>{finAnalytics.clientPerformance.sort((a: any,b: any) => b.avgFee - a.avgFee)[0]?.name.substring(0, 15) || 'N/A'}...</div><div className="sub">Highest Avg Fee</div></div>
                        <div className="ar-bucket-card"><label>Best Payer</label><div className="val" style={{ fontSize: '1.4rem' }}>{finAnalytics.clientPerformance.filter((c: any) => c.avgDays > 0).sort((a: any,b: any) => a.avgDays - b.avgDays)[0]?.name.substring(0, 15) || 'N/A'}...</div><div className="sub">Fastest Collection</div></div>
                        <div className="ar-bucket-card delinquent"><label>Avg Profit Margin</label><div className="val" style={{ fontSize: '1.4rem' }}>{finAnalytics.totalRevenue > 0 ? Math.round((finAnalytics.netIncome / finAnalytics.totalRevenue) * 100) : 0}%</div><div className="sub">Estimated Net/Gross</div></div>
                    </div>
                    <section className="section-card mb-32">
                        <h3>Revenue Distribution by Top Clients</h3>
                        <div style={{ marginTop: '20px' }}>
                            <SimpleBarChart data={finAnalytics.clientPerformance.slice(0, 10).map((c: any) => ({ label: c.name.substring(0, 8) + '...', value: c.revenue, color: 'var(--accent)' }))} currency={true} />
                        </div>
                    </section>
                    <section className="section-card">
                        <div className="section-header-flex">
                            <h3>Full Client Performance Matrix</h3>
                            <button className="text-link"><UploadIcon /> Export Analysis</button>
                        </div>
                        <div className="table-container">
                            <table className="pro-table">
                                <thead>
                                    <tr>
                                        <th>Client Partner</th>
                                        <th>Type</th>
                                        <th>Orders</th>
                                        <th style={{ textAlign: 'right' }}>Revenue</th>
                                        <th style={{ textAlign: 'right' }}>Avg Fee</th>
                                        <th style={{ textAlign: 'right' }}>Collection</th>
                                        <th style={{ textAlign: 'right' }}>Est. Net Profit</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {finAnalytics.clientPerformance.map((c: any, i: number) => (
                                        <tr key={i}>
                                            <td style={{ fontWeight: 600 }}>{c.name}</td>
                                            <td><span className="aging-pill aging-tier-0" style={{ opacity: 0.8 }}>{c.type.toUpperCase()}</span></td>
                                            <td>{c.count}</td>
                                            <td style={{ textAlign: 'right', fontWeight: 600 }}>${c.revenue.toLocaleString()}</td>
                                            <td style={{ textAlign: 'right' }}>${Math.round(c.avgFee)}</td>
                                            <td style={{ textAlign: 'right' }}><span style={{ color: c.avgDays <= 21 ? 'var(--success)' : c.avgDays >= 45 ? 'var(--danger)' : 'var(--text-main)', fontWeight: 600 }}>{c.avgDays || '--'} d</span></td>
                                            <td style={{ textAlign: 'right', color: 'var(--success)', fontWeight: 700 }}>${Math.round(c.profitability).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
};

export default FinancialsView;
