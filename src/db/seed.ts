import { db } from './index';

const now = new Date().toISOString();
const d = (daysAgo: number) => {
  const dt = new Date();
  dt.setDate(dt.getDate() - daysAgo);
  return dt.toISOString().split('T')[0];
};
const future = (daysAhead: number) => {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysAhead);
  return dt.toISOString().split('T')[0];
};

export async function seedDatabase() {
  const count = await db.glAccounts.count();
  if (count > 0) return;

  // GL Accounts
  await db.glAccounts.bulkAdd([
    { code: '1000', name: 'Cash and Cash Equivalents', type: 'Asset', balance: 2450000, currency: 'USD', createdAt: now },
    { code: '1100', name: 'Accounts Receivable', type: 'Asset', balance: 890000, currency: 'USD', createdAt: now },
    { code: '1200', name: 'Inventory', type: 'Asset', balance: 1560000, currency: 'USD', createdAt: now },
    { code: '1300', name: 'Prepaid Expenses', type: 'Asset', balance: 125000, currency: 'USD', createdAt: now },
    { code: '1500', name: 'Fixed Assets', type: 'Asset', balance: 3200000, currency: 'USD', createdAt: now },
    { code: '2000', name: 'Accounts Payable', type: 'Liability', balance: 670000, currency: 'USD', createdAt: now },
    { code: '2100', name: 'Accrued Liabilities', type: 'Liability', balance: 245000, currency: 'USD', createdAt: now },
    { code: '2200', name: 'Short-term Loans', type: 'Liability', balance: 500000, currency: 'USD', createdAt: now },
    { code: '2500', name: 'Long-term Debt', type: 'Liability', balance: 1800000, currency: 'USD', createdAt: now },
    { code: '3000', name: 'Common Stock', type: 'Equity', balance: 2000000, currency: 'USD', createdAt: now },
    { code: '3100', name: 'Retained Earnings', type: 'Equity', balance: 1950000, currency: 'USD', createdAt: now },
    { code: '4000', name: 'Product Revenue', type: 'Revenue', balance: 4200000, currency: 'USD', createdAt: now },
    { code: '4100', name: 'Service Revenue', type: 'Revenue', balance: 1350000, currency: 'USD', createdAt: now },
    { code: '4200', name: 'Other Income', type: 'Revenue', balance: 180000, currency: 'USD', createdAt: now },
    { code: '5000', name: 'Cost of Goods Sold', type: 'Expense', balance: 2520000, currency: 'USD', createdAt: now },
    { code: '5100', name: 'Salaries & Wages', type: 'Expense', balance: 1680000, currency: 'USD', createdAt: now },
    { code: '5200', name: 'Rent & Utilities', type: 'Expense', balance: 360000, currency: 'USD', createdAt: now },
    { code: '5300', name: 'Marketing & Advertising', type: 'Expense', balance: 290000, currency: 'USD', createdAt: now },
    { code: '5400', name: 'Depreciation', type: 'Expense', balance: 420000, currency: 'USD', createdAt: now },
    { code: '5500', name: 'Office Supplies', type: 'Expense', balance: 85000, currency: 'USD', createdAt: now },
  ]);

  // Journal Entries
  await db.journalEntries.bulkAdd([
    { entryNumber: 'JE-2024-001', date: d(30), description: 'Monthly payroll accrual', status: 'Posted', createdAt: now },
    { entryNumber: 'JE-2024-002', date: d(25), description: 'Office rent payment Q1', status: 'Posted', createdAt: now },
    { entryNumber: 'JE-2024-003', date: d(20), description: 'Revenue recognition - Project Alpha', status: 'Posted', createdAt: now },
    { entryNumber: 'JE-2024-004', date: d(15), description: 'Inventory adjustment', status: 'Posted', createdAt: now },
    { entryNumber: 'JE-2024-005', date: d(10), description: 'Depreciation - Q1 fixed assets', status: 'Posted', createdAt: now },
    { entryNumber: 'JE-2024-006', date: d(5), description: 'Marketing campaign expense', status: 'Draft', createdAt: now },
    { entryNumber: 'JE-2024-007', date: d(2), description: 'Customer payment received', status: 'Draft', createdAt: now },
  ]);

  await db.journalLines.bulkAdd([
    { journalEntryId: 1, accountId: 16, debit: 140000, credit: 0, description: 'Salaries expense' },
    { journalEntryId: 1, accountId: 7, debit: 0, credit: 140000, description: 'Accrued payroll' },
    { journalEntryId: 2, accountId: 17, debit: 30000, credit: 0, description: 'Rent expense' },
    { journalEntryId: 2, accountId: 1, debit: 0, credit: 30000, description: 'Cash payment' },
    { journalEntryId: 3, accountId: 2, debit: 250000, credit: 0, description: 'AR - Project Alpha' },
    { journalEntryId: 3, accountId: 12, debit: 0, credit: 250000, description: 'Revenue recognized' },
  ]);

  // Vendors
  await db.vendors.bulkAdd([
    { code: 'V-1001', name: 'Apex Industrial Supply', contact: 'Robert Chen', email: 'rchen@apexindustrial.com', phone: '+1-555-0101', address: '1200 Commerce Blvd', city: 'Chicago', country: 'United States', paymentTerms: 'Net 30', status: 'Active', createdAt: now },
    { code: 'V-1002', name: 'TechParts Global', contact: 'Sarah Kim', email: 'skim@techpartsglobal.com', phone: '+1-555-0102', address: '88 Innovation Way', city: 'San Jose', country: 'United States', paymentTerms: 'Net 45', status: 'Active', createdAt: now },
    { code: 'V-1003', name: 'EuroSteel GmbH', contact: 'Hans Mueller', email: 'hmueller@eurosteel.de', phone: '+49-30-5550103', address: 'Industriestr. 42', city: 'Munich', country: 'Germany', paymentTerms: 'Net 60', status: 'Active', createdAt: now },
    { code: 'V-1004', name: 'Pacific Logistics Co.', contact: 'Yuki Tanaka', email: 'ytanaka@pacificlog.jp', phone: '+81-3-5550104', address: '3-14 Shibuya', city: 'Tokyo', country: 'Japan', paymentTerms: 'Net 30', status: 'Active', createdAt: now },
    { code: 'V-1005', name: 'GreenChem Solutions', contact: 'Maria Santos', email: 'msantos@greenchem.com', phone: '+1-555-0105', address: '456 Chemical Dr', city: 'Houston', country: 'United States', paymentTerms: 'Net 30', status: 'Inactive', createdAt: now },
  ]);

  // Materials
  await db.materials.bulkAdd([
    { code: 'MAT-001', name: 'Steel Plate A36', description: 'Hot-rolled structural steel plate', category: 'Raw Materials', uom: 'KG', unitPrice: 1.25, stockQuantity: 45000, reorderLevel: 10000, warehouseLocation: 'WH-A-01', status: 'Active', createdAt: now },
    { code: 'MAT-002', name: 'Copper Wire 12AWG', description: 'Solid copper wire for electrical', category: 'Raw Materials', uom: 'M', unitPrice: 3.50, stockQuantity: 12000, reorderLevel: 3000, warehouseLocation: 'WH-A-02', status: 'Active', createdAt: now },
    { code: 'MAT-003', name: 'Circuit Board PCB-X1', description: 'Multi-layer printed circuit board', category: 'Components', uom: 'EA', unitPrice: 24.99, stockQuantity: 3500, reorderLevel: 500, warehouseLocation: 'WH-B-01', status: 'Active', createdAt: now },
    { code: 'MAT-004', name: 'Hydraulic Pump HP-200', description: 'Industrial hydraulic pump 200 PSI', category: 'Components', uom: 'EA', unitPrice: 450.00, stockQuantity: 120, reorderLevel: 20, warehouseLocation: 'WH-C-01', status: 'Active', createdAt: now },
    { code: 'MAT-005', name: 'Lubricant ISO VG 68', description: 'Industrial lubricant oil', category: 'Consumables', uom: 'L', unitPrice: 8.75, stockQuantity: 2400, reorderLevel: 500, warehouseLocation: 'WH-D-01', status: 'Active', createdAt: now },
    { code: 'MAT-006', name: 'Aluminum Extrusion 6061', description: 'T6 aluminum profile extrusion', category: 'Raw Materials', uom: 'M', unitPrice: 15.00, stockQuantity: 8000, reorderLevel: 2000, warehouseLocation: 'WH-A-03', status: 'Active', createdAt: now },
    { code: 'MAT-007', name: 'Sensor Module SM-100', description: 'Temperature and pressure sensor', category: 'Components', uom: 'EA', unitPrice: 89.00, stockQuantity: 650, reorderLevel: 100, warehouseLocation: 'WH-B-02', status: 'Active', createdAt: now },
    { code: 'MAT-008', name: 'Packaging Box Large', description: 'Corrugated shipping box 60x40x30', category: 'Packaging', uom: 'EA', unitPrice: 2.50, stockQuantity: 15000, reorderLevel: 3000, warehouseLocation: 'WH-E-01', status: 'Active', createdAt: now },
  ]);

  // Purchase Requisitions
  await db.purchaseRequisitions.bulkAdd([
    { prNumber: 'PR-2024-001', requestor: 'James Wilson', department: 'Production', date: d(45), status: 'Converted', totalAmount: 56250, description: 'Steel plates for Q2 production run', createdAt: now },
    { prNumber: 'PR-2024-002', requestor: 'Lisa Park', department: 'Engineering', date: d(30), status: 'Approved', totalAmount: 87450, description: 'Circuit boards and sensors for new product line', createdAt: now },
    { prNumber: 'PR-2024-003', requestor: 'Mike Torres', department: 'Maintenance', date: d(15), status: 'Approved', totalAmount: 13500, description: 'Hydraulic pumps replacement', createdAt: now },
    { prNumber: 'PR-2024-004', requestor: 'Anna Schmidt', department: 'Logistics', date: d(5), status: 'Draft', totalAmount: 7500, description: 'Packaging materials restock', createdAt: now },
  ]);

  // Purchase Orders
  await db.purchaseOrders.bulkAdd([
    { poNumber: 'PO-2024-001', vendorId: 3, date: d(40), deliveryDate: d(10), status: 'Received', totalAmount: 56250, currency: 'USD', prId: 1, createdAt: now },
    { poNumber: 'PO-2024-002', vendorId: 2, date: d(25), deliveryDate: future(5), status: 'Confirmed', totalAmount: 87450, currency: 'USD', prId: 2, createdAt: now },
    { poNumber: 'PO-2024-003', vendorId: 1, date: d(20), deliveryDate: future(10), status: 'Sent', totalAmount: 13500, currency: 'USD', createdAt: now },
    { poNumber: 'PO-2024-004', vendorId: 4, date: d(10), deliveryDate: future(20), status: 'Draft', totalAmount: 24000, currency: 'USD', createdAt: now },
  ]);

  await db.poLineItems.bulkAdd([
    { poId: 1, materialId: 1, quantity: 45000, unitPrice: 1.25, totalPrice: 56250, deliveredQty: 45000 },
    { poId: 2, materialId: 3, quantity: 2000, unitPrice: 24.99, totalPrice: 49980, deliveredQty: 0 },
    { poId: 2, materialId: 7, quantity: 420, unitPrice: 89.00, totalPrice: 37380, deliveredQty: 0 },
    { poId: 3, materialId: 4, quantity: 30, unitPrice: 450.00, totalPrice: 13500, deliveredQty: 0 },
    { poId: 4, materialId: 6, quantity: 1600, unitPrice: 15.00, totalPrice: 24000, deliveredQty: 0 },
  ]);

  // Stock Movements
  await db.stockMovements.bulkAdd([
    { movementNumber: 'GR-2024-001', materialId: 1, type: 'Goods Receipt', quantity: 45000, toLocation: 'WH-A-01', referenceDoc: 'PO-2024-001', date: d(10), postedBy: 'System', createdAt: now },
    { movementNumber: 'GI-2024-001', materialId: 3, type: 'Goods Issue', quantity: 500, fromLocation: 'WH-B-01', referenceDoc: 'SO-2024-001', date: d(8), postedBy: 'James Wilson', createdAt: now },
    { movementNumber: 'TR-2024-001', materialId: 5, type: 'Transfer', quantity: 200, fromLocation: 'WH-D-01', toLocation: 'WH-C-01', date: d(5), postedBy: 'Mike Torres', createdAt: now },
    { movementNumber: 'GI-2024-002', materialId: 1, type: 'Goods Issue', quantity: 5000, fromLocation: 'WH-A-01', referenceDoc: 'Production Order', date: d(3), postedBy: 'Lisa Park', createdAt: now },
    { movementNumber: 'GR-2024-002', materialId: 8, type: 'Goods Receipt', quantity: 5000, toLocation: 'WH-E-01', referenceDoc: 'PO-2024-EXT', date: d(2), postedBy: 'System', createdAt: now },
  ]);

  // Customers
  await db.customers.bulkAdd([
    { code: 'C-2001', name: 'Meridian Manufacturing Inc.', contact: 'David Brooks', email: 'dbrooks@meridianmfg.com', phone: '+1-555-0201', address: '500 Factory Lane', city: 'Detroit', country: 'United States', creditLimit: 500000, paymentTerms: 'Net 30', status: 'Active', createdAt: now },
    { code: 'C-2002', name: 'Nordic Energy Solutions', contact: 'Erik Johansson', email: 'ejohansson@nordicenergy.se', phone: '+46-8-5550202', address: 'Energivägen 15', city: 'Stockholm', country: 'Sweden', creditLimit: 750000, paymentTerms: 'Net 45', status: 'Active', createdAt: now },
    { code: 'C-2003', name: 'Quantum Dynamics Ltd.', contact: 'Priya Sharma', email: 'psharma@quantumdyn.co.uk', phone: '+44-20-5550203', address: '12 Innovation Park', city: 'London', country: 'United Kingdom', creditLimit: 300000, paymentTerms: 'Net 30', status: 'Active', createdAt: now },
    { code: 'C-2004', name: 'Atlas Construction Group', contact: 'Carlos Rivera', email: 'crivera@atlasconstruction.com', phone: '+1-555-0204', address: '789 Builder Ave', city: 'Phoenix', country: 'United States', creditLimit: 400000, paymentTerms: 'Net 60', status: 'Active', createdAt: now },
    { code: 'C-2005', name: 'Sakura Electronics Co.', contact: 'Kenji Watanabe', email: 'kwatanabe@sakuraelec.jp', phone: '+81-3-5550205', address: '7-2 Akihabara', city: 'Tokyo', country: 'Japan', creditLimit: 600000, paymentTerms: 'Net 30', status: 'Active', createdAt: now },
  ]);

  // Sales Orders
  await db.salesOrders.bulkAdd([
    { soNumber: 'SO-2024-001', customerId: 1, date: d(35), deliveryDate: d(5), status: 'Delivered', totalAmount: 187500, currency: 'USD', createdAt: now },
    { soNumber: 'SO-2024-002', customerId: 2, date: d(28), deliveryDate: future(2), status: 'Confirmed', totalAmount: 312000, currency: 'USD', createdAt: now },
    { soNumber: 'SO-2024-003', customerId: 3, date: d(20), deliveryDate: future(10), status: 'Confirmed', totalAmount: 89000, currency: 'USD', createdAt: now },
    { soNumber: 'SO-2024-004', customerId: 5, date: d(10), deliveryDate: future(15), status: 'Draft', totalAmount: 156000, currency: 'USD', createdAt: now },
    { soNumber: 'SO-2024-005', customerId: 4, date: d(5), deliveryDate: future(25), status: 'Draft', totalAmount: 234000, currency: 'USD', createdAt: now },
  ]);

  await db.soLineItems.bulkAdd([
    { soId: 1, materialId: 1, quantity: 50000, unitPrice: 1.75, totalPrice: 87500, deliveredQty: 50000 },
    { soId: 1, materialId: 4, quantity: 20, unitPrice: 5000, totalPrice: 100000, deliveredQty: 20 },
    { soId: 2, materialId: 3, quantity: 5000, unitPrice: 39.99, totalPrice: 199950, deliveredQty: 0 },
    { soId: 2, materialId: 7, quantity: 1260, unitPrice: 89.00, totalPrice: 112140, deliveredQty: 0 },
    { soId: 3, materialId: 7, quantity: 1000, unitPrice: 89.00, totalPrice: 89000, deliveredQty: 0 },
    { soId: 4, materialId: 6, quantity: 5200, unitPrice: 30.00, totalPrice: 156000, deliveredQty: 0 },
    { soId: 5, materialId: 1, quantity: 80000, unitPrice: 1.75, totalPrice: 140000, deliveredQty: 0 },
    { soId: 5, materialId: 4, quantity: 12, unitPrice: 5000, totalPrice: 60000, deliveredQty: 0 },
  ]);

  // Deliveries
  await db.deliveries.bulkAdd([
    { deliveryNumber: 'DL-2024-001', soId: 1, date: d(5), status: 'Delivered', carrier: 'FedEx Freight', trackingNumber: 'FX-789456123', createdAt: now },
    { deliveryNumber: 'DL-2024-002', soId: 2, date: future(2), status: 'Shipped', carrier: 'DHL Express', trackingNumber: 'DHL-456789012', createdAt: now },
    { deliveryNumber: 'DL-2024-003', soId: 3, date: future(10), status: 'Planned', carrier: 'UPS Ground', trackingNumber: '', createdAt: now },
  ]);

  // Billing Documents
  await db.billingDocuments.bulkAdd([
    { invoiceNumber: 'INV-2024-001', soId: 1, customerId: 1, date: d(4), dueDate: future(26), amount: 187500, status: 'Sent', createdAt: now },
    { invoiceNumber: 'INV-2024-002', soId: 2, customerId: 2, date: d(2), dueDate: future(43), amount: 312000, status: 'Draft', createdAt: now },
  ]);

  // Cost Centers
  await db.costCenters.bulkAdd([
    { code: 'CC-100', name: 'Production Operations', department: 'Manufacturing', manager: 'James Wilson', budget: 2400000, actualSpend: 1680000, status: 'Active', createdAt: now },
    { code: 'CC-200', name: 'Research & Development', department: 'Engineering', manager: 'Lisa Park', budget: 1800000, actualSpend: 1120000, status: 'Active', createdAt: now },
    { code: 'CC-300', name: 'Sales & Marketing', department: 'Commercial', manager: 'David Brooks', budget: 950000, actualSpend: 620000, status: 'Active', createdAt: now },
    { code: 'CC-400', name: 'General Administration', department: 'Corporate', manager: 'Anna Schmidt', budget: 600000, actualSpend: 410000, status: 'Active', createdAt: now },
    { code: 'CC-500', name: 'IT Infrastructure', department: 'Technology', manager: 'Kevin Patel', budget: 750000, actualSpend: 520000, status: 'Active', createdAt: now },
  ]);

  // Profit Centers
  await db.profitCenters.bulkAdd([
    { code: 'PC-10', name: 'Industrial Products', segment: 'Manufacturing', manager: 'James Wilson', revenue: 3200000, costs: 2100000, status: 'Active', createdAt: now },
    { code: 'PC-20', name: 'Technology Solutions', segment: 'Technology', manager: 'Lisa Park', revenue: 1800000, costs: 980000, status: 'Active', createdAt: now },
    { code: 'PC-30', name: 'Professional Services', segment: 'Services', manager: 'Priya Sharma', revenue: 730000, costs: 420000, status: 'Active', createdAt: now },
  ]);

  // Internal Orders
  await db.internalOrders.bulkAdd([
    { orderNumber: 'IO-2024-001', name: 'Factory Floor Automation', type: 'Investment', costCenterId: 1, budget: 450000, actualCost: 280000, status: 'In Progress', startDate: d(90), endDate: future(90), createdAt: now },
    { orderNumber: 'IO-2024-002', name: 'ERP System Upgrade', type: 'Investment', costCenterId: 5, budget: 320000, actualCost: 150000, status: 'In Progress', startDate: d(60), endDate: future(120), createdAt: now },
    { orderNumber: 'IO-2024-003', name: 'Marketing Campaign Q2', type: 'Overhead', costCenterId: 3, budget: 85000, actualCost: 62000, status: 'In Progress', startDate: d(30), endDate: future(60), createdAt: now },
    { orderNumber: 'IO-2024-004', name: 'New Product Launch', type: 'Revenue', costCenterId: 2, budget: 200000, actualCost: 45000, status: 'Open', startDate: d(10), endDate: future(180), createdAt: now },
  ]);

  // Employees
  await db.employees.bulkAdd([
    { employeeId: 'EMP-001', firstName: 'Margaret', lastName: 'Chen', email: 'mchen@company.com', phone: '+1-555-1001', department: 'Executive', position: 'Chief Executive Officer', hireDate: '2015-03-15', salary: 285000, status: 'Active', createdAt: now },
    { employeeId: 'EMP-002', firstName: 'James', lastName: 'Wilson', email: 'jwilson@company.com', phone: '+1-555-1002', department: 'Manufacturing', position: 'VP of Operations', managerId: 1, hireDate: '2016-07-01', salary: 195000, status: 'Active', createdAt: now },
    { employeeId: 'EMP-003', firstName: 'Lisa', lastName: 'Park', email: 'lpark@company.com', phone: '+1-555-1003', department: 'Engineering', position: 'VP of Engineering', managerId: 1, hireDate: '2017-01-10', salary: 205000, status: 'Active', createdAt: now },
    { employeeId: 'EMP-004', firstName: 'David', lastName: 'Brooks', email: 'dbrooks@company.com', phone: '+1-555-1004', department: 'Commercial', position: 'VP of Sales', managerId: 1, hireDate: '2017-06-15', salary: 185000, status: 'Active', createdAt: now },
    { employeeId: 'EMP-005', firstName: 'Anna', lastName: 'Schmidt', email: 'aschmidt@company.com', phone: '+1-555-1005', department: 'Corporate', position: 'VP of Administration', managerId: 1, hireDate: '2018-02-01', salary: 170000, status: 'Active', createdAt: now },
    { employeeId: 'EMP-006', firstName: 'Kevin', lastName: 'Patel', email: 'kpatel@company.com', phone: '+1-555-1006', department: 'Technology', position: 'CTO', managerId: 1, hireDate: '2016-11-20', salary: 210000, status: 'Active', createdAt: now },
    { employeeId: 'EMP-007', firstName: 'Sarah', lastName: 'Martinez', email: 'smartinez@company.com', phone: '+1-555-1007', department: 'Manufacturing', position: 'Production Manager', managerId: 2, hireDate: '2019-04-01', salary: 95000, status: 'Active', createdAt: now },
    { employeeId: 'EMP-008', firstName: 'Robert', lastName: 'Kim', email: 'rkim@company.com', phone: '+1-555-1008', department: 'Engineering', position: 'Senior Engineer', managerId: 3, hireDate: '2019-08-15', salary: 125000, status: 'Active', createdAt: now },
    { employeeId: 'EMP-009', firstName: 'Emily', lastName: 'Johnson', email: 'ejohnson@company.com', phone: '+1-555-1009', department: 'Commercial', position: 'Sales Manager', managerId: 4, hireDate: '2020-01-10', salary: 110000, status: 'Active', createdAt: now },
    { employeeId: 'EMP-010', firstName: 'Michael', lastName: 'Torres', email: 'mtorres@company.com', phone: '+1-555-1010', department: 'Manufacturing', position: 'Maintenance Lead', managerId: 2, hireDate: '2020-05-20', salary: 82000, status: 'Active', createdAt: now },
    { employeeId: 'EMP-011', firstName: 'Rachel', lastName: 'Green', email: 'rgreen@company.com', phone: '+1-555-1011', department: 'Corporate', position: 'HR Manager', managerId: 5, hireDate: '2020-09-01', salary: 92000, status: 'Active', createdAt: now },
    { employeeId: 'EMP-012', firstName: 'Thomas', lastName: 'Anderson', email: 'tanderson@company.com', phone: '+1-555-1012', department: 'Technology', position: 'Systems Architect', managerId: 6, hireDate: '2021-03-15', salary: 140000, status: 'Active', createdAt: now },
  ]);

  // Leave Requests
  await db.leaveRequests.bulkAdd([
    { requestNumber: 'LR-2024-001', employeeId: 8, type: 'Annual', startDate: future(5), endDate: future(12), days: 5, status: 'Approved', reason: 'Family vacation', createdAt: now },
    { requestNumber: 'LR-2024-002', employeeId: 7, type: 'Sick', startDate: d(3), endDate: d(1), days: 3, status: 'Approved', reason: 'Medical appointment and recovery', createdAt: now },
    { requestNumber: 'LR-2024-003', employeeId: 10, type: 'Personal', startDate: future(15), endDate: future(16), days: 2, status: 'Pending', reason: 'Personal matters', createdAt: now },
    { requestNumber: 'LR-2024-004', employeeId: 9, type: 'Annual', startDate: future(30), endDate: future(40), days: 8, status: 'Pending', reason: 'Summer holiday', createdAt: now },
    { requestNumber: 'LR-2024-005', employeeId: 12, type: 'Annual', startDate: future(20), endDate: future(24), days: 3, status: 'Pending', reason: 'Conference attendance', createdAt: now },
  ]);
}
