import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type LeaveRequest } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { KPICard } from '@/components/shared/KPICard';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { formatDate } from '@/lib/format';
import { Plus, Clock, CheckCircle2, XCircle, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export default function LeaveRequests() {
  const requests = useLiveQuery(() => db.leaveRequests.toArray());
  const employees = useLiveQuery(() => db.employees.toArray());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<LeaveRequest | null>(null);
  const [form, setForm] = useState({ requestNumber: '', employeeId: 0, type: 'Annual' as LeaveRequest['type'], startDate: '', endDate: '', days: 0, status: 'Pending' as LeaveRequest['status'], reason: '' });

  if (!requests || !employees) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const pending = requests.filter(r => r.status === 'Pending').length;
  const approved = requests.filter(r => r.status === 'Approved').length;
  const totalDays = requests.filter(r => r.status === 'Approved').reduce((s, r) => s + r.days, 0);

  const openCreate = () => {
    setEditing(null);
    setForm({ requestNumber: `LR-${new Date().getFullYear()}-${String(requests.length + 1).padStart(3, '0')}`, employeeId: employees[0]?.id || 0, type: 'Annual', startDate: '', endDate: '', days: 0, status: 'Pending', reason: '' });
    setDialogOpen(true);
  };

  const openEdit = (lr: LeaveRequest) => {
    setEditing(lr);
    setForm({ requestNumber: lr.requestNumber, employeeId: lr.employeeId, type: lr.type, startDate: lr.startDate, endDate: lr.endDate, days: lr.days, status: lr.status, reason: lr.reason });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.employeeId || !form.startDate) { toast.error('Employee and dates required'); return; }
    if (editing?.id) { await db.leaveRequests.update(editing.id, form); toast.success('Updated'); }
    else { await db.leaveRequests.add({ ...form, createdAt: new Date().toISOString() }); toast.success('Created'); }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (editing?.id) { await db.leaveRequests.delete(editing.id); toast.success('Deleted'); setDialogOpen(false); }
  };

  const columns: Column<LeaveRequest>[] = [
    { key: 'requestNumber', label: 'Request #', sortable: true },
    { key: 'employeeId', label: 'Employee', render: (r) => { const e = employees.find(e => e.id === r.employeeId); return e ? `${e.firstName} ${e.lastName}` : 'Unknown'; }},
    { key: 'type', label: 'Type', sortable: true },
    { key: 'startDate', label: 'Start', sortable: true, render: (r) => formatDate(r.startDate) },
    { key: 'endDate', label: 'End', render: (r) => formatDate(r.endDate) },
    { key: 'days', label: 'Days', sortable: true },
    { key: 'reason', label: 'Reason' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <Breadcrumbs items={[{ label: 'HCM', path: '/hcm/leave' }, { label: 'Leave Requests' }]} />
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Leave Requests</h1><p className="text-muted-foreground mt-1">Manage employee leave</p></div>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />New Request</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard title="Total Requests" value={String(requests.length)} icon={<Calendar size={20} />} color="bg-sap-blue" />
        <KPICard title="Pending" value={String(pending)} icon={<Clock size={20} />} color="bg-sap-orange" />
        <KPICard title="Approved" value={String(approved)} icon={<CheckCircle2 size={20} />} color="bg-sap-green" />
        <KPICard title="Total Days (Approved)" value={String(totalDays)} icon={<XCircle size={20} />} color="bg-sap-purple" />
      </div>

      <DataTable data={requests} columns={columns} searchPlaceholder="Search requests..." onRowClick={openEdit}
        filterOptions={[
          { key: 'type', label: 'Type', options: ['Annual', 'Sick', 'Personal', 'Maternity', 'Paternity'].map(s => ({ value: s, label: s })) },
          { key: 'status', label: 'Status', options: ['Pending', 'Approved', 'Rejected'].map(s => ({ value: s, label: s })) },
        ]} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Leave Request' : 'New Leave Request'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Request #</Label><Input value={form.requestNumber} readOnly className="bg-muted" /></div>
              <div><Label>Employee</Label>
                <Select value={String(form.employeeId)} onValueChange={v => set('employeeId', Number(v))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{employees.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.firstName} {e.lastName}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Type</Label>
                <Select value={form.type} onValueChange={v => set('type', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['Annual', 'Sick', 'Personal', 'Maternity', 'Paternity'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Status</Label>
                <Select value={form.status} onValueChange={v => set('status', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['Pending', 'Approved', 'Rejected'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div><Label>Start Date</Label><Input type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} /></div>
              <div><Label>End Date</Label><Input type="date" value={form.endDate} onChange={e => set('endDate', e.target.value)} /></div>
              <div><Label>Days</Label><Input type="number" value={form.days} onChange={e => set('days', Number(e.target.value))} /></div>
            </div>
            <div><Label>Reason</Label><Textarea value={form.reason} onChange={e => set('reason', e.target.value)} /></div>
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
