import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Vendor } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

const emptyForm = { code: '', name: '', contact: '', email: '', phone: '', address: '', city: '', country: '', paymentTerms: 'Net 30', status: 'Active' as Vendor['status'] };

export default function Vendors() {
  const vendors = useLiveQuery(() => db.vendors.toArray());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Vendor | null>(null);
  const [form, setForm] = useState(emptyForm);

  if (!vendors) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const openCreate = () => { setEditing(null); setForm({ ...emptyForm, code: `V-${1000 + vendors.length + 1}` }); setDialogOpen(true); };
  const openEdit = (v: Vendor) => { setEditing(v); setForm({ code: v.code, name: v.name, contact: v.contact, email: v.email, phone: v.phone, address: v.address, city: v.city, country: v.country, paymentTerms: v.paymentTerms, status: v.status }); setDialogOpen(true); };

  const handleSave = async () => {
    if (!form.name) { toast.error('Name is required'); return; }
    if (editing?.id) {
      await db.vendors.update(editing.id, form);
      toast.success('Vendor updated');
    } else {
      await db.vendors.add({ ...form, createdAt: new Date().toISOString() });
      toast.success('Vendor created');
    }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (editing?.id) { await db.vendors.delete(editing.id); toast.success('Vendor deleted'); setDialogOpen(false); }
  };

  const columns: Column<Vendor>[] = [
    { key: 'code', label: 'Vendor Code', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'contact', label: 'Contact Person' },
    { key: 'city', label: 'City', sortable: true },
    { key: 'country', label: 'Country', sortable: true },
    { key: 'paymentTerms', label: 'Payment Terms' },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
  ];

  const set = (key: string, val: string) => setForm(f => ({ ...f, [key]: val }));

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Procurement', path: '/procurement/vendors' }, { label: 'Vendor Master' }]} />
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Vendor Master</h1><p className="text-muted-foreground mt-1">Manage supplier information</p></div>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />New Vendor</Button>
      </div>

      <DataTable data={vendors} columns={columns} searchPlaceholder="Search vendors..." onRowClick={openEdit}
        filterOptions={[{ key: 'status', label: 'Status', options: ['Active', 'Inactive', 'Blocked'].map(s => ({ value: s, label: s })) }]} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader><DialogTitle>{editing ? 'Edit Vendor' : 'New Vendor'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Vendor Code</Label><Input value={form.code} onChange={e => set('code', e.target.value)} /></div>
              <div><Label>Status</Label>
                <Select value={form.status} onValueChange={v => set('status', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['Active', 'Inactive', 'Blocked'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Company Name</Label><Input value={form.name} onChange={e => set('name', e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Contact Person</Label><Input value={form.contact} onChange={e => set('contact', e.target.value)} /></div>
              <div><Label>Email</Label><Input value={form.email} onChange={e => set('email', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Phone</Label><Input value={form.phone} onChange={e => set('phone', e.target.value)} /></div>
              <div><Label>Payment Terms</Label><Input value={form.paymentTerms} onChange={e => set('paymentTerms', e.target.value)} /></div>
            </div>
            <div><Label>Address</Label><Input value={form.address} onChange={e => set('address', e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>City</Label><Input value={form.city} onChange={e => set('city', e.target.value)} /></div>
              <div><Label>Country</Label><Input value={form.country} onChange={e => set('country', e.target.value)} /></div>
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
