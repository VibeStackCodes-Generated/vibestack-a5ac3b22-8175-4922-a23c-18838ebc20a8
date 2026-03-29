import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Material } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { formatCurrency, formatNumber } from '@/lib/format';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

const emptyForm = { code: '', name: '', description: '', category: 'Raw Materials', uom: 'EA', unitPrice: 0, stockQuantity: 0, reorderLevel: 0, warehouseLocation: '', status: 'Active' as Material['status'] };

export default function MaterialMaster() {
  const materials = useLiveQuery(() => db.materials.toArray());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Material | null>(null);
  const [form, setForm] = useState(emptyForm);

  if (!materials) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const openCreate = () => { setEditing(null); setForm({ ...emptyForm, code: `MAT-${String(materials.length + 1).padStart(3, '0')}` }); setDialogOpen(true); };
  const openEdit = (m: Material) => { setEditing(m); setForm({ code: m.code, name: m.name, description: m.description, category: m.category, uom: m.uom, unitPrice: m.unitPrice, stockQuantity: m.stockQuantity, reorderLevel: m.reorderLevel, warehouseLocation: m.warehouseLocation, status: m.status }); setDialogOpen(true); };

  const handleSave = async () => {
    if (!form.name) { toast.error('Name is required'); return; }
    if (editing?.id) {
      await db.materials.update(editing.id, form);
      toast.success('Material updated');
    } else {
      await db.materials.add({ ...form, createdAt: new Date().toISOString() });
      toast.success('Material created');
    }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (editing?.id) { await db.materials.delete(editing.id); toast.success('Deleted'); setDialogOpen(false); }
  };

  const columns: Column<Material>[] = [
    { key: 'code', label: 'Code', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'uom', label: 'UoM' },
    { key: 'unitPrice', label: 'Unit Price', sortable: true, render: (r) => <span className="font-mono">{formatCurrency(r.unitPrice)}</span>, className: 'text-right' },
    { key: 'stockQuantity', label: 'Stock', sortable: true, render: (r) => <span className="font-mono">{formatNumber(r.stockQuantity)}</span> },
    { key: 'warehouseLocation', label: 'Location' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Materials', path: '/materials/master' }, { label: 'Material Master' }]} />
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Material Master</h1><p className="text-muted-foreground mt-1">Manage material data</p></div>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />New Material</Button>
      </div>

      <DataTable data={materials} columns={columns} searchPlaceholder="Search materials..." onRowClick={openEdit}
        filterOptions={[
          { key: 'category', label: 'Category', options: [...new Set(materials.map(m => m.category))].map(c => ({ value: c, label: c })) },
          { key: 'status', label: 'Status', options: ['Active', 'Inactive', 'Discontinued'].map(s => ({ value: s, label: s })) },
        ]} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader><DialogTitle>{editing ? 'Edit Material' : 'New Material'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Material Code</Label><Input value={form.code} onChange={e => set('code', e.target.value)} /></div>
              <div><Label>Status</Label>
                <Select value={form.status} onValueChange={v => set('status', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['Active', 'Inactive', 'Discontinued'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Name</Label><Input value={form.name} onChange={e => set('name', e.target.value)} /></div>
            <div><Label>Description</Label><Textarea value={form.description} onChange={e => set('description', e.target.value)} /></div>
            <div className="grid grid-cols-3 gap-4">
              <div><Label>Category</Label><Input value={form.category} onChange={e => set('category', e.target.value)} /></div>
              <div><Label>UoM</Label><Input value={form.uom} onChange={e => set('uom', e.target.value)} /></div>
              <div><Label>Unit Price</Label><Input type="number" step="0.01" value={form.unitPrice} onChange={e => set('unitPrice', Number(e.target.value))} /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div><Label>Stock Qty</Label><Input type="number" value={form.stockQuantity} onChange={e => set('stockQuantity', Number(e.target.value))} /></div>
              <div><Label>Reorder Level</Label><Input type="number" value={form.reorderLevel} onChange={e => set('reorderLevel', Number(e.target.value))} /></div>
              <div><Label>Warehouse</Label><Input value={form.warehouseLocation} onChange={e => set('warehouseLocation', e.target.value)} /></div>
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
