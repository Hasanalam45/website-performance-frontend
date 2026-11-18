'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { DashboardSummary } from '@/types';
import { MetricCard } from '@/components/MetricCard';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDate, formatMs } from '@/lib/utils';
import {
  Activity,
  CheckCircle2,
  XCircle,
  PlusCircle,
  RefreshCw,
  Clock,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = async () => {
    try {
      setLoading(true);
      setError(null);
      const summary = await api.getDashboardSummary();
      setData(summary);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Performance Testing Dashboard</h1>
          <p className="text-xs text-slate-400 mt-1">
            STQA Evaluation Suite — Real-time metrics generated via Grafana k6 with Google Gemini analysis
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchSummary}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link
            href="/tests/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition"
          >
            <PlusCircle className="w-4 h-4" />
            Create New Test
          </Link>
        </div>
      </div>

      {/* Active Run Banner if any */}
      {data?.isRunnerBusy && data.activeTest && (
        <div className="p-4 rounded-xl bg-blue-950/40 border border-blue-700/60 flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-3">
            <RefreshCw className="w-5 h-5 text-blue-400 animate-spin" />
            <div>
              <div className="text-sm font-semibold text-white">
                Load Test In Progress: {data.activeTest.name}
              </div>
              <div className="text-xs text-blue-300">
                Target: {data.activeTest.target.hostname} | {data.activeTest.configuration.vus} VUs for{' '}
                {data.activeTest.configuration.durationSeconds}s ({data.activeTest.profile} profile)
              </div>
            </div>
          </div>
          <Link
            href={`/tests/${data.activeTest._id}`}
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 underline underline-offset-4 flex items-center gap-1"
          >
            View Live Run <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Error Notice */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/60 text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Test Runs"
          value={data?.totalTests ?? 0}
          subtitle="All-time executed suites"
          icon={<Activity className="w-4 h-4" />}
        />
        <MetricCard
          title="Threshold Pass Rate"
          value={data ? `${data.passRate}%` : '—'}
          subtitle={`${data?.passedTests ?? 0} passed of ${data?.completedTests ?? 0} completed`}
          badge={{
            text: (data?.passRate ?? 0) >= 80 ? 'Optimal' : 'Needs Review',
            variant: (data?.passRate ?? 0) >= 80 ? 'success' : 'warning',
          }}
          icon={<CheckCircle2 className="w-4 h-4" />}
        />
        <MetricCard
          title="Failed / Out of Spec"
          value={data?.failedTests ?? 0}
          subtitle="Exceeded P95 or error limits"
          badge={{
            text: (data?.failedTests ?? 0) > 0 ? 'Failing' : 'Zero Failures',
            variant: (data?.failedTests ?? 0) > 0 ? 'danger' : 'success',
          }}
          icon={<XCircle className="w-4 h-4" />}
        />
        <MetricCard
          title="Avg Response Time"
          value={data ? formatMs(data.averageResponseTimeMs) : '—'}
          subtitle="Mean across completed runs"
          icon={<Clock className="w-4 h-4" />}
        />
      </div>

      {/* Recent Tests Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">Recent Performance Test Runs</h2>
            <p className="text-xs text-slate-400">Latest execution history and acceptance verdicts</p>
          </div>
          <Link
            href="/history"
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            View Full History <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-800/40 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Test Name / Target</th>
                <th className="py-3 px-4">Profile</th>
                <th className="py-3 px-4">VUs / Duration</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">P95 Latency</th>
                <th className="py-3 px-4">Error Rate</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {loading && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-slate-400" />
                    Loading recent test runs...
                  </td>
                </tr>
              )}

              {!loading && (!data?.recentTests || data.recentTests.length === 0) && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 space-y-2">
                    <Activity className="w-8 h-8 mx-auto text-slate-600" />
                    <p className="font-medium text-slate-400">No test runs recorded yet.</p>
                    <p className="text-xs text-slate-400">
                      Click &quot;Create New Test&quot; above to run your first k6 performance test!
                    </p>
                  </td>
                </tr>
              )}

              {!loading &&
                data?.recentTests?.map((run) => (
                  <tr key={run._id} className="hover:bg-slate-800/30 transition">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-200">{run.name}</div>
                      <div className="text-[11px] text-slate-400">{run.target.hostname}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="capitalize px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/60 font-mono">
                        {run.profile}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px]">
                      {run.configuration.vus} VUs • {run.configuration.durationSeconds}s
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={run.status} size="sm" />
                    </td>
                    <td className="py-3 px-4 font-mono font-medium">
                      {run.metrics ? (
                        <span className={run.metrics.p95Ms > run.thresholds.p95MsMax ? 'text-rose-400 font-bold' : 'text-slate-200'}>
                          {run.metrics.p95Ms} ms
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {run.metrics ? `${(run.metrics.failedRate * 100).toFixed(1)}%` : '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-400 text-[11px]">
                      {formatDate(run.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/tests/${run._id}`}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-400 hover:text-blue-300 font-medium transition"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
