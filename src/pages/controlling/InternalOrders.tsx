import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type InternalOrder } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { formatCurrency, formatDate, formatPercent } from '@/lib/format';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

export default function InternalOrders() {
  const orders = useLiveQuery(() => db.internalOrders.toArray());
  const costCenters = useLiveQuery(() => db.costCenters.toArray());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<InternalOrder | null>(null);
  const [form, setForm] = useState({ orderNumber: '', name: '', type: 'Investment' as InternalOrder['type'], costCenterId: 0, budget: 0, actualCost: 0, status: 'Open' as InternalOrder['status'], startDate: '', endDate: '' });

  if (!orders || !costCenters) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const openCreate = () => { setEditing(null); setForm({ orderNumber: `IO-${new Date().getFullYear()}-${String(orders.length + 1).padStart(3, '0')}`, name: '', type: 'Investment', costCenterId: costCenters[0]?.id || 0, budget: 0, actualCost: 0, status: 'Open', startDate: new Date().toISOString().split('T')[0], endDate: '' }); setDialogOpen(true); };
  const openEdit = (o: InternalOrder) => { setEditing(o); setForm({ orderNumber: o.orderNumber, name: o.name, type: o.type, costCenterId: o.costCenterId, budget: o.budget, actualCost: o.actualCost, status: o.status, startDate: o.startDate, endDate: o.endDate }); setDialogOpen(true); };

  const handleSave = async () => {
    if (!form.name) { toast.error('Name is required'); return; }
    if (editing?.id) { await db.internalOrders.update(editing.id, form); toast.success('Updated'); }
    else { await db.internalOrders.add({ ...form, createdAt: new Date().toISOString() }); toast.success('Created'); }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (editing?.id) { await db.internalOrders.delete(editing.id); toast.success('Deleted'); setDialogOpen(false); }
  };

  const columns: Column<InternalOrder>[] = [
    { key: 'orderNumber', label: 'Order #', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'type', label: 'Type', render: (r) => <StatusBadge status={r.type} /> },
    { key: 'costCenterId', label: 'Cost Center', render: (r) => costCenters.find(c => c.id === r.costCenterId)?.name || '' },
    { key: 'budget', label: 'Budget', sortable: true, render: (r) => <span className="font-mono">{formatCurrency(r.budget)}</span>, className: 'text-right' },
    { key: 'actualCost', label: 'Actual', sortable: true, render: (r) => <span className="font-mono">{formatCurrency(r.actualCost)}</span>, className: 'text-right' },
    { key: 'utilization', label: 'Budget Used', render: (r) => {
      const pct = r.budget > 0 ? (r.actualCost / r.budget) * 100 : 0;
      return (
        <div className="flex items-center gap-2 min-w-[120px]">
          <Progress value={Math.min(pct, 100)} className="h-2 flex-1" />
          <span className="text-xs font-mono">{formatPercent(pct)}</span>
        </div>
      );
    }},
    { key: 'startDate', label: 'Start', render: (r) => formatDate(r.startDate) },
    { key: 'endDate', label: 'End', render: (r) => formatDate(r.endDate) },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Controlling', path: '/controlling/orders' }, { label: 'Internal Orders' }]} />
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Internal Orders</h1><p className="text-muted-foreground mt-1">Track project and overhead costs</p></div>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />New Order</Button>
      </div>

      <DataTable data={orders} columns={columns} searchPlaceholder="Search orders..." onRowClick={openEdit}
        filterOptions={[
          { key: 'type', label: 'Type', options: ['Investment', 'Overhead', 'Revenue'].map(s => ({ value: s, label: s })) },
          { key: 'status', label: 'Status', options: ['Open', 'In Progress', 'Closed'].map(s => ({ value: s, label: s })) },
        ]} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Internal Order' : 'New Internal Order'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Order #</Label><Input value={form.orderNumber} readOnly className="bg-muted" /></div>
              <div><Label>Type</Label>
                <Select value={form.type} onValueChange={v => set('type', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['Investment', 'Overhead', 'Revenue'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Name</Label><Input value={form.name} onChange={e => set('name', e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Cost Center</Label>
                <Select value={String(form.costCenterId)} onValueChange={v => set('costCenterId', Number(v))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{costCenters.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.code} - {c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Status</Label>
                <Select value={form.status} onValueChange={v => set('status', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['Open', 'In Progress', 'Closed'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Budget</Label><Input type="number" value={form.budget} onChange={e => set('budget', Number(e.target.value))} /></div>
              <div><Label>Actual Cost</Label><Input type="number" value={form.actualCost} onChange={e => set('actualCost', Number(e.target.value))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Start Date</Label><Input type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} /></div>
              <div><Label>End Date</Label><Input type="date" value={form.endDate} onChange={e => set('endDate', e.target.value)} /></div>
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
