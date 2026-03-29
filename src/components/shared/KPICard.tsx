import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon?: React.ReactNode;
  color?: string;
}

export function KPICard({ title, value, change, trend = 'neutral', icon, color = 'bg-sap-blue' }: KPICardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {change && (
              <div className={cn(
                'flex items-center gap-1 mt-2 text-xs font-medium',
                trend === 'up' && 'text-green-600',
                trend === 'down' && 'text-red-600',
                trend === 'neutral' && 'text-muted-foreground'
              )}>
                {trend === 'up' && <TrendingUp size={12} />}
                {trend === 'down' && <TrendingDown size={12} />}
                {trend === 'neutral' && <Minus size={12} />}
                {change}
              </div>
            )}
          </div>
          {icon && (
            <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center text-white', color)}>
              {icon}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
