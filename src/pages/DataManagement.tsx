import { useState } from 'react';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { exportAllData, importAllData, db } from '@/db';
import { seedDatabase } from '@/db/seed';
import { Download, Upload, RefreshCw, Trash2, Database, HardDrive } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';

export default function DataManagement() {
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleExport = async () => {
    try {
      const data = await exportAllData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `erp-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Data exported successfully');
    } catch (err) {
      toast.error('Export failed');
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        await importAllData(text);
        toast.success('Data imported successfully');
        window.location.reload();
      } catch (err) {
        toast.error('Import failed. Please check the file format.');
      }
    };
    input.click();
  };

  const handleReset = async () => {
    try {
      for (const table of db.tables) {
        await table.clear();
      }
      await seedDatabase();
      toast.success('Database reset to sample data');
      setConfirmReset(false);
      window.location.reload();
    } catch (err) {
      toast.error('Reset failed');
    }
  };

  const handleClear = async () => {
    try {
      for (const table of db.tables) {
        await table.clear();
      }
      toast.success('All data cleared');
      setConfirmClear(false);
      window.location.reload();
    } catch (err) {
      toast.error('Clear failed');
    }
  };

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Data Management' }]} />
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Data Management</h1>
        <p className="text-muted-foreground mt-1">Export, import, and manage your ERP data</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-sap-blue flex items-center justify-center">
                <Download size={20} className="text-white" />
              </div>
              <div>
                <CardTitle className="text-base">Export Data</CardTitle>
                <CardDescription>Download all data as JSON backup</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Export all tables including GL accounts, vendors, customers, materials, orders, employees, and more. The file can be used to restore data later.
            </p>
            <Button onClick={handleExport} className="w-full">
              <Download size={16} className="mr-2" />Export All Data
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-sap-green flex items-center justify-center">
                <Upload size={20} className="text-white" />
              </div>
              <div>
                <CardTitle className="text-base">Import Data</CardTitle>
                <CardDescription>Restore from a JSON backup file</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Import a previously exported JSON file. This will replace all existing data with the imported data. Make sure to export first as a backup.
            </p>
            <Button onClick={handleImport} variant="outline" className="w-full">
              <Upload size={16} className="mr-2" />Import JSON File
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-sap-orange flex items-center justify-center">
                <RefreshCw size={20} className="text-white" />
              </div>
              <div>
                <CardTitle className="text-base">Reset to Sample Data</CardTitle>
                <CardDescription>Restore the default demo dataset</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Clear all current data and reload the original sample dataset. This is useful for testing or starting fresh with demo data.
            </p>
            <Button onClick={() => setConfirmReset(true)} variant="outline" className="w-full">
              <RefreshCw size={16} className="mr-2" />Reset Database
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-sap-red flex items-center justify-center">
                <Trash2 size={20} className="text-white" />
              </div>
              <div>
                <CardTitle className="text-base">Clear All Data</CardTitle>
                <CardDescription>Remove all records from the database</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Permanently delete all data from every table. This action cannot be undone. Export your data first if you need a backup.
            </p>
            <Button onClick={() => setConfirmClear(true)} variant="destructive" className="w-full">
              <Trash2 size={16} className="mr-2" />Clear All Data
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-sap-purple flex items-center justify-center">
              <HardDrive size={20} className="text-white" />
            </div>
            <div>
              <CardTitle className="text-base">Storage Information</CardTitle>
              <CardDescription>Data is stored locally in your browser using IndexedDB</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-muted-foreground">Storage Engine</p>
              <p className="font-semibold">IndexedDB (Dexie.js)</p>
            </div>
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-muted-foreground">Database Name</p>
              <p className="font-semibold">ERPLiteDB</p>
            </div>
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-muted-foreground">Tables</p>
              <p className="font-semibold">19 tables</p>
            </div>
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-muted-foreground">Persistence</p>
              <p className="font-semibold">Browser Local</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={confirmReset} onOpenChange={setConfirmReset}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Database?</DialogTitle>
            <DialogDescription>This will clear all data and reload sample data. This cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmReset(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleReset}>Reset</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmClear} onOpenChange={setConfirmClear}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear All Data?</DialogTitle>
            <DialogDescription>This will permanently delete all records. Export your data first if needed.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmClear(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleClear}>Clear All</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
