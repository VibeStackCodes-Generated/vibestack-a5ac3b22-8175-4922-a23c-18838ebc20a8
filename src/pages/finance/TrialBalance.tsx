import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/format';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function TrialBalance() {
  const accounts = useLiveQuery(() => db.glAccounts.toArray());

  if (!accounts) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const debitAccounts = accounts.filter(a => a.type === 'Asset' || a.type === 'Expense');
  const creditAccounts = accounts.filter(a => a.type === 'Liability' || a.type === 'Equity' || a.type === 'Revenue');
  const totalDebits = debitAccounts.reduce((s, a) => s + a.balance, 0);
  const totalCredits = creditAccounts.reduce((s, a) => s + a.balance, 0);
  const isBalanced = Math.abs(totalDebits - totalCredits) < 0.01;

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Finance', path: '/finance/gl' }, { label: 'Trial Balance' }]} />
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Trial Balance</h1>
        <p className="text-muted-foreground mt-1">Summary of all account balances</p>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className={`flex items-center gap-3 ${isBalanced ? 'text-green-700' : 'text-red-700'}`}>
            {isBalanced ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
            <span className="font-medium">
              {isBalanced ? 'Trial balance is in balance' : `Out of balance by ${formatCurrency(Math.abs(totalDebits - totalCredits))}`}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account Balances</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full erp-table">
            <thead>
              <tr>
                <th>Account Code</th>
                <th>Account Name</th>
                <th>Type</th>
                <th className="text-right">Debit</th>
                <th className="text-right">Credit</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map(account => {
                const isDebit = account.type === 'Asset' || account.type === 'Expense';
                return (
                  <tr key={account.id}>
                    <td className="font-mono">{account.code}</td>
                    <td>{account.name}</td>
                    <td>{account.type}</td>
                    <td className="text-right font-mono">{isDebit ? formatCurrency(account.balance) : ''}</td>
                    <td className="text-right font-mono">{!isDebit ? formatCurrency(account.balance) : ''}</td>
                  </tr>
                );
              })}
              <tr className="font-bold bg-muted/50">
                <td colSpan={3}>Total</td>
                <td className="text-right font-mono">{formatCurrency(totalDebits)}</td>
                <td className="text-right font-mono">{formatCurrency(totalCredits)}</td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
