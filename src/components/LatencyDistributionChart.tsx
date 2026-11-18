'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from 'recharts';
import { IMetrics, IThresholds } from '@/types';

interface LatencyDistributionChartProps {
  metrics: IMetrics;
  thresholds: IThresholds;
}

export function LatencyDistributionChart({ metrics, thresholds }: LatencyDistributionChartProps) {
  const data = [
    { name: 'Min', value: metrics.minMs, color: '#38bdf8' },
    { name: 'Median (P50)', value: metrics.medMs, color: '#3b82f6' },
    { name: 'Avg', value: metrics.avgMs, color: '#6366f1' },
    { name: 'P90', value: metrics.p90Ms, color: '#a855f7' },
    { name: 'P95', value: metrics.p95Ms, color: metrics.p95Ms > thresholds.p95MsMax ? '#ef4444' : '#10b981' },
    { name: 'Max', value: metrics.maxMs, color: '#f59e0b' },
  ];

  return (
    <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-white">Latency Distribution & Percentiles</h3>
          <p className="text-xs text-slate-400">Response time profile across request percentiles (milliseconds)</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-500" /> Measured
          </span>
          <span className="flex items-center gap-1.5 text-rose-400">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" /> Threshold ({thresholds.p95MsMax}ms)
          </span>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.6} />
            <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
            <YAxis stroke="#94a3b8" fontSize={12} unit="ms" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                borderColor: '#475569',
                borderRadius: '8px',
                color: '#f8fafc',
                fontSize: '12px',
              }}
              formatter={(val: any) => [`${val} ms`, 'Response Time']}
            />
            <ReferenceLine
              y={thresholds.p95MsMax}
              stroke="#ef4444"
              strokeDasharray="4 4"
              label={{ value: `Max P95 (${thresholds.p95MsMax}ms)`, fill: '#ef4444', fontSize: 11, position: 'insideTopRight' }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
