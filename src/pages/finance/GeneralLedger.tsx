import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type GLAccount } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { KPICard } from '@/components/shared/KPICard';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency } from '@/lib/format';
import { Plus, DollarSign, TrendingUp, TrendingDown, Scale } from 'lucide-react';
import { toast } from 'sonner';

export default function GeneralLedger() {
  const accounts = useLiveQuery(() => db.glAccounts.toArray());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<GLAccount | null>(null);
  const [form, setForm] = useState({ code: '', name: '', type: 'Asset' as GLAccount['type'], balance: 0, currency: 'USD' });

  if (!accounts) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const totalAssets = accounts.filter(a => a.type === 'Asset').reduce((s, a) => s + a.balance, 0);
  const totalLiabilities = accounts.filter(a => a.type === 'Liability').reduce((s, a) => s + a.balance, 0);
  const totalEquity = accounts.filter(a => a.type === 'Equity').reduce((s, a) => s + a.balance, 0);
  const totalRevenue = accounts.filter(a => a.type === 'Revenue').reduce((s, a) => s + a.balance, 0);

  const openCreate = () => {
    setEditing(null);
    setForm({ code: '', name: '', type: 'Asset', balance: 0, currency: 'USD' });
    setDialogOpen(true);
  };

  const openEdit = (account: GLAccount) => {
    setEditing(account);
    setForm({ code: account.code, name: account.name, type: account.type, balance: account.balance, currency: account.currency });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.code || !form.name) { toast.error('Code and name are required'); return; }
    if (editing?.id) {
      await db.glAccounts.update(editing.id, { ...form });
      toast.success('Account updated');
    } else {
      await db.glAccounts.add({ ...form, createdAt: new Date().toISOString() });
      toast.success('Account created');
    }
    setDialogOpen(false);
  };

  const handleDelete = async (id: number) => {
    await db.glAccounts.delete(id);
    toast.success('Account deleted');
    setDialogOpen(false);
  };

  const columns: Column<GLAccount>[] = [
    { key: 'code', label: 'Account Code', sortable: true },
    { key: 'name', label: 'Account Name', sortable: true },
    { key: 'type', label: 'Type', sortable: true, render: (row) => <StatusBadge status={row.type} /> },
    { key: 'balance', label: 'Balance', sortable: true, render: (row) => <span className="font-mono">{formatCurrency(row.balance)}</span>, className: 'text-right' },
    { key: 'currency', label: 'Currency' },
  ];

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Finance', path: '/finance/gl' }, { label: 'General Ledger' }]} />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">General Ledger</h1>
          <p className="text-muted-foreground mt-1">Chart of accounts and balances</p>
        </div>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />New Account</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard title="Total Assets" value={formatCurrency(totalAssets)} icon={<DollarSign size={20} />} color="bg-sap-blue" />
        <KPICard title="Total Liabilities" value={formatCurrency(totalLiabilities)} icon={<TrendingDown size={20} />} color="bg-sap-red" />
        <KPICard title="Total Equity" value={formatCurrency(totalEquity)} icon={<Scale size={20} />} color="bg-sap-green" />
        <KPICard title="Total Revenue" value={formatCurrency(totalRevenue)} icon={<TrendingUp size={20} />} color="bg-sap-purple" />
      </div>

      <DataTable
        data={accounts}
        columns={columns}
        searchPlaceholder="Search accounts..."
        onRowClick={openEdit}
        filterOptions={[
          { key: 'type', label: 'Type', options: ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'].map(t => ({ value: t, label: t })) },
        ]}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Account' : 'New GL Account'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Account Code</Label><Input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} /></div>
              <div>
                <Label>Type</Label>
                <Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v as GLAccount['type'] }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Account Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Balance</Label><Input type="number" value={form.balance} onChange={e => setForm(f => ({ ...f, balance: Number(e.target.value) }))} /></div>
              <div><Label>Currency</Label><Input value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))} /></div>
            </div>
          </div>
          <DialogFooter className="flex gap-2">
            {editing?.id && <Button variant="destructive" onClick={() => handleDelete(editing.id!)}>Delete</Button>}
            <Button onClick={handleSave}>{editing ? 'Update' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
