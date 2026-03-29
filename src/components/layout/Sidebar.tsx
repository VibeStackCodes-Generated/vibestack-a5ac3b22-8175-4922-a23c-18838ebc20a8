import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, DollarSign, ShoppingCart, Package, TrendingUp,
  Users, BarChart3, ChevronDown, ChevronRight, Menu, X, Database
} from 'lucide-react';
import { cn } from '@/lib/utils';

const modules = [
  {
    label: 'Dashboard', icon: LayoutDashboard, path: '/',
  },
  {
    label: 'Finance', icon: DollarSign, children: [
      { label: 'General Ledger', path: '/finance/gl' },
      { label: 'Journal Entries', path: '/finance/journal' },
      { label: 'Trial Balance', path: '/finance/trial-balance' },
    ],
  },
  {
    label: 'Procurement', icon: ShoppingCart, children: [
      { label: 'Purchase Requisitions', path: '/procurement/requisitions' },
      { label: 'Purchase Orders', path: '/procurement/orders' },
      { label: 'Vendor Master', path: '/procurement/vendors' },
    ],
  },
  {
    label: 'Materials', icon: Package, children: [
      { label: 'Inventory Overview', path: '/materials/inventory' },
      { label: 'Stock Movements', path: '/materials/movements' },
      { label: 'Material Master', path: '/materials/master' },
    ],
  },
  {
    label: 'Sales', icon: TrendingUp, children: [
      { label: 'Sales Orders', path: '/sales/orders' },
      { label: 'Deliveries', path: '/sales/deliveries' },
      { label: 'Billing', path: '/sales/billing' },
      { label: 'Customer Master', path: '/sales/customers' },
    ],
  },
  {
    label: 'Controlling', icon: BarChart3, children: [
      { label: 'Cost Centers', path: '/controlling/cost-centers' },
      { label: 'Profit Centers', path: '/controlling/profit-centers' },
      { label: 'Internal Orders', path: '/controlling/orders' },
    ],
  },
  {
    label: 'HCM', icon: Users, children: [
      { label: 'Employee Directory', path: '/hcm/employees' },
      { label: 'Org Chart', path: '/hcm/org-chart' },
      { label: 'Leave Requests', path: '/hcm/leave' },
    ],
  },
  {
    label: 'Data Management', icon: Database, path: '/data-management',
  },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const location = useLocation();
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    modules.forEach(m => {
      if (m.children?.some(c => location.pathname.startsWith(c.path))) {
        init[m.label] = true;
      }
    });
    return init;
  });

  const toggle = (label: string) => {
    setExpanded(prev => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-64 bg-sap-shell text-sidebar-foreground flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static lg:z-auto',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-sap-blue flex items-center justify-center">
              <span className="text-white font-bold text-sm">ERP</span>
            </div>
            <span className="font-semibold text-white text-lg">SAP Lite</span>
          </div>
          <button onClick={onClose} className="lg:hidden text-sidebar-foreground hover:text-white">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-2">
          {modules.map((mod) => {
            const Icon = mod.icon;
            const isActive = mod.path ? location.pathname === mod.path : mod.children?.some(c => location.pathname.startsWith(c.path));
            const isExpanded = expanded[mod.label];

            if (mod.path) {
              return (
                <Link
                  key={mod.label}
                  to={mod.path}
                  onClick={onClose}
                  className={cn(
                    'flex items-center gap-3 px-5 py-2.5 text-sm transition-colors',
                    isActive ? 'bg-sidebar-accent text-white' : 'hover:bg-sap-shell-hover hover:text-white'
                  )}
                >
                  <Icon size={18} />
                  {mod.label}
                </Link>
              );
            }

            return (
              <div key={mod.label}>
                <button
                  onClick={() => toggle(mod.label)}
                  className={cn(
                    'flex items-center gap-3 px-5 py-2.5 text-sm w-full transition-colors',
                    isActive ? 'text-white' : 'hover:bg-sap-shell-hover hover:text-white'
                  )}
                >
                  <Icon size={18} />
                  <span className="flex-1 text-left">{mod.label}</span>
                  {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
                {isExpanded && mod.children && (
                  <div className="ml-4 border-l border-sidebar-border">
                    {mod.children.map((child) => (
                      <Link
                        key={child.path}
                        to={child.path}
                        onClick={onClose}
                        className={cn(
                          'block pl-7 pr-5 py-2 text-sm transition-colors',
                          location.pathname === child.path
                            ? 'text-white bg-sidebar-accent'
                            : 'hover:bg-sap-shell-hover hover:text-white'
                        )}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="px-5 py-3 border-t border-sidebar-border text-xs text-sidebar-muted-foreground">
          SAP Lite ERP v1.0
        </div>
      </aside>
    </>
  );
}

export function SidebarTrigger({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="lg:hidden p-2 hover:bg-muted rounded-md">
      <Menu size={20} />
    </button>
  );
}
