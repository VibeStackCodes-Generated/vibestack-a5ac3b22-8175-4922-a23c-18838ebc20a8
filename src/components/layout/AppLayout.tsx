import { useState, useEffect, useCallback } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Sidebar, SidebarTrigger } from './Sidebar';
import { Search, Bell, User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { db } from '@/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { seedDatabase } from '@/db/seed';

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    seedDatabase();
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const searchResults = useLiveQuery(async () => {
    if (!searchQuery || searchQuery.length < 2) return [];
    const q = searchQuery.toLowerCase();
    const results: { type: string; label: string; path: string }[] = [];

    const vendors = await db.vendors.filter(v => v.name.toLowerCase().includes(q) || v.code.toLowerCase().includes(q)).limit(3).toArray();
    vendors.forEach(v => results.push({ type: 'Vendor', label: `${v.code} - ${v.name}`, path: `/procurement/vendors` }));

    const customers = await db.customers.filter(c => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)).limit(3).toArray();
    customers.forEach(c => results.push({ type: 'Customer', label: `${c.code} - ${c.name}`, path: `/sales/customers` }));

    const materials = await db.materials.filter(m => m.name.toLowerCase().includes(q) || m.code.toLowerCase().includes(q)).limit(3).toArray();
    materials.forEach(m => results.push({ type: 'Material', label: `${m.code} - ${m.name}`, path: `/materials/master` }));

    const pos = await db.purchaseOrders.filter(p => p.poNumber.toLowerCase().includes(q)).limit(3).toArray();
    pos.forEach(p => results.push({ type: 'PO', label: p.poNumber, path: `/procurement/orders` }));

    const sos = await db.salesOrders.filter(s => s.soNumber.toLowerCase().includes(q)).limit(3).toArray();
    sos.forEach(s => results.push({ type: 'Sales Order', label: s.soNumber, path: `/sales/orders` }));

    const employees = await db.employees.filter(e => `${e.firstName} ${e.lastName}`.toLowerCase().includes(q) || e.employeeId.toLowerCase().includes(q)).limit(3).toArray();
    employees.forEach(e => results.push({ type: 'Employee', label: `${e.employeeId} - ${e.firstName} ${e.lastName}`, path: `/hcm/employees` }));

    return results;
  }, [searchQuery]);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-14 border-b bg-card flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-3">
            <SidebarTrigger onClick={() => setSidebarOpen(true)} />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground bg-muted rounded-md hover:bg-muted/80 transition-colors"
            >
              <Search size={14} />
              <span className="hidden sm:inline">Search...</span>
              <kbd className="hidden sm:inline text-xs bg-background px-1.5 py-0.5 rounded border">⌘K</kbd>
            </button>
            <button className="p-2 hover:bg-muted rounded-md relative">
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-sap-red rounded-full" />
            </button>
            <div className="w-8 h-8 rounded-full bg-sap-blue flex items-center justify-center">
              <User size={16} className="text-white" />
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>

      {/* Search Dialog */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Universal Search</DialogTitle>
          </DialogHeader>
          <Input
            placeholder="Search vendors, customers, materials, orders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
          {searchResults && searchResults.length > 0 && (
            <div className="mt-2 max-h-64 overflow-y-auto">
              {searchResults.map((r, i) => (
                <button
                  key={i}
                  onClick={() => {
                    navigate(r.path);
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="flex items-center gap-3 w-full px-3 py-2 text-sm hover:bg-muted rounded-md text-left"
                >
                  <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded min-w-[80px] text-center">
                    {r.type}
                  </span>
                  <span>{r.label}</span>
                </button>
              ))}
            </div>
          )}
          {searchQuery.length >= 2 && searchResults && searchResults.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No results found</p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
