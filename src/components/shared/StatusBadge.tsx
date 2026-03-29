import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
  Active: 'bg-sap-green-light text-green-800 border-green-200',
  Inactive: 'bg-gray-100 text-gray-600 border-gray-200',
  Blocked: 'bg-sap-red-light text-red-800 border-red-200',
  Draft: 'bg-gray-100 text-gray-600 border-gray-200',
  Posted: 'bg-sap-blue-light text-blue-800 border-blue-200',
  Reversed: 'bg-sap-orange-light text-orange-800 border-orange-200',
  Approved: 'bg-sap-green-light text-green-800 border-green-200',
  Rejected: 'bg-sap-red-light text-red-800 border-red-200',
  Pending: 'bg-sap-orange-light text-orange-800 border-orange-200',
  Converted: 'bg-sap-purple-light text-purple-800 border-purple-200',
  Sent: 'bg-sap-blue-light text-blue-800 border-blue-200',
  Confirmed: 'bg-sap-blue-light text-blue-800 border-blue-200',
  Received: 'bg-sap-green-light text-green-800 border-green-200',
  Closed: 'bg-gray-100 text-gray-600 border-gray-200',
  Delivered: 'bg-sap-green-light text-green-800 border-green-200',
  Billed: 'bg-sap-purple-light text-purple-800 border-purple-200',
  Paid: 'bg-sap-green-light text-green-800 border-green-200',
  Overdue: 'bg-sap-red-light text-red-800 border-red-200',
  Planned: 'bg-sap-orange-light text-orange-800 border-orange-200',
  Picked: 'bg-sap-blue-light text-blue-800 border-blue-200',
  Shipped: 'bg-sap-blue-light text-blue-800 border-blue-200',
  Open: 'bg-sap-blue-light text-blue-800 border-blue-200',
  'In Progress': 'bg-sap-orange-light text-orange-800 border-orange-200',
  'On Leave': 'bg-sap-orange-light text-orange-800 border-orange-200',
  Terminated: 'bg-sap-red-light text-red-800 border-red-200',
  Discontinued: 'bg-sap-red-light text-red-800 border-red-200',
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="outline" className={cn('font-medium', statusColors[status] || 'bg-gray-100 text-gray-600')}>
      {status}
    </Badge>
  );
}
