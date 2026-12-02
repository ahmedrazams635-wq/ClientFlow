import type { ReactNode } from 'react';
import { Card, CardBody } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

interface KpiCardProps {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  accentClassName?: string;
  sublabel?: string;
}

export function KpiCard({ label, value, icon, accentClassName = 'bg-brand-50 text-brand-600', sublabel }: KpiCardProps) {
  return (
    <Card>
      <CardBody className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-ink-secondary">{label}</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-ink-primary">{value}</p>
          {sublabel && <p className="mt-1 text-xs text-ink-secondary">{sublabel}</p>}
        </div>
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', accentClassName)}>
          {icon}
        </div>
      </CardBody>
    </Card>
  );
}
