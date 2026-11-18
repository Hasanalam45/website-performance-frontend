'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { ITestRun } from '@/types';
import { StatusBadge } from '@/components/StatusBadge';
import { MetricCard } from '@/components/MetricCard';
import { LatencyDistributionChart } from '@/components/LatencyDistributionChart';
import { AIAnalysisSection } from '@/components/AIAnalysisSection';
import { formatDate, formatMs, formatRate } from '@/lib/utils';
import {
  Activity,
  ArrowLeft,
  Download,
  StopCircle,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  Layers,
  Terminal,
  AlertCircle,
  RefreshCw,
  GitCompare,
} from 'lucide-react';

export default function TestDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const testId = resolvedParams.id;
  const router = useRouter();

  const [testRun, setTestRun] = useState<ITestRun | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [showLogs, setShowLogs] = useState(false);

  const fetchDetails = async () => {
    try {
      const data = await api.getTestById(testId);
      setTestRun(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve test details.');
    } finally {
      setLoading(false);
    }
  };

  // Poll while test is queued or running
  useEffect(() => {
    fetchDetails();

    const interval = setInterval(() => {
      if (testRun && (testRun.status === 'queued' || testRun.status === 'running')) {
        fetchDetails();
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [testId, testRun?.status]);

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to stop this running test?')) return;
    setCancelling(true);
    try {
      await api.cancelTest(testId);
      await fetchDetails();
    } catch (err: any) {
      alert(`Could not cancel: ${err.message}`);
    } finally {
      setCancelling(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Permanently delete this test run and all associated metrics?')) return;
    try {
      await api.deleteTest(testId);
      router.push('/history');
    } catch (err: any) {
      alert(`Could not delete: ${err.message}`);
    }
  };

  if (loading && !testRun) {
    return (
      <div className="py-24 text-center space-y-3">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-500" />
        <p className="text-sm text-slate-400">Loading performance test data...</p>
      </div>
    );
  }

  if (error || !testRun) {
    return (
      <div className="p-8 text-center space-y-4 max-w-lg mx-auto bg-slate-900/60 border border-slate-800 rounded-xl">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
        <h2 className="text-base font-semibold text-white">Test Not Found</h2>
        <p className="text-xs text-slate-400">{error || 'Unable to locate test run.'}</p>
        <Link
          href="/history"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 text-xs text-slate-200 hover:bg-slate-700"
        >
          <ArrowLeft className="w-4 h-4" /> Back to History
        </Link>
      </div>
    );
  }

  const isRunning = testRun.status === 'queued' || testRun.status === 'running';
  const isFinished = testRun.status === 'completed' || testRun.status === 'failed';
  const m = testRun.metrics;
  const th = testRun.thresholds;

  return (
    <div className="space-y-8">
      {/* Top Navigation & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/history"
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-white">{testRun.name}</h1>
              <StatusBadge status={testRun.status} size="md" />
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Target: <span className="text-blue-400 font-mono">{testRun.target.url}</span> • Created:{' '}
              {formatDate(testRun.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {isRunning && (
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800 text-xs font-semibold transition"
            >
              <StopCircle className="w-4 h-4" />
              {cancelling ? 'Stopping...' : 'Cancel Test'}
            </button>
          )}

          {isFinished && (
            <>
              <a
                href={api.getReportDownloadUrl(testRun._id)}
                download
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition"
              >
                <Download className="w-4 h-4" />
                Export PDF Report
              </a>
              <Link
                href={`/compare?id1=${testRun._id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition"
              >
                <GitCompare className="w-4 h-4" />
                Compare Run
              </Link>
            </>
          )}

          <button
            onClick={handleDelete}
            className="p-2 rounded-lg bg-slate-800/60 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-700/60 transition"
            title="Delete Test Run"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Running Status Live Banner */}
      {isRunning && (
        <div className="p-6 rounded-xl bg-blue-950/30 border border-blue-700/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <RefreshCw className="w-6 h-6 text-blue-400 animate-spin" />
            <div>
              <h3 className="text-sm font-semibold text-white">
                {testRun.status === 'queued' ? 'Test Queued — Initializing k6 Process' : 'k6 Load Generation In Progress'}
              </h3>
              <p className="text-xs text-blue-300/90 mt-0.5">
                Ramping {testRun.configuration.vus} virtual users against {testRun.target.hostname} ({testRun.configuration.durationSeconds}s duration). Live polling active.
              </p>
            </div>
          </div>
          <div className="text-xs font-mono text-blue-400 bg-blue-900/40 px-3 py-1.5 rounded-lg border border-blue-800">
            Profile: {testRun.profile.toUpperCase()}
          </div>
        </div>
      )}

      {/* Threshold Verdict Banner for completed runs */}
      {isFinished && th && (
        <div
          className={`p-5 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            th.passed
              ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
              : 'bg-rose-950/30 border-rose-800/60 text-rose-200'
          }`}
        >
          <div className="flex items-start gap-3">
            {th.passed ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
            )}
            <div>
              <h3 className="text-sm font-bold tracking-tight">
                {th.passed ? 'PASSED ACCEPTANCE THRESHOLDS' : 'FAILED ACCEPTANCE THRESHOLDS'}
              </h3>
              <p className="text-xs opacity-90 mt-0.5">
                P95 latency was measured at <strong className="font-mono">{m?.p95Ms}ms</strong> (threshold: &le;{' '}
                {th.p95MsMax}ms). Error rate was <strong className="font-mono">{formatRate(m?.failedRate)}</strong>{' '}
                (threshold: &le; {formatRate(th.failedRateMax)}).
              </p>
            </div>
          </div>

          <div className="text-right text-xs shrink-0">
            <span className="block font-semibold">
              Execution Duration:{' '}
              <span className="font-mono">{testRun.durationMs ? `${(testRun.durationMs / 1000).toFixed(1)}s` : 'N/A'}</span>
            </span>
          </div>
        </div>
      )}

      {/* Error Message if run failed */}
      {testRun.errorMessage && (
        <div className="p-4 rounded-xl bg-red-950/40 border border-red-800 text-xs text-red-300 flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <strong className="block font-semibold">Execution Failure:</strong>
            <p className="font-mono text-[11px] mt-0.5 text-red-200">{testRun.errorMessage}</p>
          </div>
        </div>
      )}

      {/* Measured Metrics KPI Cards */}
      {m && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
              Measured Performance Metrics
            </h2>
            <span className="text-[11px] text-slate-500 font-mono">
              Source: Local Grafana k6 engine
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Throughput"
              value={`${m.requestsPerSecond} req/s`}
              subtitle={`${m.httpRequests} total requests`}
              icon={<Activity className="w-4 h-4" />}
            />
            <MetricCard
              title="95th Percentile (P95)"
              value={formatMs(m.p95Ms)}
              subtitle={`Threshold: ≤ ${th.p95MsMax} ms`}
              badge={{
                text: m.p95Ms <= th.p95MsMax ? 'Within Limit' : 'Exceeded',
                variant: m.p95Ms <= th.p95MsMax ? 'success' : 'danger',
              }}
              icon={<Clock className="w-4 h-4" />}
            />
            <MetricCard
              title="Average Latency"
              value={formatMs(m.avgMs)}
              subtitle={`Median (P50): ${m.medMs} ms`}
              icon={<Clock className="w-4 h-4" />}
            />
            <MetricCard
              title="Error Rate"
              value={formatRate(m.failedRate)}
              subtitle={`Checks passed: ${formatRate(m.checkRate)}`}
              badge={{
                text: m.failedRate <= th.failedRateMax ? 'Accepted' : 'High Failures',
                variant: m.failedRate <= th.failedRateMax ? 'success' : 'danger',
              }}
              icon={<Layers className="w-4 h-4" />}
            />
          </div>

          {/* Secondary stats row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono bg-slate-900/40 p-4 rounded-xl border border-slate-800">
            <div>
              <span className="text-slate-500 block text-[11px]">Min Latency</span>
              <span className="text-slate-200 font-bold">{formatMs(m.minMs)}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[11px]">90th Percentile (P90)</span>
              <span className="text-slate-200 font-bold">{formatMs(m.p90Ms)}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[11px]">Max Latency</span>
              <span className="text-slate-200 font-bold">{formatMs(m.maxMs)}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[11px]">Data Received / Sent</span>
              <span className="text-slate-200 font-bold">
                {(m.dataReceivedBytes / 1024).toFixed(1)} KB / {(m.dataSentBytes / 1024).toFixed(1)} KB
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Latency Percentiles Distribution Chart */}
      {m && th && (
        <LatencyDistributionChart metrics={m} thresholds={th} />
      )}

      {/* Google Gemini AI Analysis Section */}
      {isFinished && (
        <AIAnalysisSection
          testId={testRun._id}
          initialAnalysis={testRun.aiAnalysis}
          onAnalysisUpdated={(updated) => {
            setTestRun((prev) => (prev ? { ...prev, aiAnalysis: updated } : prev));
          }}
        />
      )}

      {/* Collapsible Diagnostics / k6 Log snippet */}
      {testRun.k6OutputSnippet && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden">
          <button
            onClick={() => setShowLogs(!showLogs)}
            className="w-full px-5 py-3.5 flex items-center justify-between text-xs font-semibold text-slate-300 hover:bg-slate-800/40 transition"
          >
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-blue-400" />
              <span>k6 Execution Console Snippet</span>
            </div>
            <span className="text-slate-500">{showLogs ? 'Hide' : 'Show'}</span>
          </button>

          {showLogs && (
            <div className="p-4 bg-slate-950 font-mono text-[11px] text-slate-300 border-t border-slate-800 whitespace-pre-wrap overflow-x-auto max-h-72">
              {testRun.k6OutputSnippet}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
