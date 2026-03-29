import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type JournalEntry, type JournalLine } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/format';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function JournalEntries() {
  const entries = useLiveQuery(() => db.journalEntries.toArray());
  const allLines = useLiveQuery(() => db.journalLines.toArray());
  const accounts = useLiveQuery(() => db.glAccounts.toArray());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [form, setForm] = useState({ entryNumber: '', date: '', description: '', status: 'Draft' as JournalEntry['status'] });
  const [lines, setLines] = useState<{ accountId: number; debit: number; credit: number; description: string }[]>([]);

  if (!entries || !allLines || !accounts) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const openCreate = () => {
    setForm({ entryNumber: `JE-${new Date().getFullYear()}-${String(entries.length + 1).padStart(3, '0')}`, date: new Date().toISOString().split('T')[0], description: '', status: 'Draft' });
    setLines([{ accountId: accounts[0]?.id || 1, debit: 0, credit: 0, description: '' }]);
    setDialogOpen(true);
  };

  const openDetail = (entry: JournalEntry) => {
    setSelectedEntry(entry);
    setDetailOpen(true);
  };

  const addLine = () => setLines(l => [...l, { accountId: accounts[0]?.id || 1, debit: 0, credit: 0, description: '' }]);
  const removeLine = (i: number) => setLines(l => l.filter((_, idx) => idx !== i));

  const handleSave = async () => {
    if (!form.description) { toast.error('Description is required'); return; }
    const totalDebit = lines.reduce((s, l) => s + l.debit, 0);
    const totalCredit = lines.reduce((s, l) => s + l.credit, 0);
    if (Math.abs(totalDebit - totalCredit) > 0.01) { toast.error('Debits must equal credits'); return; }

    const entryId = await db.journalEntries.add({ ...form, createdAt: new Date().toISOString() });
    for (const line of lines) {
      await db.journalLines.add({ journalEntryId: entryId as number, ...line });
    }

    if (form.status === 'Posted') {
      for (const line of lines) {
        const account = accounts.find(a => a.id === line.accountId);
        if (account) {
          const isDebitNormal = account.type === 'Asset' || account.type === 'Expense';
          const change = isDebitNormal ? (line.debit - line.credit) : (line.credit - line.debit);
          await db.glAccounts.update(account.id!, { balance: account.balance + change });
        }
      }
    }

    toast.success('Journal entry created');
    setDialogOpen(false);
  };

  const entryLines = selectedEntry ? allLines.filter(l => l.journalEntryId === selectedEntry.id) : [];

  const columns: Column<JournalEntry>[] = [
    { key: 'entryNumber', label: 'Entry #', sortable: true },
    { key: 'date', label: 'Date', sortable: true, render: (row) => formatDate(row.date) },
    { key: 'description', label: 'Description', sortable: true },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'lines', label: 'Total', render: (row) => {
      const total = allLines.filter(l => l.journalEntryId === row.id).reduce((s, l) => s + l.debit, 0);
      return <span className="font-mono">{formatCurrency(total)}</span>;
    }, className: 'text-right' },
  ];

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Finance', path: '/finance/gl' }, { label: 'Journal Entries' }]} />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Journal Entries</h1>
          <p className="text-muted-foreground mt-1">Create and manage journal entries</p>
        </div>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />New Entry</Button>
      </div>

      <DataTable
        data={entries}
        columns={columns}
        searchPlaceholder="Search entries..."
        onRowClick={openDetail}
        filterOptions={[{ key: 'status', label: 'Status', options: ['Draft', 'Posted', 'Reversed'].map(s => ({ value: s, label: s })) }]}
      />

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedEntry?.entryNumber} - {selectedEntry?.description}</DialogTitle>
          </DialogHeader>
          {selectedEntry && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div><span className="text-muted-foreground">Date:</span> {formatDate(selectedEntry.date)}</div>
                <div><span className="text-muted-foreground">Status:</span> <StatusBadge status={selectedEntry.status} /></div>
              </div>
              <table className="w-full erp-table border rounded-lg">
                <thead><tr><th>Account</th><th className="text-right">Debit</th><th className="text-right">Credit</th><th>Description</th></tr></thead>
                <tbody>
                  {entryLines.map(line => {
                    const acct = accounts.find(a => a.id === line.accountId);
                    return (
                      <tr key={line.id}>
                        <td>{acct?.code} - {acct?.name}</td>
                        <td className="text-right font-mono">{line.debit > 0 ? formatCurrency(line.debit) : ''}</td>
                        <td className="text-right font-mono">{line.credit > 0 ? formatCurrency(line.credit) : ''}</td>
                        <td>{line.description}</td>
                      </tr>
                    );
                  })}
                  <tr className="font-bold">
                    <td>Total</td>
                    <td className="text-right font-mono">{formatCurrency(entryLines.reduce((s, l) => s + l.debit, 0))}</td>
                    <td className="text-right font-mono">{formatCurrency(entryLines.reduce((s, l) => s + l.credit, 0))}</td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New Journal Entry</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div><Label>Entry Number</Label><Input value={form.entryNumber} readOnly className="bg-muted" /></div>
              <div><Label>Date</Label><Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v as JournalEntry['status'] }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Posted">Posted</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Description</Label><Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Line Items</Label>
                <Button variant="outline" size="sm" onClick={addLine}><Plus size={14} className="mr-1" />Add Line</Button>
              </div>
              <div className="space-y-2">
                {lines.map((line, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-4">
                      <Select value={String(line.accountId)} onValueChange={v => setLines(l => l.map((ll, idx) => idx === i ? { ...ll, accountId: Number(v) } : ll))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {accounts.map(a => <SelectItem key={a.id} value={String(a.id)}>{a.code} - {a.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2"><Input type="number" placeholder="Debit" value={line.debit || ''} onChange={e => setLines(l => l.map((ll, idx) => idx === i ? { ...ll, debit: Number(e.target.value) } : ll))} /></div>
                    <div className="col-span-2"><Input type="number" placeholder="Credit" value={line.credit || ''} onChange={e => setLines(l => l.map((ll, idx) => idx === i ? { ...ll, credit: Number(e.target.value) } : ll))} /></div>
                    <div className="col-span-3"><Input placeholder="Description" value={line.description} onChange={e => setLines(l => l.map((ll, idx) => idx === i ? { ...ll, description: e.target.value } : ll))} /></div>
                    <div className="col-span-1"><Button variant="ghost" size="sm" onClick={() => removeLine(i)}><Trash2 size={14} /></Button></div>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-8 mt-3 text-sm font-medium">
                <span>Total Debit: {formatCurrency(lines.reduce((s, l) => s + l.debit, 0))}</span>
                <span>Total Credit: {formatCurrency(lines.reduce((s, l) => s + l.credit, 0))}</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSave}>Create Entry</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
