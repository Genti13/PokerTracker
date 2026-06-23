/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Player } from '../types';
import { Coins, CircleArrowUp, Ban, Maximize2, ShieldAlert } from 'lucide-react';

interface ActionControlsProps {
  player: Player | undefined; // The active player taking their turn
  currentMaxBet: number;
  onFold: (id: string) => void;
  onCheck: (id: string) => void;
  onCall: (id: string) => void;
  onRaise: (id: string, amount: number) => void;
  onAllIn: (id: string) => void;
}

export default function ActionControls({
  player,
  currentMaxBet,
  onFold,
  onCheck,
  onCall,
  onRaise,
  onAllIn,
}: ActionControlsProps) {
  if (!player) {
    return (
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 text-center text-slate-400 select-none">
        <ShieldAlert className="w-8 h-8 text-emerald-400/80 mx-auto mb-2" />
        <h4 className="font-display font-semibold text-slate-300">No Action Pending</h4>
        <p className="text-xs text-slate-500 mt-1">Select a player or change dealer button to advance turn.</p>
      </div>
    );
  }

  const callAmount = currentMaxBet - player.currentBet;
  const canCheck = callAmount === 0;
  
  // Custom raise setting state
  const minRaiseTo = Math.max(currentMaxBet * 2, currentMaxBet + 10);
  const [raiseValue, setRaiseValue] = useState<number>(minRaiseTo);

  // Recalculate minimum raise when active player or table bet changes
  useEffect(() => {
    const minVal = currentMaxBet > 0 ? currentMaxBet + 10 : 20;
    setRaiseValue(Math.min(minVal, player.chips + player.currentBet));
  }, [player, currentMaxBet]);

  // Adjust custom raise using chip presets
  const incrementRaise = (increment: number) => {
    setRaiseValue(prev => {
      const target = prev + increment;
      const maxPossible = player.chips + player.currentBet;
      return Math.min(target, maxPossible);
    });
  };

  const handleCustomRaiseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (raiseValue === player.chips + player.currentBet) {
      onAllIn(player.id);
    } else {
      onRaise(player.id, raiseValue);
    }
  };

  const isAllInRaise = raiseValue >= player.chips + player.currentBet;

  return (
    <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 md:p-5 shadow-xl relative select-none">
      {/* Golden/Emerald style header stripe */}
      <div className="absolute top-0 inset-x-0 h-1 bg-yellow-500 rounded-t-2xl" />

      {/* Title block with active player summary */}
      <div className="flex items-center justify-between mb-4 border-b border-white/15 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-yellow-500/20 border border-yellow-400/30 flex items-center justify-center font-display font-semibold text-yellow-300">
            {player.name[0]?.toUpperCase()}
          </div>
          <div>
            <span className="text-xs text-slate-400 uppercase font-mono tracking-wider block">YOUR TURN</span>
            <span className="font-display font-bold text-slate-100 text-sm md:text-base">{player.name}</span>
          </div>
        </div>
        <div className="text-right">
          <span className="text-xs text-slate-400 font-mono block">YOUR STACK</span>
          <span className="font-mono font-bold text-emerald-400 text-sm md:text-base">{player.chips} chips</span>
        </div>
      </div>

      {/* Basic Poker Actions Block */}
      <div className="grid grid-cols-3 gap-2.5 mb-5">
        {/* 1. Fold Button */}
        <button
          onClick={() => onFold(player.id)}
          className="bg-rose-500/10 hover:bg-rose-500/20 active:bg-rose-500/30 text-rose-400 border border-rose-500/30 rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 transition-all text-center min-h-[44px]"
        >
          <Ban className="w-4 h-4 text-rose-400" />
          <span className="font-display font-bold text-xs uppercase tracking-wide">Fold (Pass)</span>
        </button>

        {/* 2. Check or Call Button */}
        {canCheck ? (
          <button
            onClick={() => onCheck(player.id)}
            className="bg-emerald-500/15 hover:bg-emerald-500/25 active:bg-emerald-500/35 text-emerald-300 border border-emerald-500/30 rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 transition-all text-center min-h-[44px]"
          >
            <Coins className="w-4 h-4 text-emerald-400" />
            <span className="font-display font-bold text-xs uppercase tracking-wide">Check (Pass)</span>
          </button>
        ) : (
          <button
            onClick={() => onCall(player.id)}
            className="bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-semibold rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 transition-all text-center min-h-[44px] shadow-md shadow-emerald-500/10"
          >
            <Coins className="w-4 h-4 text-emerald-200" />
            <div className="flex flex-col">
              <span className="font-display font-bold text-xs uppercase tracking-wide">Call</span>
              <span className="font-mono text-[10px] text-emerald-100">+{callAmount}</span>
            </div>
          </button>
        )}

        {/* 3. All In Button */}
        <button
          onClick={() => onAllIn(player.id)}
          className="bg-gradient-to-r from-amber-600 to-red-600 hover:from-amber-500 hover:to-red-500 active:from-amber-700 active:to-red-700 text-white font-bold rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 transition-all text-center min-h-[44px] shadow-md"
        >
          <Maximize2 className="w-4 h-4 text-amber-200 animate-pulse" />
          <span className="font-display font-medium text-xs uppercase tracking-wide">All-In</span>
        </button>
      </div>

      {/* "Go Up" (Raise / Bet) Custom Block */}
      {player.chips > 0 && (
        <form onSubmit={handleCustomRaiseSubmit} className="bg-black/25 rounded-xl p-4 border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-300 uppercase font-display font-medium flex items-center gap-1">
              <CircleArrowUp className="w-3.5 h-3.5 text-yellow-500" />
              Go Up (Raise / Bet size)
            </span>
            <span className="font-mono text-xs font-semibold text-slate-400">
              {isAllInRaise ? 'All-In Amount!' : `Total Bet: ${raiseValue}`}
            </span>
          </div>

          {/* Quick chip preset increments grid */}
          <div className="grid grid-cols-4 gap-1.5 mb-3">
            {[10, 25, 100, 500].map(inc => {
              const disabled = raiseValue + inc > player.chips + player.currentBet;
              return (
                <button
                  key={inc}
                  type="button"
                  disabled={disabled}
                  onClick={() => incrementRaise(inc)}
                  className={`py-1 text-xs font-mono font-bold rounded border transition-colors ${
                    disabled
                      ? 'bg-white/5 text-slate-600 border-white/5 cursor-not-allowed'
                      : 'bg-white/5 hover:bg-white/10 active:bg-white/15 text-yellow-400 border-white/10'
                  }`}
                >
                  +{inc}
                </button>
              );
            })}
          </div>

          {/* Slider input */}
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={Math.min(currentMaxBet > 0 ? currentMaxBet + 10 : 20, player.chips + player.currentBet)}
              max={player.chips + player.currentBet}
              step={10}
              value={raiseValue}
              onChange={(e) => setRaiseValue(parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            
            <button
              type="submit"
              className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-white font-display font-bold text-xs uppercase rounded-lg shadow-md shrink-0 transition-colors"
            >
              Raise
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
