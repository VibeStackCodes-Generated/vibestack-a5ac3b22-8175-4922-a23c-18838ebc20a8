import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Delivery } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatDate } from '@/lib/format';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

export default function Deliveries() {
  const deliveries = useLiveQuery(() => db.deliveries.toArray());
  const salesOrders = useLiveQuery(() => db.salesOrders.toArray());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Delivery | null>(null);
  const [form, setForm] = useState({ deliveryNumber: '', soId: 0, date: '', status: 'Planned' as Delivery['status'], carrier: '', trackingNumber: '' });

  if (!deliveries || !salesOrders) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const openCreate = () => {
    setEditing(null);
    setForm({ deliveryNumber: `DL-${new Date().getFullYear()}-${String(deliveries.length + 1).padStart(3, '0')}`, soId: salesOrders[0]?.id || 0, date: new Date().toISOString().split('T')[0], status: 'Planned', carrier: '', trackingNumber: '' });
    setDialogOpen(true);
  };

  const openEdit = (d: Delivery) => {
    setEditing(d);
    setForm({ deliveryNumber: d.deliveryNumber, soId: d.soId, date: d.date, status: d.status, carrier: d.carrier, trackingNumber: d.trackingNumber });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (editing?.id) {
      await db.deliveries.update(editing.id, form);
      toast.success('Delivery updated');
    } else {
      await db.deliveries.add({ ...form, createdAt: new Date().toISOString() });
      toast.success('Delivery created');
    }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (editing?.id) { await db.deliveries.delete(editing.id); toast.success('Deleted'); setDialogOpen(false); }
  };

  const columns: Column<Delivery>[] = [
    { key: 'deliveryNumber', label: 'Delivery #', sortable: true },
    { key: 'soId', label: 'Sales Order', render: (r) => salesOrders.find(s => s.id === r.soId)?.soNumber || 'Unknown' },
    { key: 'date', label: 'Date', sortable: true, render: (r) => formatDate(r.date) },
    { key: 'carrier', label: 'Carrier' },
    { key: 'trackingNumber', label: 'Tracking #' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Sales', path: '/sales/deliveries' }, { label: 'Deliveries' }]} />
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Deliveries</h1><p className="text-muted-foreground mt-1">Track shipments and deliveries</p></div>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />New Delivery</Button>
      </div>

      <DataTable data={deliveries} columns={columns} searchPlaceholder="Search deliveries..." onRowClick={openEdit}
        filterOptions={[{ key: 'status', label: 'Status', options: ['Planned', 'Picked', 'Shipped', 'Delivered'].map(s => ({ value: s, label: s })) }]} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Delivery' : 'New Delivery'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Delivery #</Label><Input value={form.deliveryNumber} readOnly className="bg-muted" /></div>
              <div><Label>Sales Order</Label>
                <Select value={String(form.soId)} onValueChange={v => set('soId', Number(v))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{salesOrders.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.soNumber}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Date</Label><Input type="date" value={form.date} onChange={e => set('date', e.target.value)} /></div>
              <div><Label>Status</Label>
                <Select value={form.status} onValueChange={v => set('status', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['Planned', 'Picked', 'Shipped', 'Delivered'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Carrier</Label><Input value={form.carrier} onChange={e => set('carrier', e.target.value)} /></div>
              <div><Label>Tracking Number</Label><Input value={form.trackingNumber} onChange={e => set('trackingNumber', e.target.value)} /></div>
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
