'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { TestProfile } from '@/types';
import {
  ShieldAlert,
  Play,
  Activity,
  Zap,
  TrendingUp,
  AlertCircle,
  HelpCircle,
  CheckCircle,
} from 'lucide-react';

export default function NewTestPage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [url, setUrl] = useState('https://test.k6.io');
  const [profile, setProfile] = useState<TestProfile>('load');
  const [vus, setVus] = useState<number>(5);
  const [durationSeconds, setDurationSeconds] = useState<number>(15);
  const [rampUpSeconds, setRampUpSeconds] = useState<number>(3);
  const [thresholdP95Ms, setThresholdP95Ms] = useState<number>(1000);
  const [thresholdFailedRate, setThresholdFailedRate] = useState<number>(0.01);
  const [userConfirmedAuthorization, setUserConfirmedAuthorization] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const profiles: {
    id: TestProfile;
    title: string;
    description: string;
    icon: React.ReactNode;
    color: string;
  }[] = [
    {
      id: 'load',
      title: 'Load Test',
      description: 'Gradual ramp up to target VUs, steady state execution, and gentle ramp down.',
      icon: <Activity className="w-5 h-5 text-blue-400" />,
      color: 'border-blue-500/40 bg-blue-950/20',
    },
    {
      id: 'stress',
      title: 'Stress Test',
      description: 'Stepped incremental increases (25%, 50%, 75%, 100%) to observe degradation points.',
      icon: <TrendingUp className="w-5 h-5 text-amber-400" />,
      color: 'border-amber-500/40 bg-amber-950/20',
    },
    {
      id: 'spike',
      title: 'Spike Test',
      description: 'Sudden high-intensity traffic surge from baseline to test sudden burst handling.',
      icon: <Zap className="w-5 h-5 text-purple-400" />,
      color: 'border-purple-500/40 bg-purple-950/20',
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!userConfirmedAuthorization) {
      setError('You must confirm ownership or explicit authorization to test this target.');
      return;
    }

    try {
      setLoading(true);
      const res = await api.createTest({
        name: name.trim() || undefined,
        url: url.trim(),
        profile,
        vus,
        durationSeconds,
        rampUpSeconds,
        thresholdP95Ms,
        thresholdFailedRate,
        userConfirmedAuthorization,
      });

      router.push(`/tests/${res.testRun._id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to initiate test run.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Create New Load Test</h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure a controlled k6 performance benchmark with explicit pass/fail quality criteria.
        </p>
      </div>

      {/* Safety Notice */}
      <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-800/50 flex items-start gap-3 text-xs text-amber-200">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-300">Responsible Testing Policy (STQA Standard)</p>
          <p className="text-amber-200/90 leading-relaxed">
            Only test systems you own or have explicit written permission to test (e.g. Grafana&apos;s public sandbox{' '}
            <code className="px-1.5 py-0.5 rounded bg-amber-950 border border-amber-800/80 font-mono text-amber-300">
              https://test.k6.io
            </code>
            ). Localhost, internal IP subnets, and unauthenticated third-party services are blocked server-side.
          </p>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/60 text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Test Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
            1. Target Definition
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">
                Target URL <span className="text-rose-400">*</span>
              </label>
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://test.k6.io"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-blue-500 font-mono"
              />
              <p className="text-[11px] text-slate-400">
                Authorized HTTP or HTTPS URL (Default: Grafana official test endpoint)
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">
                Test Name <span className="text-slate-400 text-[10px]">(Optional)</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Homepage Capacity Test"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
              />
              <p className="text-[11px] text-slate-400">Descriptive label for history and reports</p>
            </div>
          </div>
        </div>

        {/* Profile Selection */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
            2. Test Profile
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {profiles.map((p) => {
              const selected = profile === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => setProfile(p.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    selected
                      ? `${p.color} border-blue-500 shadow-md shadow-blue-500/10`
                      : 'border-slate-800 bg-slate-800/40 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {p.icon}
                      <span className="font-semibold text-sm text-white">{p.title}</span>
                    </div>
                    {selected && <CheckCircle className="w-4 h-4 text-blue-400" />}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{p.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Concurrency and Execution Parameters */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
            3. Workload & Safety Limits
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* VUs */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-medium text-slate-300">Virtual Users (VUs)</span>
                <span className="font-bold text-blue-400 font-mono">{vus} VUs</span>
              </div>
              <input
                type="range"
                min="1"
                max="20"
                value={vus}
                onChange={(e) => setVus(parseInt(e.target.value, 10))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <p className="text-[11px] text-slate-400">Local demo limit: 1 to 20 VUs</p>
            </div>

            {/* Duration */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-medium text-slate-300">Test Duration</span>
                <span className="font-bold text-blue-400 font-mono">{durationSeconds}s</span>
              </div>
              <input
                type="range"
                min="5"
                max="60"
                step="5"
                value={durationSeconds}
                onChange={(e) => setDurationSeconds(parseInt(e.target.value, 10))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <p className="text-[11px] text-slate-400">Total execution time (5s - 60s)</p>
            </div>

            {/* Ramp-Up */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-medium text-slate-300">Ramp-up Time</span>
                <span className="font-bold text-blue-400 font-mono">{rampUpSeconds}s</span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                value={rampUpSeconds}
                onChange={(e) => setRampUpSeconds(parseInt(e.target.value, 10))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <p className="text-[11px] text-slate-400">Graceful acceleration window</p>
            </div>
          </div>
        </div>

        {/* Quality Acceptance Thresholds */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
              4. Pass / Fail Acceptance Criteria (STQA Thresholds)
            </h2>
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">
                Max Allowed 95th Percentile Latency (P95)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="50"
                  max="10000"
                  step="50"
                  value={thresholdP95Ms}
                  onChange={(e) => setThresholdP95Ms(parseInt(e.target.value, 10) || 1000)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-blue-500 font-mono"
                />
                <span className="text-xs text-slate-400">ms</span>
              </div>
              <p className="text-[11px] text-slate-400">95% of requests must complete under this duration.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">
                Max Allowed Failure Rate
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={thresholdFailedRate * 100}
                  onChange={(e) => setThresholdFailedRate((parseFloat(e.target.value) || 1) / 100)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-blue-500 font-mono"
                />
                <span className="text-xs text-slate-400">%</span>
              </div>
              <p className="text-[11px] text-slate-400">Benchmark tolerance (e.g. 1.0% max HTTP failures).</p>
            </div>
          </div>
        </div>

        {/* Authorization Checkbox & Action */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={userConfirmedAuthorization}
              onChange={(e) => setUserConfirmedAuthorization(e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded border-slate-700 text-blue-600 focus:ring-blue-500 bg-slate-800"
            />
            <span className="text-xs text-slate-300 leading-relaxed">
              I certify that I am authorized to conduct performance load testing against this destination.
              I understand that load testing unauthorized third-party services is strictly prohibited.
            </span>
          </label>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading || !userConfirmedAuthorization}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold shadow-md shadow-blue-600/20 transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              {loading ? 'Starting k6 Run...' : 'Execute Test'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
