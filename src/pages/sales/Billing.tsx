import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type BillingDocument } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { KPICard } from '@/components/shared/KPICard';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency, formatDate } from '@/lib/format';
import { Plus, FileText, DollarSign, AlertCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export default function Billing() {
  const invoices = useLiveQuery(() => db.billingDocuments.toArray());
  const salesOrders = useLiveQuery(() => db.salesOrders.toArray());
  const customers = useLiveQuery(() => db.customers.toArray());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<BillingDocument | null>(null);
  const [form, setForm] = useState({ invoiceNumber: '', soId: 0, customerId: 0, date: '', dueDate: '', amount: 0, status: 'Draft' as BillingDocument['status'] });

  if (!invoices || !salesOrders || !customers) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const totalBilled = invoices.reduce((s, i) => s + i.amount, 0);
  const paidAmount = invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.amount, 0);
  const overdueAmount = invoices.filter(i => i.status === 'Overdue').reduce((s, i) => s + i.amount, 0);

  const openCreate = () => {
    setEditing(null);
    const so = salesOrders[0];
    setForm({ invoiceNumber: `INV-${new Date().getFullYear()}-${String(invoices.length + 1).padStart(3, '0')}`, soId: so?.id || 0, customerId: so?.customerId || 0, date: new Date().toISOString().split('T')[0], dueDate: '', amount: 0, status: 'Draft' });
    setDialogOpen(true);
  };

  const openEdit = (inv: BillingDocument) => {
    setEditing(inv);
    setForm({ invoiceNumber: inv.invoiceNumber, soId: inv.soId, customerId: inv.customerId, date: inv.date, dueDate: inv.dueDate, amount: inv.amount, status: inv.status });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (editing?.id) {
      await db.billingDocuments.update(editing.id, form);
      toast.success('Invoice updated');
    } else {
      await db.billingDocuments.add({ ...form, createdAt: new Date().toISOString() });
      toast.success('Invoice created');
    }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (editing?.id) { await db.billingDocuments.delete(editing.id); toast.success('Deleted'); setDialogOpen(false); }
  };

  const columns: Column<BillingDocument>[] = [
    { key: 'invoiceNumber', label: 'Invoice #', sortable: true },
    { key: 'soId', label: 'Sales Order', render: (r) => salesOrders.find(s => s.id === r.soId)?.soNumber || '' },
    { key: 'customerId', label: 'Customer', render: (r) => customers.find(c => c.id === r.customerId)?.name || '' },
    { key: 'date', label: 'Invoice Date', sortable: true, render: (r) => formatDate(r.date) },
    { key: 'dueDate', label: 'Due Date', sortable: true, render: (r) => formatDate(r.dueDate) },
    { key: 'amount', label: 'Amount', sortable: true, render: (r) => <span className="font-mono">{formatCurrency(r.amount)}</span>, className: 'text-right' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Sales', path: '/sales/billing' }, { label: 'Billing' }]} />
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Billing Documents</h1><p className="text-muted-foreground mt-1">Invoices and billing management</p></div>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />New Invoice</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard title="Total Invoices" value={String(invoices.length)} icon={<FileText size={20} />} color="bg-sap-blue" />
        <KPICard title="Total Billed" value={formatCurrency(totalBilled)} icon={<DollarSign size={20} />} color="bg-sap-purple" />
        <KPICard title="Paid" value={formatCurrency(paidAmount)} icon={<CheckCircle2 size={20} />} color="bg-sap-green" />
        <KPICard title="Overdue" value={formatCurrency(overdueAmount)} icon={<AlertCircle size={20} />} color={overdueAmount > 0 ? 'bg-sap-red' : 'bg-sap-green'} />
      </div>

      <DataTable data={invoices} columns={columns} searchPlaceholder="Search invoices..." onRowClick={openEdit}
        filterOptions={[{ key: 'status', label: 'Status', options: ['Draft', 'Sent', 'Paid', 'Overdue'].map(s => ({ value: s, label: s })) }]} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Invoice' : 'New Invoice'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Invoice #</Label><Input value={form.invoiceNumber} readOnly className="bg-muted" /></div>
              <div><Label>Sales Order</Label>
                <Select value={String(form.soId)} onValueChange={v => { const so = salesOrders.find(s => s.id === Number(v)); set('soId', Number(v)); if (so) set('customerId', so.customerId); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{salesOrders.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.soNumber}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Customer</Label>
              <Select value={String(form.customerId)} onValueChange={v => set('customerId', Number(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{customers.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Invoice Date</Label><Input type="date" value={form.date} onChange={e => set('date', e.target.value)} /></div>
              <div><Label>Due Date</Label><Input type="date" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Amount</Label><Input type="number" value={form.amount} onChange={e => set('amount', Number(e.target.value))} /></div>
              <div><Label>Status</Label>
                <Select value={form.status} onValueChange={v => set('status', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['Draft', 'Sent', 'Paid', 'Overdue'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter className="flex gap-2">
            {editing?.id && <Button variant="destructive" onClick={handleDelete}>Delete</Button>}
            <Button onClick={handleSave}>{editing ? 'Update' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
