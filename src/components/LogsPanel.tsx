/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ActionLog } from '../types';
import { History, Flame, Star, Coins, UserCheck, ShieldAlert } from 'lucide-react';

interface LogsPanelProps {
  logs: ActionLog[];
}

export default function LogsPanel({ logs }: LogsPanelProps) {
  const [filter, setFilter] = useState<'all' | 'action' | 'pot' | 'system'>('all');

  const filteredLogs = logs.filter(log => {
    if (filter === 'all') return true;
    return log.type === filter;
  });

  return (
    <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl shadow-xl flex flex-col h-72 overflow-hidden select-none">
      {/* Panel Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-black/20 shrink-0">
        <h4 className="font-display font-semibold text-xs uppercase tracking-wider text-slate-250 flex items-center gap-1.5">
          <History className="w-4 h-4 text-emerald-400" />
          Live Matches Logs
        </h4>
        
        {/* Toggle filters */}
        <div className="flex bg-black/20 p-1 rounded-lg border border-white/10 select-none">
          {(['all', 'action', 'pot', 'system'] as const).map(type => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-2 py-0.5 rounded text-[10px] font-display font-bold uppercase tracking-wider transition-colors ${
                filter === type
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Logs Scroll Feed */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
        {filteredLogs.length === 0 ? (
          <div className="text-center text-slate-500 py-12 text-xs font-sans">
            No events match the selected logs filter.
          </div>
        ) : (
          filteredLogs.map(log => {
            let icon = <Star className="w-3.5 h-3.5 text-emerald-300" />;
            let bg = 'bg-white/2 text-slate-300';

            if (log.type === 'action') {
              icon = <Flame className="w-3.5 h-3.5 text-amber-400 animate-pulse-slow" />;
              bg = 'bg-amber-400/5 text-slate-200 border-l border-amber-400/30';
            } else if (log.type === 'pot') {
              icon = <Coins className="w-3.5 h-3.5 text-emerald-400" />;
              bg = 'bg-emerald-400/5 text-emerald-100 border-l border-emerald-400/30 font-semibold';
            } else if (log.type === 'buyin') {
              icon = <UserCheck className="w-3.5 h-3.5 text-blue-450 text-blue-400" />;
              bg = 'bg-blue-400/5 text-blue-100 border-l border-blue-400/30';
            } else if (log.type === 'system') {
              icon = <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />;
              bg = 'bg-black/30 text-slate-400';
            }

            return (
              <div
                key={log.id}
                className={`py-2 px-2.5 rounded-lg flex items-start gap-2.5 text-xs font-sans transition-all hover:scale-[1.005] ${bg}`}
              >
                <div className="mt-0.5 shrink-0 bg-black/40 p-1 rounded">
                  {icon}
                </div>
                <div className="flex-1 leading-relaxed">
                  <span className="font-mono text-[9px] text-slate-500 mr-2 shrink-0">{log.timestamp}</span>
                  <p className="inline text-slate-300 font-sans">{log.message}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
