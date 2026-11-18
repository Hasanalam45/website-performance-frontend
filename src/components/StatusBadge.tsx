import React from 'react';
import { TestStatus } from '@/types';
import { CheckCircle2, XCircle, Clock, AlertTriangle, StopCircle, RefreshCw } from 'lucide-react';

interface StatusBadgeProps {
  status: TestStatus;
  size?: 'sm' | 'md' | 'lg';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const configs: Record<
    TestStatus,
    { label: string; bg: string; text: string; border: string; icon: React.ReactNode }
  > = {
    queued: {
      label: 'Queued',
      bg: 'bg-amber-950/40',
      text: 'text-amber-400',
      border: 'border-amber-700/50',
      icon: <Clock className="w-3.5 h-3.5 animate-pulse" />,
    },
    running: {
      label: 'Running',
      bg: 'bg-blue-950/40',
      text: 'text-blue-400',
      border: 'border-blue-700/50',
      icon: <RefreshCw className="w-3.5 h-3.5 animate-spin" />,
    },
    completed: {
      label: 'Passed',
      bg: 'bg-emerald-950/40',
      text: 'text-emerald-400',
      border: 'border-emerald-700/50',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    failed: {
      label: 'Failed Thresholds',
      bg: 'bg-rose-950/40',
      text: 'text-rose-400',
      border: 'border-rose-700/50',
      icon: <XCircle className="w-3.5 h-3.5" />,
    },
    error: {
      label: 'Execution Error',
      bg: 'bg-red-950/40',
      text: 'text-red-400',
      border: 'border-red-700/50',
      icon: <AlertTriangle className="w-3.5 h-3.5" />,
    },
    cancelled: {
      label: 'Cancelled',
      bg: 'bg-slate-800/40',
      text: 'text-slate-400',
      border: 'border-slate-700/50',
      icon: <StopCircle className="w-3.5 h-3.5" />,
    },
  };

  const current = configs[status] || configs.error;
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-medium',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium ${current.bg} ${current.text} ${current.border} ${sizeClasses[size]}`}
    >
      {current.icon}
      {current.label}
    </span>
  );
}
