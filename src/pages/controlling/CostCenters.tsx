import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type CostCenter } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { formatCurrency, formatPercent } from '@/lib/format';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

export default function CostCenters() {
  const costCenters = useLiveQuery(() => db.costCenters.toArray());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CostCenter | null>(null);
  const [form, setForm] = useState({ code: '', name: '', department: '', manager: '', budget: 0, actualSpend: 0, status: 'Active' as CostCenter['status'] });

  if (!costCenters) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const openCreate = () => { setEditing(null); setForm({ code: `CC-${(costCenters.length + 1) * 100}`, name: '', department: '', manager: '', budget: 0, actualSpend: 0, status: 'Active' }); setDialogOpen(true); };
  const openEdit = (cc: CostCenter) => { setEditing(cc); setForm({ code: cc.code, name: cc.name, department: cc.department, manager: cc.manager, budget: cc.budget, actualSpend: cc.actualSpend, status: cc.status }); setDialogOpen(true); };

  const handleSave = async () => {
    if (!form.name) { toast.error('Name is required'); return; }
    if (editing?.id) { await db.costCenters.update(editing.id, form); toast.success('Updated'); }
    else { await db.costCenters.add({ ...form, createdAt: new Date().toISOString() }); toast.success('Created'); }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (editing?.id) { await db.costCenters.delete(editing.id); toast.success('Deleted'); setDialogOpen(false); }
  };

  const columns: Column<CostCenter>[] = [
    { key: 'code', label: 'Code', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'manager', label: 'Manager' },
    { key: 'budget', label: 'Budget', sortable: true, render: (r) => <span className="font-mono">{formatCurrency(r.budget)}</span>, className: 'text-right' },
    { key: 'actualSpend', label: 'Actual', sortable: true, render: (r) => <span className="font-mono">{formatCurrency(r.actualSpend)}</span>, className: 'text-right' },
    { key: 'utilization', label: 'Utilization', render: (r) => {
      const pct = r.budget > 0 ? (r.actualSpend / r.budget) * 100 : 0;
      return (
        <div className="flex items-center gap-2 min-w-[120px]">
          <Progress value={Math.min(pct, 100)} className="h-2 flex-1" />
          <span className={`text-xs font-mono ${pct > 90 ? 'text-red-600' : pct > 70 ? 'text-orange-600' : 'text-green-600'}`}>{formatPercent(pct)}</span>
        </div>
      );
    }},
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Controlling', path: '/controlling/cost-centers' }, { label: 'Cost Centers' }]} />
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Cost Centers</h1><p className="text-muted-foreground mt-1">Budget tracking and cost allocation</p></div>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />New Cost Center</Button>
      </div>

      <DataTable data={costCenters} columns={columns} searchPlaceholder="Search cost centers..." onRowClick={openEdit} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Cost Center' : 'New Cost Center'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Code</Label><Input value={form.code} onChange={e => set('code', e.target.value)} /></div>
              <div><Label>Status</Label>
                <Select value={form.status} onValueChange={v => set('status', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['Active', 'Inactive'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Name</Label><Input value={form.name} onChange={e => set('name', e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Department</Label><Input value={form.department} onChange={e => set('department', e.target.value)} /></div>
              <div><Label>Manager</Label><Input value={form.manager} onChange={e => set('manager', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Budget</Label><Input type="number" value={form.budget} onChange={e => set('budget', Number(e.target.value))} /></div>
              <div><Label>Actual Spend</Label><Input type="number" value={form.actualSpend} onChange={e => set('actualSpend', Number(e.target.value))} /></div>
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
