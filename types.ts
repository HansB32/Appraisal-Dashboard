
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export type OrderStatus = 'pending' | 'scheduled' | 'completed' | 'on-hold' | 'cancelled';
export type OrderSource = 'bid' | 'direct';
export type LoanType = 'Purchase' | 'Refinance' | 'HELOC' | 'Other';
export type OrderPriority = 'standard' | 'rush';

export type ExpenseCategory = 'Software' | 'Insurance' | 'Travel' | 'Office' | 'Marketing' | 'Licensing' | 'Continuing Ed' | 'Other';

export interface Expense {
  id: string;
  date: string;
  category: ExpenseCategory;
  vendor: string;
  amount: number;
  description?: string;
}

export interface Order {
  id: string;
  customOrderNumber: string;
  address: string;
  city: string;
  state?: string;
  zipCode?: string;
  county: string;
  client: string;
  lender: string;
  borrowerFirst: string;
  borrowerLast: string;
  coBorrowerFirst?: string;
  coBorrowerLast?: string;
  orderSource: OrderSource;
  formTypes: string; // e.g., "1004, 1007"
  loanType: LoanType;
  fee: number;
  priority: OrderPriority;
  dueDate: string;
  inspectionDate: string;
  loggedDate: string;
  completionDate?: string;
  paidDate?: string;
  status: OrderStatus;
  isPaid: boolean;
  notes?: string;
  daysOutstanding?: number;
}

export interface ClientInfo {
  id: string;
  name: string;
  clientType: 'amc' | 'lender';
  loginUrl: string;
  username?: string;
  password?: string;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  eoExpiration?: string;
  licenseExpiration?: string;
}

export interface BusinessProfile {
  companyName: string;
  appraiserName: string;
  licenseNumber: string;
  licenseState: string;
  licenseExpiration: string;
  eoProvider: string;
  eoPolicyNumber: string;
  eoExpiration: string;
  address: string;
  phone: string;
  email: string;
  // Integration Keys
  dropboxKey?: string;
  microsoftKey?: string;
}

export type ViewMode = 'dashboard' | 'orders' | 'calendar' | 'financials' | 'clients' | 'ar' | 'profile';
