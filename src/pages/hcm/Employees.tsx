import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Employee } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { KPICard } from '@/components/shared/KPICard';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency, formatDate } from '@/lib/format';
import { Plus, Users, UserCheck, Building2, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

const emptyForm = { employeeId: '', firstName: '', lastName: '', email: '', phone: '', department: '', position: '', managerId: undefined as number | undefined, hireDate: '', salary: 0, status: 'Active' as Employee['status'] };

export default function Employees() {
  const employees = useLiveQuery(() => db.employees.toArray());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState(emptyForm);

  if (!employees) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const activeCount = employees.filter(e => e.status === 'Active').length;
  const departments = [...new Set(employees.map(e => e.department))];
  const avgSalary = employees.length > 0 ? employees.reduce((s, e) => s + e.salary, 0) / employees.length : 0;

  const openCreate = () => { setEditing(null); setForm({ ...emptyForm, employeeId: `EMP-${String(employees.length + 1).padStart(3, '0')}` }); setDialogOpen(true); };
  const openEdit = (e: Employee) => { setEditing(e); setForm({ employeeId: e.employeeId, firstName: e.firstName, lastName: e.lastName, email: e.email, phone: e.phone, department: e.department, position: e.position, managerId: e.managerId, hireDate: e.hireDate, salary: e.salary, status: e.status }); setDialogOpen(true); };

  const handleSave = async () => {
    if (!form.firstName || !form.lastName) { toast.error('Name is required'); return; }
    if (editing?.id) { await db.employees.update(editing.id, form); toast.success('Updated'); }
    else { await db.employees.add({ ...form, createdAt: new Date().toISOString() }); toast.success('Created'); }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (editing?.id) { await db.employees.delete(editing.id); toast.success('Deleted'); setDialogOpen(false); }
  };

  const columns: Column<Employee>[] = [
    { key: 'employeeId', label: 'ID', sortable: true },
    { key: 'name', label: 'Name', sortable: true, render: (r) => `${r.firstName} ${r.lastName}` },
    { key: 'position', label: 'Position' },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'hireDate', label: 'Hire Date', sortable: true, render: (r) => formatDate(r.hireDate) },
    { key: 'salary', label: 'Salary', sortable: true, render: (r) => <span className="font-mono">{formatCurrency(r.salary)}</span>, className: 'text-right' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <Breadcrumbs items={[{ label: 'HCM', path: '/hcm/employees' }, { label: 'Employee Directory' }]} />
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Employee Directory</h1><p className="text-muted-foreground mt-1">Manage employee records</p></div>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />New Employee</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard title="Total Employees" value={String(employees.length)} icon={<Users size={20} />} color="bg-sap-blue" />
        <KPICard title="Active" value={String(activeCount)} icon={<UserCheck size={20} />} color="bg-sap-green" />
        <KPICard title="Departments" value={String(departments.length)} icon={<Building2 size={20} />} color="bg-sap-purple" />
        <KPICard title="Avg. Salary" value={formatCurrency(avgSalary)} icon={<DollarSign size={20} />} color="bg-sap-orange" />
      </div>

      <DataTable data={employees} columns={columns} searchPlaceholder="Search employees..." onRowClick={openEdit}
        filterOptions={[
          { key: 'department', label: 'Department', options: departments.map(d => ({ value: d, label: d })) },
          { key: 'status', label: 'Status', options: ['Active', 'On Leave', 'Terminated'].map(s => ({ value: s, label: s })) },
        ]} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader><DialogTitle>{editing ? 'Edit Employee' : 'New Employee'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Employee ID</Label><Input value={form.employeeId} onChange={e => set('employeeId', e.target.value)} /></div>
              <div><Label>Status</Label>
                <Select value={form.status} onValueChange={v => set('status', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['Active', 'On Leave', 'Terminated'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>First Name</Label><Input value={form.firstName} onChange={e => set('firstName', e.target.value)} /></div>
              <div><Label>Last Name</Label><Input value={form.lastName} onChange={e => set('lastName', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Email</Label><Input value={form.email} onChange={e => set('email', e.target.value)} /></div>
              <div><Label>Phone</Label><Input value={form.phone} onChange={e => set('phone', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Department</Label><Input value={form.department} onChange={e => set('department', e.target.value)} /></div>
              <div><Label>Position</Label><Input value={form.position} onChange={e => set('position', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Manager</Label>
                <Select value={form.managerId ? String(form.managerId) : 'none'} onValueChange={v => set('managerId', v === 'none' ? undefined : Number(v))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {employees.filter(e => e.id !== editing?.id).map(e => <SelectItem key={e.id} value={String(e.id)}>{e.firstName} {e.lastName}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Hire Date</Label><Input type="date" value={form.hireDate} onChange={e => set('hireDate', e.target.value)} /></div>
            </div>
            <div><Label>Salary</Label><Input type="number" value={form.salary} onChange={e => set('salary', Number(e.target.value))} /></div>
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
