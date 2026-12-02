import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { ActivityType, LeadPriority, LeadStatus } from '@/api/types';

interface BadgeProps {
  children: ReactNode;
  className?: string;
  dotClassName?: string;
}

/** Generic badge: a label plus a small color dot, never color alone -- the text
 * carries the meaning and the dot is a quick-scan accent (dataviz guidance). */
export function Badge({ children, className, dotClassName }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        className,
      )}
    >
      {dotClassName && <span className={cn('h-1.5 w-1.5 rounded-full', dotClassName)} aria-hidden="true" />}
      {children}
    </span>
  );
}

const LEAD_STATUS_STYLE: Record<LeadStatus, { label: string; className: string; dot: string }> = {
  NEW: { label: 'New', className: 'bg-brand-50 text-brand-700 border-brand-200', dot: 'bg-categorical-1' },
  CONTACTED: {
    label: 'Contacted',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-categorical-4',
  },
  QUALIFIED: {
    label: 'Qualified',
    className: 'bg-violet-50 text-violet-800 border-violet-200',
    dot: 'bg-categorical-7',
  },
  PROPOSAL: {
    label: 'Proposal',
    className: 'bg-pink-50 text-pink-800 border-pink-200',
    dot: 'bg-categorical-5',
  },
  WON: { label: 'Won', className: 'bg-green-50 text-green-800 border-green-200', dot: 'bg-status-good' },
  LOST: { label: 'Lost', className: 'bg-red-50 text-red-800 border-red-200', dot: 'bg-status-critical' },
};

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  const style = LEAD_STATUS_STYLE[status];
  return (
    <Badge className={style.className} dotClassName={style.dot}>
      {style.label}
    </Badge>
  );
}

const PRIORITY_STYLE: Record<LeadPriority, { label: string; className: string; dot: string }> = {
  LOW: { label: 'Low priority', className: 'bg-gray-50 text-gray-700 border-gray-200', dot: 'bg-gray-400' },
  MEDIUM: {
    label: 'Medium priority',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-status-warning',
  },
  HIGH: {
    label: 'High priority',
    className: 'bg-red-50 text-red-800 border-red-200',
    dot: 'bg-status-critical',
  },
};

export function PriorityBadge({ priority }: { priority: LeadPriority }) {
  const style = PRIORITY_STYLE[priority];
  return (
    <Badge className={style.className} dotClassName={style.dot}>
      {style.label}
    </Badge>
  );
}

const ACTIVITY_TYPE_STYLE: Record<ActivityType, { label: string; className: string }> = {
  NOTE: { label: 'Note', className: 'bg-gray-50 text-gray-700 border-gray-200' },
  CALL: { label: 'Call', className: 'bg-brand-50 text-brand-700 border-brand-200' },
  MEETING: { label: 'Meeting', className: 'bg-violet-50 text-violet-800 border-violet-200' },
  EMAIL: { label: 'Email', className: 'bg-teal-50 text-teal-800 border-teal-200' },
  FOLLOW_UP: { label: 'Follow-up', className: 'bg-amber-50 text-amber-800 border-amber-200' },
};

export function ActivityTypeBadge({ type }: { type: ActivityType }) {
  const style = ACTIVITY_TYPE_STYLE[type];
  return <Badge className={style.className}>{style.label}</Badge>;
}
