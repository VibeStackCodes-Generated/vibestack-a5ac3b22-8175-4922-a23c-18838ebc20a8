import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { KPICard } from '@/components/shared/KPICard';
import { formatCurrency, formatNumber } from '@/lib/format';
import { Package, AlertTriangle, Warehouse, DollarSign } from 'lucide-react';
import type { Material } from '@/db';

export default function Inventory() {
  const materials = useLiveQuery(() => db.materials.toArray());

  if (!materials) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const totalItems = materials.length;
  const totalValue = materials.reduce((s, m) => s + m.stockQuantity * m.unitPrice, 0);
  const lowStock = materials.filter(m => m.stockQuantity <= m.reorderLevel);
  const categories = [...new Set(materials.map(m => m.category))];

  const columns: Column<Material>[] = [
    { key: 'code', label: 'Material Code', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'stockQuantity', label: 'Stock', sortable: true, render: (r) => {
      const isLow = r.stockQuantity <= r.reorderLevel;
      return <span className={`font-mono ${isLow ? 'text-red-600 font-bold' : ''}`}>{formatNumber(r.stockQuantity)} {r.uom}</span>;
    }},
    { key: 'reorderLevel', label: 'Reorder Level', render: (r) => <span className="font-mono">{formatNumber(r.reorderLevel)}</span> },
    { key: 'unitPrice', label: 'Unit Price', sortable: true, render: (r) => <span className="font-mono">{formatCurrency(r.unitPrice)}</span>, className: 'text-right' },
    { key: 'value', label: 'Total Value', render: (r) => <span className="font-mono">{formatCurrency(r.stockQuantity * r.unitPrice)}</span>, className: 'text-right' },
    { key: 'warehouseLocation', label: 'Location' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Materials', path: '/materials/inventory' }, { label: 'Inventory Overview' }]} />
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Inventory Overview</h1>
        <p className="text-muted-foreground mt-1">Current stock levels and valuation</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard title="Total Materials" value={String(totalItems)} icon={<Package size={20} />} color="bg-sap-blue" />
        <KPICard title="Inventory Value" value={formatCurrency(totalValue)} icon={<DollarSign size={20} />} color="bg-sap-green" />
        <KPICard title="Low Stock Items" value={String(lowStock.length)} change={lowStock.length > 0 ? 'Below reorder level' : 'All stocked'} trend={lowStock.length > 0 ? 'down' : 'up'} icon={<AlertTriangle size={20} />} color={lowStock.length > 0 ? 'bg-sap-red' : 'bg-sap-green'} />
        <KPICard title="Warehouse Locations" value={String(new Set(materials.map(m => m.warehouseLocation)).size)} icon={<Warehouse size={20} />} color="bg-sap-purple" />
      </div>

      <DataTable data={materials} columns={columns} searchPlaceholder="Search materials..."
        filterOptions={[
          { key: 'category', label: 'Category', options: categories.map(c => ({ value: c, label: c })) },
          { key: 'status', label: 'Status', options: ['Active', 'Inactive', 'Discontinued'].map(s => ({ value: s, label: s })) },
        ]} />
    </div>
  );
}
