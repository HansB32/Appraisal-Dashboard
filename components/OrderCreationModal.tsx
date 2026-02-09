
import React, { useState, useRef, useEffect } from 'react';
import { 
    Order, 
    OrderStatus, 
    ClientInfo, 
    LoanType, 
    OrderSource, 
    OrderPriority 
} from '../types';
import { generateId } from '../utils';
import { LOAN_TYPES, FORM_TYPES } from '../constants';
import { ScanIcon } from './Icons';
import { GoogleGenAI, Type } from "@google/genai";

interface OrderCreationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (order: Order) => void;
    clients: ClientInfo[];
    theme: 'dark' | 'light';
    initialData?: Order | null;
}

const OrderCreationModal: React.FC<OrderCreationModalProps> = ({ 
    isOpen, 
    onClose, 
    onSave, 
    clients,
    initialData
}) => {
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const engagementFileInputRef = useRef<HTMLInputElement>(null);

    const [form, setForm] = useState<Partial<Order>>({
        address: '',
        city: '',
        state: 'TX',
        zipCode: '',
        client: '',
        lender: '',
        fee: 450,
        dueDate: '',
        inspectionDate: '',
        borrowerFirst: '',
        borrowerLast: '',
        orderSource: 'direct',
        formTypes: '1004',
        loanType: 'Refinance',
        notes: '',
        status: 'pending',
        priority: 'standard'
    });

    useEffect(() => {
        if (initialData) {
            setForm({ ...initialData });
        } else {
            setForm({
                address: '',
                city: '',
                state: 'TX',
                zipCode: '',
                client: '',
                lender: '',
                fee: 450,
                dueDate: '',
                inspectionDate: '',
                borrowerFirst: '',
                borrowerLast: '',
                orderSource: 'direct',
                formTypes: '1004',
                loanType: 'Refinance',
                notes: '',
                status: 'pending',
                priority: 'standard'
            });
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const generateCustomOrderNo = (o: Partial<Order>) => {
        const last = (o.borrowerLast || 'XX').substring(0, 2).toUpperCase();
        const streetNo = (o.address || '').split(' ')[0].replace(/\D/g, '') || '0000';
        const date = new Date();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const yy = String(date.getFullYear()).substring(2);
        const forms = (o.formTypes || '1004').split(',')[0].replace(/\s/g, '');
        return `${last}${streetNo}${mm}${yy}-${forms}`;
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        
        const finalStatus: OrderStatus = (form.inspectionDate && form.status === 'pending') 
            ? 'scheduled' 
            : (form.status || 'pending');

        const newOrder: Order = {
            ...form,
            id: initialData?.id || generateId(),
            customOrderNumber: initialData?.customOrderNumber || generateCustomOrderNo(form),
            loggedDate: initialData?.loggedDate || new Date().toISOString().split('T')[0],
            isPaid: form.isPaid || false,
            status: finalStatus,
            address: form.address || '',
            city: form.city || '',
            state: form.state || 'TX',
            zipCode: form.zipCode || '',
            county: form.county || '',
            client: form.client || '',
            lender: form.lender || '',
            borrowerFirst: form.borrowerFirst || '',
            borrowerLast: form.borrowerLast || '',
            orderSource: (form.orderSource as OrderSource) || 'direct',
            formTypes: form.formTypes || '1004',
            loanType: (form.loanType as LoanType) || 'Refinance',
            fee: form.fee || 0,
            priority: (form.priority as OrderPriority) || 'standard',
            dueDate: form.dueDate || '',
            inspectionDate: form.inspectionDate || '',
            notes: form.notes || '',
            completionDate: form.completionDate,
            paidDate: form.paidDate
        } as Order;

        onSave(newOrder);
        onClose();
    };

    const analyzeEngagementLetter = async (file: File) => {
        setIsAnalyzing(true);
        try {
            // New instance for the specific request to ensure fresh context
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const reader = new FileReader();
            const base64Promise = new Promise<string>((resolve) => {
                reader.onload = () => resolve((reader.result as string).split(',')[1]);
                reader.readAsDataURL(file);
            });
            const base64Data = await base64Promise;

            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview', // Switched to Flash for high speed extraction
                contents: {
                    parts: [
                        { text: "Analyze this appraisal engagement letter and extract order details into the specified JSON format." },
                        { inlineData: { mimeType: file.type, data: base64Data } }
                    ]
                },
                config: {
                    responseMimeType: "application/json",
                    thinkingConfig: { thinkingBudget: 0 }, // Set thinking to 0 to minimize processing latency
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            client: { type: Type.STRING },
                            lender: { type: Type.STRING },
                            fee: { type: Type.NUMBER },
                            formTypes: { type: Type.STRING },
                            loanType: { type: Type.STRING },
                            address: { type: Type.STRING },
                            city: { type: Type.STRING },
                            state: { type: Type.STRING },
                            zipCode: { type: Type.STRING },
                            county: { type: Type.STRING },
                            borrowerFirst: { type: Type.STRING },
                            borrowerLast: { type: Type.STRING },
                            dueDate: { type: Type.STRING },
                            notes: { type: Type.STRING }
                        },
                        required: ["client", "lender", "fee", "formTypes", "loanType", "address"]
                    }
                }
            });

            const result = JSON.parse(response.text || '{}');
            setForm(prev => ({
                ...prev,
                ...result,
                loanType: LOAN_TYPES.includes(result.loanType) ? result.loanType : 'Other'
            }));
        } catch (error) {
            console.error("Failed to analyze engagement letter:", error);
            alert("Analysis timed out or failed. Please fill details manually.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const existingClients = clients.filter(c => c.clientType === 'amc');
    const existingLenders = clients.filter(c => c.clientType === 'lender');

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content wide" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{initialData ? 'Edit Assignment' : 'New Assignment'}</h2>
                    <button className="close-x" onClick={onClose}>&times;</button>
                </div>

                {!initialData && (
                    <div style={{ marginBottom: '20px' }}>
                        <button 
                            type="button" 
                            className="scan-engagement-btn" 
                            onClick={() => engagementFileInputRef.current?.click()} 
                            disabled={isAnalyzing}
                            style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
                        >
                            {isAnalyzing ? <div className="spinner"></div> : <ScanIcon />} 
                            {isAnalyzing ? 'Accelerating Scan...' : 'Import from Engagement Letter (Turbo Scan)'}
                        </button>
                        <input type="file" ref={engagementFileInputRef} style={{ display: 'none' }} onChange={e => e.target.files && analyzeEngagementLetter(e.target.files[0])} />
                    </div>
                )}

                <form onSubmit={handleSave}>
                    <div className="modal-grid-3">
                        <div className="form-group span-2">
                            <label className="input-label">Subject Address</label>
                            <input placeholder="123 Main St" value={form.address} onChange={e => setForm({...form, address: e.target.value})} required />
                        </div>
                        <div className="form-group">
                            <label className="input-label">City</label>
                            <input placeholder="Austin" value={form.city} onChange={e => setForm({...form, city: e.target.value})} required />
                        </div>
                    </div>
                    <div className="modal-grid-3" style={{ marginTop: '15px' }}>
                        <div className="form-group">
                            <label className="input-label">State</label>
                            <input placeholder="TX" value={form.state} onChange={e => setForm({...form, state: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label className="input-label">Zip Code</label>
                            <input placeholder="78701" value={form.zipCode} onChange={e => setForm({...form, zipCode: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label className="input-label">County</label>
                            <input placeholder="Travis" value={form.county} onChange={e => setForm({...form, county: e.target.value})} />
                        </div>
                    </div>

                    <div className="modal-grid-3" style={{ marginTop: '15px' }}>
                        <div className="form-group">
                            <label className="input-label">Ordering Client (AMC)</label>
                            <input list="client-suggestions" placeholder="Search or add client..." value={form.client} onChange={e => setForm({...form, client: e.target.value})} required />
                            <datalist id="client-suggestions">{existingClients.map(c => <option key={c.id} value={c.name} />)}</datalist>
                        </div>
                        <div className="form-group">
                            <label className="input-label">Lender</label>
                            <input list="lender-suggestions" placeholder="Search or add lender..." value={form.lender} onChange={e => setForm({...form, lender: e.target.value})} />
                            <datalist id="lender-suggestions">{existingLenders.map(c => <option key={c.id} value={c.name} />)}</datalist>
                        </div>
                        <div className="form-group">
                            <label className="input-label">Assignment Type</label>
                            <select value={form.orderSource} onChange={e => setForm({...form, orderSource: e.target.value as OrderSource})}><option value="direct">Direct Assignment</option><option value="bid">Bid / Portal</option></select>
                        </div>
                    </div>

                    <div className="modal-grid-3" style={{ marginTop: '15px' }}>
                        <div className="form-group">
                            <label className="input-label">Borrower First Name</label>
                            <input value={form.borrowerFirst} onChange={e => setForm({...form, borrowerFirst: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label className="input-label">Borrower Last Name</label>
                            <input value={form.borrowerLast} onChange={e => setForm({...form, borrowerLast: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label className="input-label">Loan Type</label>
                            <select value={form.loanType} onChange={e => setForm({...form, loanType: e.target.value as LoanType})}>
                                {LOAN_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="modal-grid-3" style={{ marginTop: '15px' }}>
                        <div className="form-group">
                            <label className="input-label">Form Type(s)</label>
                            <input placeholder="1004, 1007" value={form.formTypes} onChange={e => setForm({...form, formTypes: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label className="input-label">Fee ($)</label>
                            <input type="number" value={form.fee} onChange={e => setForm({...form, fee: Number(e.target.value)})} />
                        </div>
                        <div className="form-group">
                            <label className="input-label">Priority</label>
                            <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value as OrderPriority})}>
                                <option value="standard">Standard</option>
                                <option value="rush">Rush</option>
                            </select>
                        </div>
                    </div>

                    <div className="modal-grid-3" style={{ marginTop: '15px' }}>
                        <div className="form-group">
                            <label className="input-label">Inspection Date</label>
                            <input type="date" value={form.inspectionDate} onChange={e => setForm({...form, inspectionDate: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label className="input-label">Due Date</label>
                            <input type="date" value={form.dueDate} onChange={e => setForm({...form, dueDate: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label className="input-label">Status</label>
                            <select value={form.status} onChange={e => setForm({...form, status: e.target.value as OrderStatus})}>
                                <option value="pending">Pending</option>
                                <option value="scheduled">Scheduled</option>
                                <option value="completed">Completed</option>
                                <option value="on-hold">On Hold</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group" style={{ marginTop: '15px' }}>
                        <label className="input-label">Notes</label>
                        <textarea 
                            style={{ 
                                background: 'var(--bg-input)', 
                                border: '1px solid var(--border-color)', 
                                color: 'var(--text-main)', 
                                padding: '12px', 
                                borderRadius: '8px', 
                                width: '100%', 
                                fontSize: '0.95rem',
                                minHeight: '80px',
                                fontFamily: 'inherit'
                            }} 
                            value={form.notes} 
                            onChange={e => setForm({...form, notes: e.target.value})}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '12px', marginTop: '30px' }}>
                        <button type="button" className="add-order-btn theme-toggle" onClick={onClose} style={{ flex: 1, background: 'var(--bg-card)' }}>Cancel</button>
                        <button type="submit" className="submit-btn" style={{ flex: 2, marginTop: 0 }}>
                            {initialData ? 'Update Assignment' : 'Create Assignment'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default OrderCreationModal;
