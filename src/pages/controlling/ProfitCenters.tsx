import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type ProfitCenter } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { KPICard } from '@/components/shared/KPICard';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency, formatPercent } from '@/lib/format';
import { Plus, TrendingUp, DollarSign, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

export default function ProfitCenters() {
  const profitCenters = useLiveQuery(() => db.profitCenters.toArray());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ProfitCenter | null>(null);
  const [form, setForm] = useState({ code: '', name: '', segment: '', manager: '', revenue: 0, costs: 0, status: 'Active' as ProfitCenter['status'] });

  if (!profitCenters) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const totalRevenue = profitCenters.reduce((s, p) => s + p.revenue, 0);
  const totalCosts = profitCenters.reduce((s, p) => s + p.costs, 0);
  const totalProfit = totalRevenue - totalCosts;

  const openCreate = () => { setEditing(null); setForm({ code: `PC-${(profitCenters.length + 1) * 10}`, name: '', segment: '', manager: '', revenue: 0, costs: 0, status: 'Active' }); setDialogOpen(true); };
  const openEdit = (pc: ProfitCenter) => { setEditing(pc); setForm({ code: pc.code, name: pc.name, segment: pc.segment, manager: pc.manager, revenue: pc.revenue, costs: pc.costs, status: pc.status }); setDialogOpen(true); };

  const handleSave = async () => {
    if (!form.name) { toast.error('Name is required'); return; }
    if (editing?.id) { await db.profitCenters.update(editing.id, form); toast.success('Updated'); }
    else { await db.profitCenters.add({ ...form, createdAt: new Date().toISOString() }); toast.success('Created'); }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (editing?.id) { await db.profitCenters.delete(editing.id); toast.success('Deleted'); setDialogOpen(false); }
  };

  const columns: Column<ProfitCenter>[] = [
    { key: 'code', label: 'Code', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'segment', label: 'Segment', sortable: true },
    { key: 'manager', label: 'Manager' },
    { key: 'revenue', label: 'Revenue', sortable: true, render: (r) => <span className="font-mono text-green-700">{formatCurrency(r.revenue)}</span>, className: 'text-right' },
    { key: 'costs', label: 'Costs', sortable: true, render: (r) => <span className="font-mono text-red-700">{formatCurrency(r.costs)}</span>, className: 'text-right' },
    { key: 'profit', label: 'Profit', render: (r) => {
      const profit = r.revenue - r.costs;
      return <span className={`font-mono font-bold ${profit >= 0 ? 'text-green-700' : 'text-red-700'}`}>{formatCurrency(profit)}</span>;
    }, className: 'text-right' },
    { key: 'margin', label: 'Margin', render: (r) => {
      const margin = r.revenue > 0 ? ((r.revenue - r.costs) / r.revenue) * 100 : 0;
      return <span className="font-mono">{formatPercent(margin)}</span>;
    }},
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Controlling', path: '/controlling/profit-centers' }, { label: 'Profit Centers' }]} />
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Profit Centers</h1><p className="text-muted-foreground mt-1">Revenue and profitability analysis</p></div>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />New Profit Center</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <KPICard title="Total Revenue" value={formatCurrency(totalRevenue)} icon={<TrendingUp size={20} />} color="bg-sap-green" />
        <KPICard title="Total Costs" value={formatCurrency(totalCosts)} icon={<DollarSign size={20} />} color="bg-sap-orange" />
        <KPICard title="Net Profit" value={formatCurrency(totalProfit)} change={`${formatPercent(totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0)} margin`} trend="up" icon={<BarChart3 size={20} />} color="bg-sap-blue" />
      </div>

      <DataTable data={profitCenters} columns={columns} searchPlaceholder="Search profit centers..." onRowClick={openEdit} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Profit Center' : 'New Profit Center'}</DialogTitle></DialogHeader>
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
              <div><Label>Segment</Label><Input value={form.segment} onChange={e => set('segment', e.target.value)} /></div>
              <div><Label>Manager</Label><Input value={form.manager} onChange={e => set('manager', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Revenue</Label><Input type="number" value={form.revenue} onChange={e => set('revenue', Number(e.target.value))} /></div>
              <div><Label>Costs</Label><Input type="number" value={form.costs} onChange={e => set('costs', Number(e.target.value))} /></div>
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
