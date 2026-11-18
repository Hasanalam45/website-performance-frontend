'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Activity, ShieldCheck, Cpu } from 'lucide-react';
import { api } from '@/lib/api';

export function Navbar() {
  const [health, setHealth] = useState<{ status: string; k6: boolean; gemini: boolean } | null>(null);

  useEffect(() => {
    api.getHealth()
      .then((res) => {
        setHealth({
          status: res.status,
          k6: res.services?.k6?.available ?? false,
          gemini: res.services?.gemini?.configured ?? false,
        });
      })
      .catch(() => setHealth({ status: 'offline', k6: false, gemini: false }));
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-900/80 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-6">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-lg text-white">
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-600 shadow-lg shadow-blue-500/20 text-white font-extrabold">
              <Activity className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="leading-tight tracking-tight">WebLoad</span>
              <span className="text-[10px] font-normal text-slate-400">STQA Load & AI Analyzer</span>
            </div>
          </Link>
        </div>

        {/* Engine status indicators */}
        <div className="flex items-center gap-4 text-xs font-medium">
          {/* k6 Engine Status */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-800 border border-slate-700/60 text-slate-300">
            <Cpu className="w-3.5 h-3.5 text-blue-400" />
            <span>k6 Engine:</span>
            <span className={health?.k6 ? 'text-emerald-400 font-semibold' : 'text-amber-400'}>
              {health ? (health.k6 ? 'Ready' : 'Not detected') : 'Checking...'}
            </span>
          </div>

          {/* Gemini AI Status */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-800 border border-slate-700/60 text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
            <span>Gemini AI:</span>
            <span className={health?.gemini ? 'text-purple-400 font-semibold' : 'text-slate-400'}>
              {health ? (health.gemini ? 'Connected' : 'Fallback active') : 'Checking...'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
