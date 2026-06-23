/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Player } from '../types';
import { Coins, ShieldAlert, Award, Star } from 'lucide-react';
import { formatChips } from '../utils/pokerHelpers';

interface TableRingProps {
  players: Player[];
  activeTurnIndex: number;
  pot: number;
  currentMaxBet: number;
  onPlayerClick?: (player: Player) => void;
}

export default function TableRing({
  players,
  activeTurnIndex,
  pot,
  currentMaxBet,
  onPlayerClick,
}: TableRingProps) {
  return (
    <div className="w-full relative flex flex-col items-center">
      {/* 1. Large Screen Ellipse Table Visualizer */}
      <div className="hidden md:flex w-full max-w-4xl aspect-[21/9] bg-[#1b4332] border-[12px] border-amber-800 rounded-[100px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] relative items-center justify-center my-6 z-10 overflow-visible">
        {/* Table Felt Inner Shadow / Texture */}
        <div className="absolute inset-2 bg-radial from-[#2d6a4f] to-[#1b4332] rounded-[90px] opacity-90 border border-[#40916c]/30" />
        
        {/* Central Pot Display */}
        <div className="z-20 text-center flex flex-col items-center select-none animate-pulse-slow">
          <div className="bg-amber-500 text-slate-950 px-4 py-1.5 rounded-full font-display font-bold text-xs tracking-wider shadow-lg flex items-center gap-1.5 uppercase transition-transform hover:scale-105">
            <Coins className="w-4 h-4" />
            Active Pot
          </div>
          <p className="text-4xl lg:text-5xl font-mono font-bold text-white mt-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] tracking-wide">
            {formatChips(pot)}
          </p>
          {currentMaxBet > 0 && (
            <div className="mt-1 text-emerald-300 text-xs font-mono font-medium tracking-tight bg-[#2d6a4f]/80 px-2.5 py-0.5 rounded border border-[#40916c]/40">
              Current Bet: {currentMaxBet}
            </div>
          )}
        </div>

        {/* Players ring distribution (8 seats maximum supported in ellipse layout) */}
        {players.map((player, index) => {
          const isActiveTurn = index === activeTurnIndex;
          
          // Outer placement angles for up to 8 positions
          // 0: top-mid, 1: top-right, 2: right, 3: bottom-right, 4: bottom-mid, 5: bottom-left, 6: left, 7: top-left
          const totalSeats = players.length;
          const angle = (index / totalSeats) * 2 * Math.PI - Math.PI / 2;
          
          // Calculate percentage placement
          const radiusX = 46; // horizontal radius in percent
          const radiusY = 40; // vertical radius in percent
          const x = 50 + radiusX * Math.cos(angle);
          const y = 50 + radiusY * Math.sin(angle);

          return (
            <div
              key={player.id}
              onClick={() => onPlayerClick && onPlayerClick(player)}
              style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)' }}
              className="absolute z-20 group cursor-pointer transition-all duration-300 hover:scale-105"
            >
              <PlayerSeatBubble player={player} isActive={isActiveTurn} index={index} />
            </div>
          );
        })}
      </div>

      {/* 2. Mobile Compact visualizer - replaces ring on small viewports */}
      <div className="md:hidden w-full flex flex-col gap-4 mt-2">
        {/* POT card banner */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl relative overflow-hidden flex items-center justify-between">
          <div className="absolute top-0 right-0 py-6 px-12 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex flex-col gap-1">
            <span className="text-emerald-400 font-display font-semibold uppercase text-xs tracking-wider flex items-center gap-1.5">
              <Coins className="w-4 h-4 inline-block" /> Total Pot Size
            </span>
            <span className="text-3xl font-mono font-bold text-white tracking-wide">
              {formatChips(pot)}
            </span>
          </div>

          {currentMaxBet > 0 && (
            <div className="bg-emerald-500/10 px-3 py-2 rounded-xl border border-white/10 text-right">
              <div className="text-[10px] text-emerald-400 font-mono">CALL AMOUNT</div>
              <div className="text-sm font-semibold text-white font-mono">{currentMaxBet}</div>
            </div>
          )}
        </div>

        {/* Dense mobile roster grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {players.map((player, index) => {
            const isActiveTurn = index === activeTurnIndex;
            return (
              <div
                key={player.id}
                onClick={() => onPlayerClick && onPlayerClick(player)}
                className={`backdrop-blur-md rounded-xl p-3 border cursor-pointer select-none transition-all duration-300 relative overflow-hidden ${
                  isActiveTurn 
                    ? 'border-yellow-500 bg-white/10 ring-2 ring-yellow-500/30' 
                    : player.status === 'folded' 
                    ? 'border-white/5 bg-white/2 opacity-50' 
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
              >
                {/* Active glow strip */}
                {isActiveTurn && (
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-yellow-500" />
                )}

                {/* Status Badges */}
                <div className="absolute right-2 top-2 flex items-center gap-1">
                  {player.isDealer && (
                    <span className="w-5 h-5 flex items-center justify-center bg-yellow-500 text-slate-900 rounded-full font-bold text-[10px] shadow-sm select-none">
                      D
                    </span>
                  )}
                  {player.isSmallBlind && (
                    <span className="w-5 h-5 flex items-center justify-center bg-blue-500 text-white rounded-full font-bold text-[9px] shadow-sm select-none">
                      SB
                    </span>
                  )}
                  {player.isBigBlind && (
                    <span className="w-5 h-5 flex items-center justify-center bg-purple-500 text-white rounded-full font-bold text-[9px] shadow-sm select-none">
                      BB
                    </span>
                  )}
                </div>

                {/* Player details */}
                <div className="flex flex-col gap-1 pr-6 pt-0.5">
                  <span className="font-display font-semibold text-sm truncate text-slate-100 flex items-center gap-1">
                    {player.name}
                    {player.status === 'all-in' && (
                      <span className="text-[10px] bg-red-650 text-white px-1.5 py-0.5 rounded-md font-bold text-center">ALL IN</span>
                    )}
                  </span>
                  
                  {/* Current Bet stack */}
                  {player.currentBet > 0 && (
                    <div className="flex items-center gap-1 text-emerald-300 font-mono text-xs font-semibold my-0.5 bg-emerald-500/10 px-1.5 py-0.5 rounded w-fit border border-emerald-500/20">
                      <Coins className="w-3 h-3" />
                      Bet: {player.currentBet}
                    </div>
                  )}

                  <div className="text-xs text-slate-400 flex items-center gap-0.5 mt-0.5">
                    <span className="font-mono text-emerald-300 font-semibold">{formatChips(player.chips)}</span>
                    <span>stack</span>
                  </div>
                </div>

                {/* Secondary layout if folded */}
                {player.status === 'folded' && (
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[0.5px] flex items-center justify-center pointer-events-none">
                    <span className="bg-slate-900/90 text-slate-400 border border-white/5 px-2 py-0.5 rounded-md font-display font-medium text-[10px] tracking-wider uppercase">
                      FOLDED
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Seat bubble component for desktop Table Ring
interface PlayerSeatBubbleProps {
  player: Player;
  isActive: boolean;
  index: number;
}

function PlayerSeatBubble({ player, isActive, index }: PlayerSeatBubbleProps) {
  let borderClass = 'border-white/10 bg-white/5 text-white backdrop-blur-md';
  if (isActive) {
    borderClass = 'border-yellow-500 scale-105 bg-white/10 shadow-[0_0_15px_rgba(234,179,8,0.3)] ring-2 ring-yellow-500/40';
  } else if (player.status === 'folded') {
    borderClass = 'border-white/5 bg-white/2 opacity-40 backdrop-blur-[0.5px]';
  } else if (player.status === 'all-in') {
    borderClass = 'border-red-500/50 bg-red-950/40 text-red-50 ring-2 ring-red-500/20';
  }

  return (
    <div className={`w-36 rounded-2xl p-2.5 border-2 text-center relative select-none flex flex-col gap-1 shadow-2xl transition-all duration-300 ${borderClass}`}>
      {/* PrimeNG style top highlight row for active player */}
      {isActive && (
        <div className="absolute top-0 left-4 right-4 h-0.5 bg-gradient-to-r from-amber-400 to-yellow-500" />
      )}

      {/* Badges container */}
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex gap-1 justify-center">
        {player.isDealer && (
          <span className="w-5 h-5 flex items-center justify-center bg-yellow-500 text-slate-950 rounded-full font-bold text-[10px] border border-white/10 shadow-md" title="Dealer">
            D
          </span>
        )}
        {player.isSmallBlind && (
          <span className="w-5 h-5 flex items-center justify-center bg-blue-500 text-white rounded-full font-bold text-[9px] border border-white/10 shadow-md" title="Small Blind">
            SB
          </span>
        )}
        {player.isBigBlind && (
          <span className="w-5 h-5 flex items-center justify-center bg-purple-500 text-white rounded-full font-bold text-[9px] border border-white/10 shadow-md" title="Big Blind">
            BB
          </span>
        )}
      </div>

      <div className="font-display font-semibold text-sm truncate uppercase tracking-tight mt-1">
        {player.name}
      </div>

      <div className="flex flex-col items-center justify-center gap-0.5">
        <div className="font-mono text-xs text-slate-400">Stack</div>
        <div className="font-mono font-bold text-base text-emerald-400">
          {formatChips(player.chips)}
        </div>
      </div>

      {/* Dynamic current bet tracking stack badge */}
      {player.currentBet > 0 && (
        <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 bg-yellow-500 text-black px-2 py-0.5 rounded font-mono font-bold text-[11px] shadow-lg flex items-center gap-1 whitespace-nowrap border border-yellow-600 animate-bounce-subtle">
          <Coins className="w-3 h-3" />
          {player.currentBet}
        </div>
      )}

      {/* Fold overlay state */}
      {player.status === 'folded' && (
        <span className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center text-slate-400 font-display font-bold text-xs tracking-wider uppercase">
          Folded
        </span>
      )}

      {/* All-In action overlay */}
      {player.status === 'all-in' && (
        <div className="absolute inset-x-0 -bottom-3 flex justify-center">
          <span className="bg-red-600 text-white text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shadow border border-red-700 animate-pulse">
            ALL-IN 🚀
          </span>
        </div>
      )}
    </div>
  );
}
