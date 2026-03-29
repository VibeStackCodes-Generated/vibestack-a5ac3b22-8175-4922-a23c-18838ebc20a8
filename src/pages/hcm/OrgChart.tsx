import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Card, CardContent } from '@/components/ui/card';
import { User, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface OrgNode {
  id: number;
  name: string;
  position: string;
  department: string;
  children: OrgNode[];
}

function buildTree(employees: any[]): OrgNode[] {
  const map = new Map<number, OrgNode>();
  employees.forEach(e => {
    map.set(e.id, { id: e.id, name: `${e.firstName} ${e.lastName}`, position: e.position, department: e.department, children: [] });
  });
  const roots: OrgNode[] = [];
  employees.forEach(e => {
    const node = map.get(e.id)!;
    if (e.managerId && map.has(e.managerId)) {
      map.get(e.managerId)!.children.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

function OrgNodeCard({ node, level = 0 }: { node: OrgNode; level?: number }) {
  const [expanded, setExpanded] = useState(level < 2);
  const hasChildren = node.children.length > 0;

  return (
    <div className="flex flex-col items-center">
      <Card
        className={cn(
          'w-56 cursor-pointer hover:shadow-md transition-shadow',
          level === 0 && 'border-sap-blue border-2'
        )}
        onClick={() => hasChildren && setExpanded(!expanded)}
      >
        <CardContent className="p-3 text-center">
          <div className="w-10 h-10 rounded-full bg-sap-blue/10 flex items-center justify-center mx-auto mb-2">
            <User size={18} className="text-sap-blue" />
          </div>
          <p className="font-semibold text-sm">{node.name}</p>
          <p className="text-xs text-muted-foreground">{node.position}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{node.department}</p>
          {hasChildren && (
            <ChevronDown size={14} className={cn('mx-auto mt-1 transition-transform text-muted-foreground', expanded && 'rotate-180')} />
          )}
        </CardContent>
      </Card>
      {expanded && hasChildren && (
        <div className="mt-4">
          <div className="w-px h-4 bg-border mx-auto" />
          <div className="flex gap-6 items-start">
            {node.children.map((child, i) => (
              <div key={child.id} className="flex flex-col items-center">
                <div className="w-px h-4 bg-border" />
                <OrgNodeCard node={child} level={level + 1} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrgChart() {
  const employees = useLiveQuery(() => db.employees.toArray());

  if (!employees) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  const tree = buildTree(employees);

  return (
    <div>
      <Breadcrumbs items={[{ label: 'HCM', path: '/hcm/employees' }, { label: 'Org Chart' }]} />
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Organization Chart</h1>
        <p className="text-muted-foreground mt-1">Company hierarchy and reporting structure</p>
      </div>

      <div className="overflow-x-auto pb-8">
        <div className="flex flex-col items-center min-w-max py-4">
          {tree.map(root => (
            <OrgNodeCard key={root.id} node={root} />
          ))}
        </div>
      </div>
    </div>
  );
}
