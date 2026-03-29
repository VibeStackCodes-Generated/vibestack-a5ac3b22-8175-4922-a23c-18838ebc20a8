import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type PurchaseRequisition } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { formatCurrency, formatDate } from '@/lib/format';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

export default function PurchaseRequisitions() {
  const prs = useLiveQuery(() => db.purchaseRequisitions.toArray());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PurchaseRequisition | null>(null);
  const [form, setForm] = useState({ prNumber: '', requestor: '', department: '', date: '', status: 'Draft' as PurchaseRequisition['status'], totalAmount: 0, description: '' });

  if (!prs) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const openCreate = () => {
    setEditing(null);
    setForm({ prNumber: `PR-${new Date().getFullYear()}-${String(prs.length + 1).padStart(3, '0')}`, requestor: '', department: '', date: new Date().toISOString().split('T')[0], status: 'Draft', totalAmount: 0, description: '' });
    setDialogOpen(true);
  };

  const openEdit = (pr: PurchaseRequisition) => {
    setEditing(pr);
    setForm({ prNumber: pr.prNumber, requestor: pr.requestor, department: pr.department, date: pr.date, status: pr.status, totalAmount: pr.totalAmount, description: pr.description });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.requestor || !form.description) { toast.error('Requestor and description required'); return; }
    if (editing?.id) {
      await db.purchaseRequisitions.update(editing.id, form);
      toast.success('Requisition updated');
    } else {
      await db.purchaseRequisitions.add({ ...form, createdAt: new Date().toISOString() });
      toast.success('Requisition created');
    }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (editing?.id) { await db.purchaseRequisitions.delete(editing.id); toast.success('Deleted'); setDialogOpen(false); }
  };

  const columns: Column<PurchaseRequisition>[] = [
    { key: 'prNumber', label: 'PR Number', sortable: true },
    { key: 'requestor', label: 'Requestor', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'date', label: 'Date', sortable: true, render: (r) => formatDate(r.date) },
    { key: 'totalAmount', label: 'Amount', sortable: true, render: (r) => <span className="font-mono">{formatCurrency(r.totalAmount)}</span>, className: 'text-right' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Procurement', path: '/procurement/requisitions' }, { label: 'Purchase Requisitions' }]} />
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Purchase Requisitions</h1><p className="text-muted-foreground mt-1">Request materials and services</p></div>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />New Requisition</Button>
      </div>

      <DataTable data={prs} columns={columns} searchPlaceholder="Search requisitions..." onRowClick={openEdit}
        filterOptions={[{ key: 'status', label: 'Status', options: ['Draft', 'Approved', 'Rejected', 'Converted'].map(s => ({ value: s, label: s })) }]} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Requisition' : 'New Requisition'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>PR Number</Label><Input value={form.prNumber} readOnly className="bg-muted" /></div>
              <div><Label>Date</Label><Input type="date" value={form.date} onChange={e => set('date', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Requestor</Label><Input value={form.requestor} onChange={e => set('requestor', e.target.value)} /></div>
              <div><Label>Department</Label><Input value={form.department} onChange={e => set('department', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Amount</Label><Input type="number" value={form.totalAmount} onChange={e => set('totalAmount', Number(e.target.value))} /></div>
              <div><Label>Status</Label>
                <Select value={form.status} onValueChange={v => set('status', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['Draft', 'Approved', 'Rejected', 'Converted'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Description</Label><Textarea value={form.description} onChange={e => set('description', e.target.value)} /></div>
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
