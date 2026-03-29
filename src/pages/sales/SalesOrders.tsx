import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type SalesOrder } from '@/db';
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
import { Plus, TrendingUp, Clock, CheckCircle2, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

export default function SalesOrders() {
  const orders = useLiveQuery(() => db.salesOrders.toArray());
  const customers = useLiveQuery(() => db.customers.toArray());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<SalesOrder | null>(null);
  const [form, setForm] = useState({ soNumber: '', customerId: 0, date: '', deliveryDate: '', status: 'Draft' as SalesOrder['status'], totalAmount: 0, currency: 'USD' });

  if (!orders || !customers) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const totalValue = orders.reduce((s, o) => s + o.totalAmount, 0);
  const openOrders = orders.filter(o => o.status !== 'Closed');

  const openCreate = () => {
    setEditing(null);
    setForm({ soNumber: `SO-${new Date().getFullYear()}-${String(orders.length + 1).padStart(3, '0')}`, customerId: customers[0]?.id || 0, date: new Date().toISOString().split('T')[0], deliveryDate: '', status: 'Draft', totalAmount: 0, currency: 'USD' });
    setDialogOpen(true);
  };

  const openEdit = (so: SalesOrder) => {
    setEditing(so);
    setForm({ soNumber: so.soNumber, customerId: so.customerId, date: so.date, deliveryDate: so.deliveryDate, status: so.status, totalAmount: so.totalAmount, currency: so.currency });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.customerId) { toast.error('Customer is required'); return; }
    if (editing?.id) {
      await db.salesOrders.update(editing.id, form);
      toast.success('Sales order updated');
    } else {
      await db.salesOrders.add({ ...form, createdAt: new Date().toISOString() });
      toast.success('Sales order created');
    }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (editing?.id) { await db.salesOrders.delete(editing.id); toast.success('Deleted'); setDialogOpen(false); }
  };

  const columns: Column<SalesOrder>[] = [
    { key: 'soNumber', label: 'SO Number', sortable: true },
    { key: 'customerId', label: 'Customer', sortable: true, render: (r) => customers.find(c => c.id === r.customerId)?.name || 'Unknown' },
    { key: 'date', label: 'Order Date', sortable: true, render: (r) => formatDate(r.date) },
    { key: 'deliveryDate', label: 'Delivery Date', sortable: true, render: (r) => formatDate(r.deliveryDate) },
    { key: 'totalAmount', label: 'Amount', sortable: true, render: (r) => <span className="font-mono">{formatCurrency(r.totalAmount)}</span>, className: 'text-right' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Sales', path: '/sales/orders' }, { label: 'Sales Orders' }]} />
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Sales Orders</h1><p className="text-muted-foreground mt-1">Manage customer orders</p></div>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />New Order</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard title="Total Orders" value={String(orders.length)} icon={<TrendingUp size={20} />} color="bg-sap-blue" />
        <KPICard title="Open Orders" value={String(openOrders.length)} icon={<Clock size={20} />} color="bg-sap-orange" />
        <KPICard title="Delivered" value={String(orders.filter(o => o.status === 'Delivered' || o.status === 'Billed' || o.status === 'Closed').length)} icon={<CheckCircle2 size={20} />} color="bg-sap-green" />
        <KPICard title="Total Value" value={formatCurrency(totalValue)} icon={<DollarSign size={20} />} color="bg-sap-purple" />
      </div>

      <DataTable data={orders} columns={columns} searchPlaceholder="Search orders..." onRowClick={openEdit}
        filterOptions={[{ key: 'status', label: 'Status', options: ['Draft', 'Confirmed', 'Delivered', 'Billed', 'Closed'].map(s => ({ value: s, label: s })) }]} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Sales Order' : 'New Sales Order'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>SO Number</Label><Input value={form.soNumber} readOnly className="bg-muted" /></div>
              <div><Label>Customer</Label>
                <Select value={String(form.customerId)} onValueChange={v => set('customerId', Number(v))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{customers.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.code} - {c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Order Date</Label><Input type="date" value={form.date} onChange={e => set('date', e.target.value)} /></div>
              <div><Label>Delivery Date</Label><Input type="date" value={form.deliveryDate} onChange={e => set('deliveryDate', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div><Label>Amount</Label><Input type="number" value={form.totalAmount} onChange={e => set('totalAmount', Number(e.target.value))} /></div>
              <div><Label>Currency</Label><Input value={form.currency} onChange={e => set('currency', e.target.value)} /></div>
              <div><Label>Status</Label>
                <Select value={form.status} onValueChange={v => set('status', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['Draft', 'Confirmed', 'Delivered', 'Billed', 'Closed'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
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
