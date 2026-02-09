
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { Order, ClientInfo, Expense, BusinessProfile, LoanType, ExpenseCategory } from './types';

// Helper for dates relative to now
const now = new Date();
const dateStr = (offsetMonths: number, offsetDays: number) => {
    const d = new Date(now.getFullYear(), now.getMonth() - offsetMonths, now.getDate() - offsetDays);
    return d.toISOString().split('T')[0];
};

export const DAYS_OF_WEEK_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MONTHS_FULL = [
    'January', 'February', 'March', 'April', 'May', 'June', 
    'July', 'August', 'September', 'October', 'November', 'December'
];

export const LOAN_TYPES: LoanType[] = ['Purchase', 'Refinance', 'HELOC', 'Other'];
export const FORM_TYPES = ['1004', '1004C', '1025', '1073', '2055', '1004D', '216/1007'];
export const EXPENSE_CATEGORIES: ExpenseCategory[] = ['Software', 'Insurance', 'Travel', 'Office', 'Marketing', 'Licensing', 'Continuing Ed', 'Other'];

export const INITIAL_ORDERS: Order[] = [
  {
    id: '1',
    customOrderNumber: 'PI1230525-1004',
    address: '123 Pinecrest Ave',
    city: 'Austin',
    state: 'TX',
    zipCode: '78704',
    county: 'Travis',
    client: 'Class Valuation',
    lender: 'Chase Bank',
    borrowerFirst: 'John',
    borrowerLast: 'Pine',
    orderSource: 'direct',
    formTypes: '1004',
    loanType: 'Purchase',
    fee: 450,
    priority: 'standard',
    dueDate: dateStr(0, -5),
    inspectionDate: dateStr(0, -2),
    loggedDate: dateStr(0, 10),
    status: 'scheduled',
    isPaid: false,
    notes: 'Gate code is 1234. Dog in backyard is friendly.'
  },
  {
    id: '2',
    customOrderNumber: 'OA7880525-1004,1007',
    address: '788 Oakhaven Dr',
    city: 'Dallas',
    state: 'TX',
    zipCode: '75201',
    county: 'Dallas',
    client: 'ServiceLink',
    lender: 'Rocket Mortgage',
    borrowerFirst: 'Sarah',
    borrowerLast: 'Oakhill',
    orderSource: 'bid',
    formTypes: '1004, 1007',
    loanType: 'Refinance',
    fee: 600,
    priority: 'rush',
    dueDate: dateStr(0, -10),
    inspectionDate: dateStr(0, -15),
    completionDate: dateStr(0, -12),
    paidDate: dateStr(0, -5),
    loggedDate: dateStr(0, 20),
    status: 'completed',
    isPaid: true,
    notes: ''
  },
  {
    id: '3',
    customOrderNumber: 'SM4560425-1004',
    address: '456 Smith St',
    city: 'Austin',
    state: 'TX',
    zipCode: '78745',
    county: 'Travis',
    client: 'Solidifi',
    lender: 'Wells Fargo',
    borrowerFirst: 'Mark',
    borrowerLast: 'Smith',
    orderSource: 'direct',
    formTypes: '1004',
    loanType: 'Refinance',
    fee: 525,
    priority: 'standard',
    dueDate: dateStr(0, -2),
    inspectionDate: dateStr(0, -5),
    completionDate: dateStr(0, -3),
    loggedDate: dateStr(0, 15),
    status: 'completed',
    isPaid: false,
    notes: 'Complex multi-level property.'
  },
  {
    id: '4',
    customOrderNumber: 'JO9990325-1025',
    address: '999 Jones Blvd',
    city: 'Dallas',
    state: 'TX',
    zipCode: '75214',
    county: 'Dallas',
    client: 'Class Valuation',
    lender: 'Bank of America',
    borrowerFirst: 'Alice',
    borrowerLast: 'Jones',
    orderSource: 'bid',
    formTypes: '1025',
    loanType: 'Purchase',
    fee: 750,
    priority: 'rush',
    dueDate: dateStr(1, 0),
    inspectionDate: dateStr(1, 5),
    completionDate: dateStr(1, 10),
    loggedDate: dateStr(1, 20),
    status: 'completed',
    isPaid: false,
    notes: ''
  },
  {
    id: '5',
    customOrderNumber: 'HI2220225-1004',
    address: '222 Hill Ln',
    city: 'Houston',
    state: 'TX',
    zipCode: '77002',
    county: 'Harris',
    client: 'ServiceLink',
    lender: 'Quicken Loans',
    borrowerFirst: 'Bob',
    borrowerLast: 'Hill',
    orderSource: 'direct',
    formTypes: '1004',
    loanType: 'HELOC',
    fee: 400,
    priority: 'standard',
    dueDate: dateStr(2, 0),
    inspectionDate: dateStr(2, 5),
    completionDate: dateStr(2, 8),
    loggedDate: dateStr(2, 15),
    status: 'completed',
    isPaid: false,
    notes: 'Borrower requested morning inspection.'
  }
];

