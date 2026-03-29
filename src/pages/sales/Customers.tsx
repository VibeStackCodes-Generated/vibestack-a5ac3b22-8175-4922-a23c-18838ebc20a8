import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Customer } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency } from '@/lib/format';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

const emptyForm = { code: '', name: '', contact: '', email: '', phone: '', address: '', city: '', country: '', creditLimit: 0, paymentTerms: 'Net 30', status: 'Active' as Customer['status'] };

export default function Customers() {
  const customers = useLiveQuery(() => db.customers.toArray());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState(emptyForm);

  if (!customers) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const openCreate = () => { setEditing(null); setForm({ ...emptyForm, code: `C-${2000 + customers.length + 1}` }); setDialogOpen(true); };
  const openEdit = (c: Customer) => { setEditing(c); setForm({ code: c.code, name: c.name, contact: c.contact, email: c.email, phone: c.phone, address: c.address, city: c.city, country: c.country, creditLimit: c.creditLimit, paymentTerms: c.paymentTerms, status: c.status }); setDialogOpen(true); };

  const handleSave = async () => {
    if (!form.name) { toast.error('Name is required'); return; }
    if (editing?.id) {
      await db.customers.update(editing.id, form);
      toast.success('Customer updated');
    } else {
      await db.customers.add({ ...form, createdAt: new Date().toISOString() });
      toast.success('Customer created');
    }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (editing?.id) { await db.customers.delete(editing.id); toast.success('Deleted'); setDialogOpen(false); }
  };

  const columns: Column<Customer>[] = [
    { key: 'code', label: 'Code', sortable: true },
    { key: 'name', label: 'Company Name', sortable: true },
    { key: 'contact', label: 'Contact' },
    { key: 'city', label: 'City', sortable: true },
    { key: 'country', label: 'Country', sortable: true },
    { key: 'creditLimit', label: 'Credit Limit', sortable: true, render: (r) => <span className="font-mono">{formatCurrency(r.creditLimit)}</span>, className: 'text-right' },
    { key: 'paymentTerms', label: 'Terms' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Sales', path: '/sales/customers' }, { label: 'Customer Master' }]} />
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Customer Master</h1><p className="text-muted-foreground mt-1">Manage customer information</p></div>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />New Customer</Button>
      </div>

      <DataTable data={customers} columns={columns} searchPlaceholder="Search customers..." onRowClick={openEdit}
        filterOptions={[{ key: 'status', label: 'Status', options: ['Active', 'Inactive', 'Blocked'].map(s => ({ value: s, label: s })) }]} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader><DialogTitle>{editing ? 'Edit Customer' : 'New Customer'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Customer Code</Label><Input value={form.code} onChange={e => set('code', e.target.value)} /></div>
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
              <div><Label>Credit Limit</Label><Input type="number" value={form.creditLimit} onChange={e => set('creditLimit', Number(e.target.value))} /></div>
            </div>
            <div><Label>Address</Label><Input value={form.address} onChange={e => set('address', e.target.value)} /></div>
            <div className="grid grid-cols-3 gap-4">
              <div><Label>City</Label><Input value={form.city} onChange={e => set('city', e.target.value)} /></div>
              <div><Label>Country</Label><Input value={form.country} onChange={e => set('country', e.target.value)} /></div>
              <div><Label>Payment Terms</Label><Input value={form.paymentTerms} onChange={e => set('paymentTerms', e.target.value)} /></div>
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
