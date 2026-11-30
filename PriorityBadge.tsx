import { AlertOctagon, AlertTriangle, Info, MinusCircle } from 'lucide-react';
import type { TicketPriority } from '../types/ticket';

interface PriorityBadgeProps {
  priority: TicketPriority;
  compact?: boolean;
}

const PRIORITY_STYLES: Record<
  TicketPriority,
  { bg: string; text: string; border: string; Icon: typeof AlertOctagon }
> = {
  'P1 Critical': {
    bg: 'bg-red-500/15',
    text: 'text-red-300',
    border: 'border-red-500/40',
    Icon: AlertOctagon,
  },
  'P2 High': {
    bg: 'bg-orange-500/15',
    text: 'text-orange-300',
    border: 'border-orange-500/40',
    Icon: AlertTriangle,
  },
  'P3 Medium': {
    bg: 'bg-sky-500/15',
    text: 'text-sky-300',
    border: 'border-sky-500/40',
    Icon: Info,
  },
  'P4 Low': {
    bg: 'bg-slate-500/15',
    text: 'text-slate-300',
    border: 'border-slate-500/35',
    Icon: MinusCircle,
  },
};

export function PriorityBadge({ priority, compact = false }: PriorityBadgeProps) {
  const { bg, text, border, Icon } = PRIORITY_STYLES[priority] ?? PRIORITY_STYLES['P2 High'];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border font-mono font-medium whitespace-nowrap shrink-0 ${bg} ${text} ${border} ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Icon className={compact ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} aria-hidden="true" />
      <span>{priority}</span>
    </span>
  );
}
