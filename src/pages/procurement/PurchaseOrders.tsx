import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type PurchaseOrder } from '@/db';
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
import { Plus, ShoppingCart, Clock, CheckCircle2, Package } from 'lucide-react';
import { toast } from 'sonner';

export default function PurchaseOrders() {
  const pos = useLiveQuery(() => db.purchaseOrders.toArray());
  const vendors = useLiveQuery(() => db.vendors.toArray());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PurchaseOrder | null>(null);
  const [form, setForm] = useState({ poNumber: '', vendorId: 0, date: '', deliveryDate: '', status: 'Draft' as PurchaseOrder['status'], totalAmount: 0, currency: 'USD' });

  if (!pos || !vendors) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const totalValue = pos.reduce((s, p) => s + p.totalAmount, 0);
  const openCount = pos.filter(p => p.status !== 'Closed' && p.status !== 'Received').length;

  const openCreate = () => {
    setEditing(null);
    setForm({ poNumber: `PO-${new Date().getFullYear()}-${String(pos.length + 1).padStart(3, '0')}`, vendorId: vendors[0]?.id || 0, date: new Date().toISOString().split('T')[0], deliveryDate: '', status: 'Draft', totalAmount: 0, currency: 'USD' });
    setDialogOpen(true);
  };

  const openEdit = (po: PurchaseOrder) => {
    setEditing(po);
    setForm({ poNumber: po.poNumber, vendorId: po.vendorId, date: po.date, deliveryDate: po.deliveryDate, status: po.status, totalAmount: po.totalAmount, currency: po.currency });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.vendorId) { toast.error('Vendor is required'); return; }
    if (editing?.id) {
      await db.purchaseOrders.update(editing.id, form);
      toast.success('PO updated');
    } else {
      await db.purchaseOrders.add({ ...form, createdAt: new Date().toISOString() });
      toast.success('PO created');
    }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (editing?.id) { await db.purchaseOrders.delete(editing.id); toast.success('Deleted'); setDialogOpen(false); }
  };

  const columns: Column<PurchaseOrder>[] = [
    { key: 'poNumber', label: 'PO Number', sortable: true },
    { key: 'vendorId', label: 'Vendor', sortable: true, render: (r) => vendors.find(v => v.id === r.vendorId)?.name || 'Unknown' },
    { key: 'date', label: 'Order Date', sortable: true, render: (r) => formatDate(r.date) },
    { key: 'deliveryDate', label: 'Delivery Date', sortable: true, render: (r) => formatDate(r.deliveryDate) },
    { key: 'totalAmount', label: 'Amount', sortable: true, render: (r) => <span className="font-mono">{formatCurrency(r.totalAmount)}</span>, className: 'text-right' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Procurement', path: '/procurement/orders' }, { label: 'Purchase Orders' }]} />
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Purchase Orders</h1><p className="text-muted-foreground mt-1">Manage purchase orders to vendors</p></div>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />New PO</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard title="Total POs" value={String(pos.length)} icon={<ShoppingCart size={20} />} color="bg-sap-blue" />
        <KPICard title="Open Orders" value={String(openCount)} icon={<Clock size={20} />} color="bg-sap-orange" />
        <KPICard title="Received" value={String(pos.filter(p => p.status === 'Received').length)} icon={<CheckCircle2 size={20} />} color="bg-sap-green" />
        <KPICard title="Total Value" value={formatCurrency(totalValue)} icon={<Package size={20} />} color="bg-sap-purple" />
      </div>

      <DataTable data={pos} columns={columns} searchPlaceholder="Search POs..." onRowClick={openEdit}
        filterOptions={[{ key: 'status', label: 'Status', options: ['Draft', 'Sent', 'Confirmed', 'Received', 'Closed'].map(s => ({ value: s, label: s })) }]} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Purchase Order' : 'New Purchase Order'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>PO Number</Label><Input value={form.poNumber} readOnly className="bg-muted" /></div>
              <div><Label>Vendor</Label>
                <Select value={String(form.vendorId)} onValueChange={v => set('vendorId', Number(v))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{vendors.map(v => <SelectItem key={v.id} value={String(v.id)}>{v.code} - {v.name}</SelectItem>)}</SelectContent>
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
                  <SelectContent>{['Draft', 'Sent', 'Confirmed', 'Received', 'Closed'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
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
