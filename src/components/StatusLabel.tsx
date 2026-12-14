import { CheckCircle2, Clock, Wrench } from 'lucide-react';
import { ComplaintStatus } from '../services/types';

interface StatusLabelProps {
  status: ComplaintStatus;
  size?: 'sm' | 'md';
}

const STATUS_STYLES: Record<
  ComplaintStatus,
  { text: string; iconColor: string; barColor: string }
> = {
  Submitted: {
    text: 'text-amber-800',
    iconColor: 'text-amber-600',
    barColor: 'bg-amber-500',
  },
  'In Progress': {
    text: 'text-blue-800',
    iconColor: 'text-blue-600',
    barColor: 'bg-blue-600',
  },
  Resolved: {
    text: 'text-emerald-800',
    iconColor: 'text-emerald-600',
    barColor: 'bg-emerald-600',
  },
};

export function StatusLabel({ status, size = 'sm' }: StatusLabelProps) {
  const style = STATUS_STYLES[status];
  const iconClass = size === 'md' ? 'w-4 h-4 shrink-0' : 'w-3.5 h-3.5 shrink-0';
  const textClass = size === 'md' ? 'text-sm font-semibold' : 'text-xs font-semibold';

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${textClass} ${style.text}`}
    >
      {status === 'Submitted' && <Clock className={`${iconClass} ${style.iconColor}`} aria-hidden="true" />}
      {status === 'In Progress' && <Wrench className={`${iconClass} ${style.iconColor}`} aria-hidden="true" />}
      {status === 'Resolved' && <CheckCircle2 className={`${iconClass} ${style.iconColor}`} aria-hidden="true" />}
      <span>{status}</span>
    </span>
  );
}

export function getStatusAccentText(status: ComplaintStatus): string {
  return STATUS_STYLES[status].text;
}
