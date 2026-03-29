import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db';
import { KPICard } from '@/components/shared/KPICard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatNumber, formatDate } from '@/lib/format';
import { DollarSign, ShoppingCart, Package, TrendingUp, Users, BarChart3, AlertTriangle, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Link } from 'react-router-dom';

const COLORS = ['hsl(213,100%,48%)', 'hsl(160,60%,45%)', 'hsl(30,80%,55%)', 'hsl(280,65%,60%)', 'hsl(340,75%,55%)'];

export default function Dashboard() {
  const glAccounts = useLiveQuery(() => db.glAccounts.toArray());
  const salesOrders = useLiveQuery(() => db.salesOrders.toArray());
  const purchaseOrders = useLiveQuery(() => db.purchaseOrders.toArray());
  const materials = useLiveQuery(() => db.materials.toArray());
  const employees = useLiveQuery(() => db.employees.toArray());
  const billingDocs = useLiveQuery(() => db.billingDocuments.toArray());
  const leaveRequests = useLiveQuery(() => db.leaveRequests.toArray());
  const costCenters = useLiveQuery(() => db.costCenters.toArray());

  if (!glAccounts || !salesOrders || !purchaseOrders || !materials || !employees || !billingDocs || !leaveRequests || !costCenters) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;
  }

  const totalRevenue = glAccounts.filter(a => a.type === 'Revenue').reduce((s, a) => s + a.balance, 0);
  const totalExpenses = glAccounts.filter(a => a.type === 'Expense').reduce((s, a) => s + a.balance, 0);
  const cashBalance = glAccounts.find(a => a.code === '1000')?.balance || 0;
  const arBalance = glAccounts.find(a => a.code === '1100')?.balance || 0;
  const openSOs = salesOrders.filter(s => s.status !== 'Closed').length;
  const openPOs = purchaseOrders.filter(p => p.status !== 'Closed' && p.status !== 'Received').length;
  const lowStockItems = materials.filter(m => m.stockQuantity <= m.reorderLevel).length;
  const pendingLeaves = leaveRequests.filter(l => l.status === 'Pending').length;

  const revenueByType = glAccounts.filter(a => a.type === 'Revenue').map(a => ({ name: a.name.replace(' Revenue', '').replace('Other ', ''), value: a.balance }));
  const expenseBreakdown = glAccounts.filter(a => a.type === 'Expense').map(a => ({ name: a.name.replace(' & ', '/'), value: a.balance }));
  const costCenterData = costCenters.map(cc => ({ name: cc.code, budget: cc.budget, actual: cc.actualSpend }));

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Enterprise Dashboard</h1>
        <p className="text-muted-foreground mt-1">Real-time overview of business operations</p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard title="Total Revenue" value={formatCurrency(totalRevenue)} change="+12.5% vs last quarter" trend="up" icon={<DollarSign size={20} />} color="bg-sap-blue" />
        <KPICard title="Cash Position" value={formatCurrency(cashBalance)} change="+8.2% vs last month" trend="up" icon={<TrendingUp size={20} />} color="bg-sap-green" />
        <KPICard title="Open Sales Orders" value={String(openSOs)} change={`${formatCurrency(salesOrders.filter(s => s.status !== 'Closed').reduce((s, o) => s + o.totalAmount, 0))} pipeline`} trend="neutral" icon={<ShoppingCart size={20} />} color="bg-sap-orange" />
        <KPICard title="Active Employees" value={String(employees.filter(e => e.status === 'Active').length)} change={`${pendingLeaves} pending leave requests`} trend="neutral" icon={<Users size={20} />} color="bg-sap-purple" />
      </div>

      {/* Second KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard title="Accounts Receivable" value={formatCurrency(arBalance)} change="2 invoices outstanding" trend="neutral" icon={<DollarSign size={20} />} color="bg-sap-blue" />
        <KPICard title="Open Purchase Orders" value={String(openPOs)} change={`${formatCurrency(purchaseOrders.filter(p => p.status !== 'Closed' && p.status !== 'Received').reduce((s, o) => s + o.totalAmount, 0))} committed`} trend="neutral" icon={<Package size={20} />} color="bg-sap-orange" />
        <KPICard title="Low Stock Alerts" value={String(lowStockItems)} change={lowStockItems > 0 ? 'Items below reorder level' : 'All items stocked'} trend={lowStockItems > 0 ? 'down' : 'up'} icon={<AlertTriangle size={20} />} color={lowStockItems > 0 ? 'bg-sap-red' : 'bg-sap-green'} />
        <KPICard title="Net Income" value={formatCurrency(totalRevenue - totalExpenses)} change={`${((totalRevenue - totalExpenses) / totalRevenue * 100).toFixed(1)}% margin`} trend="up" icon={<BarChart3 size={20} />} color="bg-sap-green" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revenue Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={revenueByType} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value">
                  {revenueByType.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-4 justify-center mt-2">
              {revenueByType.map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span>{item.name}: {formatCurrency(item.value)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cost Center Budget vs Actual</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={costCenterData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,13%,91%)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Bar dataKey="budget" fill="hsl(213,100%,48%)" radius={[4, 4, 0, 0]} name="Budget" />
                <Bar dataKey="actual" fill="hsl(30,80%,55%)" radius={[4, 4, 0, 0]} name="Actual" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Sales Orders</CardTitle>
            <Link to="/sales/orders" className="text-sm text-sap-blue hover:underline">View All</Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {salesOrders.slice(0, 5).map(so => (
                <div key={so.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="font-medium text-sm">{so.soNumber}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(so.date)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">{formatCurrency(so.totalAmount)}</span>
                    <StatusBadge status={so.status} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Purchase Orders</CardTitle>
            <Link to="/procurement/orders" className="text-sm text-sap-blue hover:underline">View All</Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {purchaseOrders.slice(0, 5).map(po => (
                <div key={po.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="font-medium text-sm">{po.poNumber}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(po.date)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">{formatCurrency(po.totalAmount)}</span>
                    <StatusBadge status={po.status} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
