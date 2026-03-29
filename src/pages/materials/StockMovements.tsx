import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type StockMovement } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatNumber, formatDate } from '@/lib/format';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

export default function StockMovements() {
  const movements = useLiveQuery(() => db.stockMovements.toArray());
  const materials = useLiveQuery(() => db.materials.toArray());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ movementNumber: '', materialId: 0, type: 'Goods Receipt' as StockMovement['type'], quantity: 0, fromLocation: '', toLocation: '', referenceDoc: '', date: '', postedBy: '' });

  if (!movements || !materials) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const openCreate = () => {
    const prefix = 'GR';
    setForm({ movementNumber: `${prefix}-${new Date().getFullYear()}-${String(movements.length + 1).padStart(3, '0')}`, materialId: materials[0]?.id || 0, type: 'Goods Receipt', quantity: 0, fromLocation: '', toLocation: '', referenceDoc: '', date: new Date().toISOString().split('T')[0], postedBy: 'Current User' });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.materialId || !form.quantity) { toast.error('Material and quantity required'); return; }
    const material = materials.find(m => m.id === form.materialId);
    if (!material) return;

    let newQty = material.stockQuantity;
    if (form.type === 'Goods Receipt') newQty += form.quantity;
    else if (form.type === 'Goods Issue') newQty -= form.quantity;

    if (newQty < 0) { toast.error('Insufficient stock'); return; }

    const prefix = form.type === 'Goods Receipt' ? 'GR' : form.type === 'Goods Issue' ? 'GI' : 'TR';
    await db.stockMovements.add({ ...form, movementNumber: `${prefix}-${new Date().getFullYear()}-${String(movements.length + 1).padStart(3, '0')}`, createdAt: new Date().toISOString() });
    await db.materials.update(material.id!, { stockQuantity: newQty });
    toast.success(`Stock movement posted. New quantity: ${formatNumber(newQty)}`);
    setDialogOpen(false);
  };

  const columns: Column<StockMovement>[] = [
    { key: 'movementNumber', label: 'Movement #', sortable: true },
    { key: 'materialId', label: 'Material', render: (r) => { const m = materials.find(m => m.id === r.materialId); return m ? `${m.code} - ${m.name}` : 'Unknown'; }},
    { key: 'type', label: 'Type', render: (r) => <StatusBadge status={r.type} /> },
    { key: 'quantity', label: 'Quantity', sortable: true, render: (r) => <span className="font-mono">{formatNumber(r.quantity)}</span> },
    { key: 'fromLocation', label: 'From' },
    { key: 'toLocation', label: 'To' },
    { key: 'referenceDoc', label: 'Reference' },
    { key: 'date', label: 'Date', sortable: true, render: (r) => formatDate(r.date) },
    { key: 'postedBy', label: 'Posted By' },
  ];

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Materials', path: '/materials/movements' }, { label: 'Stock Movements' }]} />
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Stock Movements</h1><p className="text-muted-foreground mt-1">Goods receipts, issues, and transfers</p></div>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />New Movement</Button>
      </div>

      <DataTable data={movements} columns={columns} searchPlaceholder="Search movements..."
        filterOptions={[{ key: 'type', label: 'Type', options: ['Goods Receipt', 'Goods Issue', 'Transfer'].map(s => ({ value: s, label: s })) }]} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Stock Movement</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Type</Label>
                <Select value={form.type} onValueChange={v => set('type', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['Goods Receipt', 'Goods Issue', 'Transfer'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Date</Label><Input type="date" value={form.date} onChange={e => set('date', e.target.value)} /></div>
            </div>
            <div><Label>Material</Label>
              <Select value={String(form.materialId)} onValueChange={v => set('materialId', Number(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{materials.map(m => <SelectItem key={m.id} value={String(m.id)}>{m.code} - {m.name} (Stock: {formatNumber(m.stockQuantity)})</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Quantity</Label><Input type="number" value={form.quantity} onChange={e => set('quantity', Number(e.target.value))} /></div>
              <div><Label>Reference Doc</Label><Input value={form.referenceDoc} onChange={e => set('referenceDoc', e.target.value)} /></div>
            </div>
            {(form.type === 'Goods Issue' || form.type === 'Transfer') && (
              <div><Label>From Location</Label><Input value={form.fromLocation} onChange={e => set('fromLocation', e.target.value)} /></div>
            )}
            {(form.type === 'Goods Receipt' || form.type === 'Transfer') && (
              <div><Label>To Location</Label><Input value={form.toLocation} onChange={e => set('toLocation', e.target.value)} /></div>
            )}
          </div>
          <DialogFooter><Button onClick={handleSave}>Post Movement</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