export const INITIAL_CLIENTS: ClientInfo[] = [
  { id: 'c1', name: 'Class Valuation', clientType: 'amc', loginUrl: 'https://www.classvaluation.com/login' },
  { id: 'c2', name: 'ServiceLink', clientType: 'amc', loginUrl: 'https://www.svclnk.com/login' },
  { id: 'c3', name: 'Solidifi', clientType: 'amc', loginUrl: 'https://www.solidifi.com/login' },
  { id: 'c4', name: 'StreetLinks', clientType: 'amc', loginUrl: 'https://www.streetlinks.com/login' },
  { id: 'l1', name: 'Chase Bank', clientType: 'lender', loginUrl: 'https://www.chase.com', contactName: 'Lending Dept' },
  { id: 'l2', name: 'Rocket Mortgage', clientType: 'lender', loginUrl: 'https://www.rocketmortgage.com', contactName: 'Vendor Mgmt' },
  { id: 'l3', name: 'Wells Fargo', clientType: 'lender', loginUrl: 'https://www.wellsfargo.com', contactName: 'Appraisals' },
  { id: 'l4', name: 'Bank of America', clientType: 'lender', loginUrl: 'https://www.bankofamerica.com' },
  { id: 'l5', name: 'Quicken Loans', clientType: 'lender', loginUrl: 'https://www.quickenloans.com' }
];

export const INITIAL_EXPENSES: Expense[] = [
    { id: 'e1', date: dateStr(0, 5), category: 'Software', vendor: 'Total (alamode)', amount: 1200, description: 'Annual software subscription' },
    { id: 'e2', date: dateStr(0, 15), category: 'Insurance', vendor: 'Landy Insurance', amount: 850, description: 'E&O Insurance Annual' },
    { id: 'e3', date: dateStr(0, 2), category: 'Software', vendor: 'Spark', amount: 49, description: 'Monthly data tool' },
    { id: 'e4', date: dateStr(1, 10), category: 'Office', vendor: 'Apple Store', amount: 2400, description: 'New iPad Pro for field work' },
    { id: 'e5', date: dateStr(2, 5), category: 'Travel', vendor: 'Chevron', amount: 65, description: 'Gas for field inspections' },
    { id: 'e6', date: dateStr(2, 12), category: 'Marketing', vendor: 'Google Ads', amount: 200, description: 'Local lender outreach' },
];

export const INITIAL_PROFILE: BusinessProfile = {
    companyName: 'Apex Appraisals LLC',
    appraiserName: 'Jane Doe',
    licenseNumber: 'TX-1360042',
    licenseState: 'TX',
    licenseExpiration: '2025-12-31',
    eoProvider: 'Landy Insurance Agency',
    eoPolicyNumber: 'EO-998877-XY',
    eoExpiration: '2025-10-15',
    address: '100 Congress Ave, Suite 2000, Austin, TX 78701',
    phone: '(512) 555-0199',
    email: 'jane@apexappraisals.com',
    dropboxKey: '',
    microsoftKey: ''
};
