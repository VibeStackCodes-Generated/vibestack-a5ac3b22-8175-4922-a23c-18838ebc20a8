import Dexie, { type Table } from 'dexie';

// ── Type Definitions ──
export interface GLAccount {
  id?: number;
  code: string;
  name: string;
  type: 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';
  balance: number;
  currency: string;
  createdAt: string;
}

export interface JournalEntry {
  id?: number;
  entryNumber: string;
  date: string;
  description: string;
  status: 'Draft' | 'Posted' | 'Reversed';
  createdAt: string;
}

export interface JournalLine {
  id?: number;
  journalEntryId: number;
  accountId: number;
  debit: number;
  credit: number;
  description: string;
}

export interface Vendor {
  id?: number;
  code: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  paymentTerms: string;
  status: 'Active' | 'Inactive' | 'Blocked';
  createdAt: string;
}

export interface PurchaseRequisition {
  id?: number;
  prNumber: string;
  requestor: string;
  department: string;
  date: string;
  status: 'Draft' | 'Approved' | 'Rejected' | 'Converted';
  totalAmount: number;
  description: string;
  createdAt: string;
}

export interface PurchaseOrder {
  id?: number;
  poNumber: string;
  vendorId: number;
  date: string;
  deliveryDate: string;
  status: 'Draft' | 'Sent' | 'Confirmed' | 'Received' | 'Closed';
  totalAmount: number;
  currency: string;
  prId?: number;
  createdAt: string;
}

export interface POLineItem {
  id?: number;
  poId: number;
  materialId: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  deliveredQty: number;
}

export interface Material {
  id?: number;
  code: string;
  name: string;
  description: string;
  category: string;
  uom: string;
  unitPrice: number;
  stockQuantity: number;
  reorderLevel: number;
  warehouseLocation: string;
  status: 'Active' | 'Inactive' | 'Discontinued';
  createdAt: string;
}

export interface StockMovement {
  id?: number;
  movementNumber: string;
  materialId: number;
  type: 'Goods Receipt' | 'Goods Issue' | 'Transfer';
  quantity: number;
  fromLocation?: string;
  toLocation?: string;
  referenceDoc?: string;
  date: string;
  postedBy: string;
  createdAt: string;
}

export interface Customer {
  id?: number;
  code: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  creditLimit: number;
  paymentTerms: string;
  status: 'Active' | 'Inactive' | 'Blocked';
  createdAt: string;
}

export interface SalesOrder {
  id?: number;
  soNumber: string;
  customerId: number;
  date: string;
  deliveryDate: string;
  status: 'Draft' | 'Confirmed' | 'Delivered' | 'Billed' | 'Closed';
  totalAmount: number;
  currency: string;
  createdAt: string;
}

export interface SOLineItem {
  id?: number;
  soId: number;
  materialId: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  deliveredQty: number;
}

export interface Delivery {
  id?: number;
  deliveryNumber: string;
  soId: number;
  date: string;
  status: 'Planned' | 'Picked' | 'Shipped' | 'Delivered';
  carrier: string;
  trackingNumber: string;
  createdAt: string;
}

export interface BillingDocument {
  id?: number;
  invoiceNumber: string;
  soId: number;
  customerId: number;
  date: string;
  dueDate: string;
  amount: number;
  status: 'Draft' | 'Sent' | 'Paid' | 'Overdue';
  createdAt: string;
}

export interface CostCenter {
  id?: number;
  code: string;
  name: string;
  department: string;
  manager: string;
  budget: number;
  actualSpend: number;
  status: 'Active' | 'Inactive';
  createdAt: string;
}

export interface ProfitCenter {
  id?: number;
  code: string;
  name: string;
  segment: string;
  manager: string;
  revenue: number;
  costs: number;
  status: 'Active' | 'Inactive';
  createdAt: string;
}

export interface InternalOrder {
  id?: number;
  orderNumber: string;
  name: string;
  type: 'Investment' | 'Overhead' | 'Revenue';
  costCenterId: number;
  budget: number;
  actualCost: number;
  status: 'Open' | 'In Progress' | 'Closed';
  startDate: string;
  endDate: string;
  createdAt: string;
}

export interface Employee {
  id?: number;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  managerId?: number;
  hireDate: string;
  salary: number;
  status: 'Active' | 'On Leave' | 'Terminated';
  createdAt: string;
}

export interface LeaveRequest {
  id?: number;
  requestNumber: string;
  employeeId: number;
  type: 'Annual' | 'Sick' | 'Personal' | 'Maternity' | 'Paternity';
  startDate: string;
  endDate: string;
  days: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  reason: string;
  createdAt: string;
}

// ── Database Class ──
class ERPDatabase extends Dexie {
  glAccounts!: Table<GLAccount>;
  journalEntries!: Table<JournalEntry>;
  journalLines!: Table<JournalLine>;
  vendors!: Table<Vendor>;
  purchaseRequisitions!: Table<PurchaseRequisition>;
  purchaseOrders!: Table<PurchaseOrder>;
  poLineItems!: Table<POLineItem>;
  materials!: Table<Material>;
  stockMovements!: Table<StockMovement>;
  customers!: Table<Customer>;
  salesOrders!: Table<SalesOrder>;
  soLineItems!: Table<SOLineItem>;
  deliveries!: Table<Delivery>;
  billingDocuments!: Table<BillingDocument>;
  costCenters!: Table<CostCenter>;
  profitCenters!: Table<ProfitCenter>;
  internalOrders!: Table<InternalOrder>;
  employees!: Table<Employee>;
  leaveRequests!: Table<LeaveRequest>;

  constructor() {
    super('ERPLiteDB');
    this.version(1).stores({
      glAccounts: '++id, code, name, type',
      journalEntries: '++id, entryNumber, date, status',
      journalLines: '++id, journalEntryId, accountId',
      vendors: '++id, code, name, status',
      purchaseRequisitions: '++id, prNumber, status, date',
      purchaseOrders: '++id, poNumber, vendorId, status, date',
      poLineItems: '++id, poId, materialId',
      materials: '++id, code, name, category, status',
      stockMovements: '++id, movementNumber, materialId, type, date',
      customers: '++id, code, name, status',
      salesOrders: '++id, soNumber, customerId, status, date',
      soLineItems: '++id, soId, materialId',
      deliveries: '++id, deliveryNumber, soId, status',
      billingDocuments: '++id, invoiceNumber, soId, customerId, status',
      costCenters: '++id, code, name, status',
      profitCenters: '++id, code, name, status',
      internalOrders: '++id, orderNumber, costCenterId, status',
      employees: '++id, employeeId, department, status',
      leaveRequests: '++id, requestNumber, employeeId, status',
    });
  }
}

export const db = new ERPDatabase();

export async function exportAllData(): Promise<string> {
  const data: Record<string, any[]> = {};
  const tables = db.tables;
  for (const table of tables) {
    data[table.name] = await table.toArray();
  }
  return JSON.stringify(data, null, 2);
}

export async function importAllData(jsonString: string): Promise<void> {
  const data = JSON.parse(jsonString);
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      if (data[table.name]) {
        await table.clear();
        await table.bulkAdd(data[table.name]);
      }
    }
  });
}
