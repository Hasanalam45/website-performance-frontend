'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { ITestRun, ComparisonResult } from '@/types';
import { StatusBadge } from '@/components/StatusBadge';
import { formatMs, formatRate, formatDate } from '@/lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  GitCompare,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Minus,
} from 'lucide-react';

function CompareContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const id1Param = searchParams.get('id1') || '';
  const id2Param = searchParams.get('id2') || '';

  const [availableTests, setAvailableTests] = useState<ITestRun[]>([]);
  const [selectedId1, setSelectedId1] = useState(id1Param);
  const [selectedId2, setSelectedId2] = useState(id2Param);

  const [comparison, setComparison] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load available tests for dropdowns
  useEffect(() => {
    api.getTests({ limit: 50, status: 'completed' })
      .then((res) => {
        setAvailableTests(res.tests);
        if (!selectedId1 && res.tests.length > 0) setSelectedId1(res.tests[0]._id);
        if (!selectedId2 && res.tests.length > 1) setSelectedId2(res.tests[1]._id);
      })
      .catch(() => {});
  }, []);

  const fetchComparison = async (id1: string, id2: string) => {
    if (!id1 || !id2) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.compareTests(id1, id2);
      setComparison(res);
    } catch (err: any) {
      setError(err.message || 'Comparison failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedId1 && selectedId2) {
      fetchComparison(selectedId1, selectedId2);
      router.replace(`/compare?id1=${selectedId1}&id2=${selectedId2}`);
    }
  }, [selectedId1, selectedId2]);

  const t1 = comparison?.test1;
  const t2 = comparison?.test2;
  const m1 = t1?.metrics;
  const m2 = t2?.metrics;
  const diff = comparison?.diff;

  const chartData = m1 && m2 ? [
    { metric: 'Avg', Run1: m1.avgMs, Run2: m2.avgMs },
    { metric: 'Median', Run1: m1.medMs, Run2: m2.medMs },
    { metric: 'P90', Run1: m1.p90Ms, Run2: m2.p90Ms },
    { metric: 'P95', Run1: m1.p95Ms, Run2: m2.p95Ms },
    { metric: 'Max', Run1: m1.maxMs, Run2: m2.maxMs },
  ] : [];

  const renderDelta = (delta: number | null | undefined, unit: string = 'ms', invertGood: boolean = true) => {
    if (delta === null || delta === undefined) return <span className="text-slate-500">—</span>;
    if (delta === 0) return <span className="text-slate-400 flex items-center gap-1 font-mono"><Minus className="w-3 h-3" /> 0.00 {unit}</span>;

    // For latency, negative delta is faster (good!)
    const isGood = invertGood ? delta < 0 : delta > 0;
    const color = isGood ? 'text-emerald-400' : 'text-rose-400';
    const Icon = delta > 0 ? TrendingUp : TrendingDown;

    return (
      <span className={`inline-flex items-center gap-1 font-mono font-bold ${color}`}>
        <Icon className="w-3.5 h-3.5" />
        {delta > 0 ? `+${delta}` : delta} {unit}
      </span>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/history"
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Compare Test Runs</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Side-by-side performance delta evaluation between two load test runs.
            </p>
          </div>
        </div>
      </div>

      {/* Selectors Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-900/60 border border-slate-800 p-5 rounded-xl">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
            Baseline Run (Run A)
          </label>
          <select
            value={selectedId1}
            onChange={(e) => setSelectedId1(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs focus:outline-none"
          >
            <option value="">Select Baseline Run</option>
            {availableTests.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name} ({t.target.hostname} • {t.profile} • {formatDate(t.createdAt)})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-purple-400 uppercase tracking-wider">
            Comparison Run (Run B)
          </label>
          <select
            value={selectedId2}
            onChange={(e) => setSelectedId2(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs focus:outline-none"
          >
            <option value="">Select Comparison Run</option>
            {availableTests.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name} ({t.target.hostname} • {t.profile} • {formatDate(t.createdAt)})
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/60 text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="py-16 text-center space-y-2">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-blue-400" />
          <p className="text-xs text-slate-400">Comparing run metrics...</p>
        </div>
      )}

      {/* Comparison Details */}
      {!loading && t1 && t2 && m1 && m2 && (
        <div className="space-y-6">
          {/* Side-by-side Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Run A Card */}
            <div className="p-5 rounded-xl bg-slate-900/60 border border-blue-900/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Run A (Baseline)</span>
                <StatusBadge status={t1.status} size="sm" />
              </div>
              <h3 className="text-base font-bold text-white">{t1.name}</h3>
              <div className="text-xs text-slate-400 space-y-1">
                <div>Target: <span className="text-slate-200 font-mono">{t1.target.url}</span></div>
                <div>Profile: <span className="capitalize text-slate-200 font-mono">{t1.profile}</span> • {t1.configuration.vus} VUs for {t1.configuration.durationSeconds}s</div>
                <div>Executed: {formatDate(t1.createdAt)}</div>
              </div>
            </div>

            {/* Run B Card */}
            <div className="p-5 rounded-xl bg-slate-900/60 border border-purple-900/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-400">Run B (Comparison)</span>
                <StatusBadge status={t2.status} size="sm" />
              </div>
              <h3 className="text-base font-bold text-white">{t2.name}</h3>
              <div className="text-xs text-slate-400 space-y-1">
                <div>Target: <span className="text-slate-200 font-mono">{t2.target.url}</span></div>
                <div>Profile: <span className="capitalize text-slate-200 font-mono">{t2.profile}</span> • {t2.configuration.vus} VUs for {t2.configuration.durationSeconds}s</div>
                <div>Executed: {formatDate(t2.createdAt)}</div>
              </div>
            </div>
          </div>

          {/* Metric Comparison Table */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-800">
              <h3 className="text-sm font-semibold text-white">Metrics Delta Analysis</h3>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/40 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Metric</th>
                  <th className="py-3 px-4 text-blue-400">Run A (Baseline)</th>
                  <th className="py-3 px-4 text-purple-400">Run B</th>
                  <th className="py-3 px-4">Delta (B - A)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200 font-mono">
                <tr>
                  <td className="py-3 px-4 font-sans font-medium text-slate-300">Throughput</td>
                  <td className="py-3 px-4">{m1.requestsPerSecond} req/s</td>
                  <td className="py-3 px-4">{m2.requestsPerSecond} req/s</td>
                  <td className="py-3 px-4">{renderDelta(diff?.rpsDiff, 'req/s', false)}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-medium text-slate-300">Total Requests</td>
                  <td className="py-3 px-4">{m1.httpRequests}</td>
                  <td className="py-3 px-4">{m2.httpRequests}</td>
                  <td className="py-3 px-4">{renderDelta(diff?.reqCountDiff, 'reqs', false)}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-medium text-slate-300">Average Latency</td>
                  <td className="py-3 px-4">{formatMs(m1.avgMs)}</td>
                  <td className="py-3 px-4">{formatMs(m2.avgMs)}</td>
                  <td className="py-3 px-4">{renderDelta(diff?.avgMsDiff, 'ms', true)}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-medium text-slate-300">Median (P50)</td>
                  <td className="py-3 px-4">{formatMs(m1.medMs)}</td>
                  <td className="py-3 px-4">{formatMs(m2.medMs)}</td>
                  <td className="py-3 px-4">{renderDelta(Number((m2.medMs - m1.medMs).toFixed(2)), 'ms', true)}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-medium text-slate-300">95th Percentile (P95)</td>
                  <td className="py-3 px-4">{formatMs(m1.p95Ms)}</td>
                  <td className="py-3 px-4">{formatMs(m2.p95Ms)}</td>
                  <td className="py-3 px-4">{renderDelta(diff?.p95MsDiff, 'ms', true)}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-medium text-slate-300">Request Error Rate</td>
                  <td className="py-3 px-4">{formatRate(m1.failedRate)}</td>
                  <td className="py-3 px-4">{formatRate(m2.failedRate)}</td>
                  <td className="py-3 px-4">{renderDelta(diff ? diff.errorRateDiff * 100 : null, '%', true)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Side-by-side Chart */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Response Time Percentiles Comparison</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.6} />
                  <XAxis dataKey="metric" stroke="#94a3b8" fontSize={12} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} unit="ms" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderColor: '#475569',
                      borderRadius: '8px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                    formatter={(val: any) => [`${val} ms`]}
                  />
                  <Legend />
                  <Bar dataKey="Run1" name={`Run A (${t1.name})`} fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Run2" name={`Run B (${t2.name})`} fill="#a855f7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-slate-400">Loading comparison...</div>}>
      <CompareContent />
    </Suspense>
  );
}
