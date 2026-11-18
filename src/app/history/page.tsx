'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { ITestRun } from '@/types';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDate, formatMs, formatRate } from '@/lib/utils';
import {
  Search,
  Filter,
  RefreshCw,
  GitCompare,
  Trash2,
  Download,
  AlertCircle,
  PlusCircle,
  Clock,
  Layers,
} from 'lucide-react';

export default function HistoryPage() {
  const router = useRouter();

  const [tests, setTests] = useState<ITestRun[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [profileFilter, setProfileFilter] = useState('');

  // Run Comparison selection (up to 2 runs)
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getTests({
        page,
        limit: 10,
        status: statusFilter || undefined,
        profile: profileFilter || undefined,
        search: search.trim() || undefined,
      });

      setTests(res.tests);
      setTotal(res.total);
      setTotalPages(res.totalPages || 1);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch test history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [page, statusFilter, profileFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchHistory();
  };

  const toggleSelectForCompare = (id: string) => {
    if (selectedForCompare.includes(id)) {
      setSelectedForCompare(selectedForCompare.filter((item) => item !== id));
    } else {
      if (selectedForCompare.length >= 2) {
        // replace second item or reset to keep at most 2
        setSelectedForCompare([selectedForCompare[0], id]);
      } else {
        setSelectedForCompare([...selectedForCompare, id]);
      }
    }
  };

  const handleLaunchCompare = () => {
    if (selectedForCompare.length === 2) {
      router.push(`/compare?id1=${selectedForCompare[0]}&id2=${selectedForCompare[1]}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this test run?')) return;
    try {
      await api.deleteTest(id);
      setSelectedForCompare(selectedForCompare.filter((i) => i !== id));
      fetchHistory();
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Test Execution History</h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse, filter, and compare past performance test benchmarks.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {selectedForCompare.length === 2 && (
            <button
              onClick={handleLaunchCompare}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition"
            >
              <GitCompare className="w-4 h-4" />
              Compare 2 Selected Runs
            </button>
          )}

          <Link
            href="/tests/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition"
          >
            <PlusCircle className="w-4 h-4" />
            New Test
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or hostname..."
            className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
          />
        </form>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="completed">Passed</option>
            <option value="failed">Failed Thresholds</option>
            <option value="running">Running</option>
            <option value="error">Execution Error</option>
            <option value="cancelled">Cancelled</option>
          </select>

          {/* Profile filter */}
          <select
            value={profileFilter}
            onChange={(e) => {
              setProfileFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs focus:outline-none"
          >
            <option value="">All Profiles</option>
            <option value="load">Load Profile</option>
            <option value="stress">Stress Profile</option>
            <option value="spike">Spike Profile</option>
          </select>

          <button
            onClick={fetchHistory}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Comparison helper pill */}
      {selectedForCompare.length > 0 && (
        <div className="p-3 rounded-lg bg-indigo-950/40 border border-indigo-800/60 text-xs text-indigo-300 flex items-center justify-between">
          <span>
            Selected {selectedForCompare.length} of 2 runs for comparison.{' '}
            {selectedForCompare.length < 2 && 'Select 1 more run to enable comparison.'}
          </span>
          <button
            onClick={() => setSelectedForCompare([])}
            className="text-[11px] underline hover:text-indigo-200"
          >
            Clear selection
          </button>
        </div>
      )}

      {/* Error alert */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/60 text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* History Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-800/40 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 w-8">Compare</th>
                <th className="py-3 px-4">Test Name / Target</th>
                <th className="py-3 px-4">Profile</th>
                <th className="py-3 px-4">Config</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">P95 Latency</th>
                <th className="py-3 px-4">Error Rate</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {loading && (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-slate-400" />
                    Loading runs...
                  </td>
                </tr>
              )}

              {!loading && tests.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-16 text-center text-slate-500 space-y-2">
                    <Layers className="w-8 h-8 mx-auto text-slate-600" />
                    <p className="font-medium text-slate-400">No test runs matched your filters.</p>
                  </td>
                </tr>
              )}

              {!loading &&
                tests.map((run) => {
                  const isChecked = selectedForCompare.includes(run._id);
                  return (
                    <tr
                      key={run._id}
                      className={`hover:bg-slate-800/30 transition ${
                        isChecked ? 'bg-indigo-950/20' : ''
                      }`}
                    >
                      <td className="py-3 px-4">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelectForCompare(run._id)}
                          className="w-4 h-4 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-800 cursor-pointer"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <Link
                          href={`/tests/${run._id}`}
                          className="font-semibold text-slate-200 hover:text-blue-400"
                        >
                          {run.name}
                        </Link>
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
                          <span
                            className={
                              run.metrics.p95Ms > run.thresholds.p95MsMax
                                ? 'text-rose-400 font-bold'
                                : 'text-slate-200'
                            }
                          >
                            {formatMs(run.metrics.p95Ms)}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono">
                        {run.metrics ? formatRate(run.metrics.failedRate) : '—'}
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-[11px]">
                        {formatDate(run.createdAt)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/tests/${run._id}`}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-400 hover:text-blue-300 font-medium transition"
                          >
                            View
                          </Link>
                          {run.metrics && (
                            <a
                              href={api.getReportDownloadUrl(run._id)}
                              download
                              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200"
                              title="Download PDF"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            onClick={() => handleDelete(run._id)}
                            className="p-1 rounded bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>
            Showing {tests.length} of {total} test runs
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-3 py-1.5 rounded bg-slate-800 disabled:opacity-40 text-slate-300 hover:bg-slate-700 transition"
            >
              Previous
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1.5 rounded bg-slate-800 disabled:opacity-40 text-slate-300 hover:bg-slate-700 transition"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
