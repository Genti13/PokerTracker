/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePokerMatch } from './hooks/usePokerMatch';
import TableRing from './components/TableRing';
import ActionControls from './components/ActionControls';
import AdminMatchControls from './components/AdminMatchControls';
import LogsPanel from './components/LogsPanel';
import { Player } from './types';
import { Coins, Settings2, ShieldCheck, UserCog, Volume2, Info, ChevronRight, X, UserMinus, RotateCw } from 'lucide-react';

export default function App() {
  const {
    players,
    pot,
    settings,
    logs,
    activeTurnIndex,
    setActiveTurnIndex,
    dealerIndex,
    currentMaxBet,
    setSettings,
    addPlayer,
    removePlayer,
    rebuyPlayer,
    foldPlayer,
    checkPlayer,
    callPlayer,
    raisePlayer,
    allInPlayer,
    collectBetsToPot,
    awardPot,
    startNextHand,
    resetMatch,
    setPlayers,
    addLog,
  } = usePokerMatch();

  // Dialog / Modal state for clicking a player's seat bubble
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [editChipsVal, setEditChipsVal] = useState<number>(1000);
  const [isQuickHelpOpen, setIsQuickHelpOpen] = useState<boolean>(true);

  // Active playing status
  const activeTurnPlayer = players[activeTurnIndex];

  // Action overrides of clicking seat bubble
  const handlePlayerBubblesClick = (player: Player) => {
    setSelectedPlayer(player);
    setEditChipsVal(player.chips);
  };

  const handleUpdateSelectedPlayerChips = () => {
    if (!selectedPlayer) return;
    setPlayers(prev => prev.map(p => {
      if (p.id === selectedPlayer.id) {
        addLog(`Adjusted ${p.name}'s stack of chips to ${editChipsVal}.`, 'buyin');
        return { ...p, chips: editChipsVal };
      }
      return p;
    }));
    setSelectedPlayer(null);
  };

  const handleSetDealerManual = (id: string) => {
    setPlayers(prev => {
      const idx = prev.findIndex(p => p.id === id);
      if (idx === -1) return prev;
      
      const updated = prev.map((p, i) => ({
        ...p,
        isDealer: i === idx,
        isSmallBlind: false, // will recompute on blinds trigger
        isBigBlind: false,
      }));
      
      addLog(`Manually shifted dealer button (D) to ${prev[idx].name}.`, 'system');
      return updated;
    });
    setSelectedPlayer(null);
  };

  const handleSetTurnManual = (id: string) => {
    const idx = players.findIndex(p => p.id === id);
    if (idx !== -1) {
      setActiveTurnIndex(idx);
      addLog(`Manually set active turn action to ${players[idx].name}.`, 'system');
    }
    setSelectedPlayer(null);
  };

  return (
    <div className="min-h-screen text-slate-100 flex flex-col font-sans relative antialiased pb-12">
      {/* Decorative blurred casino glow elements */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-12 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* 1. TOP HEADER BRAND BAR */}
      <header className="px-4 py-4 md:px-6 md:py-5 bg-white/5 border-b border-white/10 backdrop-blur-md sticky top-0 z-40 select-none shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          
          {/* Logo & title with Frosted Glass aesthetics */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20 ring-1 ring-white/20">
              <Coins className="w-5.5 h-3.5 text-white transform -rotate-12" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-emerald-500 text-slate-950 text-[10px] font-bold font-mono px-2 py-0.5 rounded uppercase tracking-wider">
                  Live Match
                </span>
                <span className="text-[10px] text-emerald-400 font-bold font-mono uppercase tracking-wider">
                  Glassmorphic Pro
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-300 tracking-tight">
                Poker Chips Mobile Tracker
              </h1>
            </div>
          </div>

          {/* Quick config badges summary */}
          <div className="flex items-center gap-2">
            <div className="bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 shadow-inner flex items-center gap-1.5">
              <Settings2 className="w-3.5 h-3.5 text-slate-400" />
              <div className="text-left">
                <span className="text-[10px] text-slate-500 font-mono block leading-none uppercase">Blinds</span>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  {settings.smallBlind} / {settings.bigBlind}
                </span>
              </div>
            </div>

            <div className="bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 shadow-inner flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <div className="text-left">
                <span className="text-[10px] text-slate-500 font-mono block leading-none uppercase">Status</span>
                <span className="text-xs font-mono font-bold text-slate-200 uppercase">
                  Connected
                </span>
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* 2. MAIN LAYOUT AND PANELS CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-4 md:py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 relative z-10">
        
        {/* Quick Instructions banner - can be closed */}
        {isQuickHelpOpen && (
          <div className="col-span-12 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-start gap-3 relative overflow-hidden select-none animate-fade-in">
            <div className="absolute right-0 top-0 py-12 px-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
            <div className="bg-white/10 p-2 rounded-xl text-emerald-300 shrink-0 border border-white/10">
              <Info className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h4 className="font-display font-semibold text-slate-200 text-sm">Responsive Live Poker Companion</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Track poker chips for home games directly on your phone or tablet. Auto-assigns Small/Big Blinds based on the dealer button position. Tapping on a player's seat bubble opens manual overrides to edit stacks or move buttons on-demand!
              </p>
            </div>
            <button
              onClick={() => setIsQuickHelpOpen(false)}
              className="text-slate-400 hover:text-slate-200 transition-colors p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* LEFT COLUMN/TOP (8 columns wide): Poker table representation & active action flow */}
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-5 md:gap-6">
          
          {/* Card containing Table Felt Ring */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-4 md:p-6 shadow-2xl relative">
            <div className="absolute top-4 left-6 flex items-center gap-1.5 select-none">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-xs font-display font-semibold tracking-wider text-slate-400 uppercase">
                Interactive table ring
              </span>
            </div>

            <TableRing
              players={players}
              activeTurnIndex={activeTurnIndex}
              pot={pot}
              currentMaxBet={currentMaxBet}
              onPlayerClick={handlePlayerBubblesClick}
            />
          </div>

          {/* Player betting movements cards panel */}
          <ActionControls
            player={activeTurnPlayer}
            currentMaxBet={currentMaxBet}
            onFold={foldPlayer}
            onCheck={checkPlayer}
            onCall={callPlayer}
            onRaise={raisePlayer}
            onAllIn={allInPlayer}
          />
        </div>

        {/* RIGHT COLUMN/BOTTOM (4 columns wide): Setup admin controls & audit logs */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-5 md:gap-6">
          
          {/* Game phase configurations tab & rosters */}
          <AdminMatchControls
            players={players}
            pot={pot}
            currentMaxBet={currentMaxBet}
            settings={settings}
            onUpdateSettings={setSettings}
            onCollectBets={collectBetsToPot}
            onAwardPot={awardPot}
            onStartNextHand={startNextHand}
            onResetMatch={resetMatch}
            onAddPlayer={addPlayer}
            onRemovePlayer={removePlayer}
            onRebuyPlayer={rebuyPlayer}
          />

          {/* Chronological events log stream */}
          <LogsPanel logs={logs} />
        </div>

      </main>

      {/* 3. MODAL OVERLAY: EDIT STACKS, MANUAL MOVE DEALER ON SEAT CLICK */}
      {selectedPlayer && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-3xl w-full max-w-md p-6 shadow-3xl relative select-none animate-scale-up">
            
            <button
              onClick={() => setSelectedPlayer(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-4">
              <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-emerald-400 flex items-center justify-center">
                <UserCog className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-mono block">PLAYER ADMIN</span>
                <span className="font-display font-medium text-slate-100 text-base">Adjust {selectedPlayer.name}</span>
              </div>
            </div>

            {/* Quick edit fields */}
            <div className="flex flex-col gap-4">
              
              {/* Chips stack adjustments */}
              <div className="flex flex-col gap-2">
                <label className="text-xs text-slate-400 font-display">Current Stack Size (chips)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={editChipsVal}
                    onChange={(e) => setEditChipsVal(Math.max(0, parseInt(e.target.value, 10) || 0))}
                    className="bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-slate-100 font-mono text-sm flex-1 outline-none focus:border-emerald-500"
                  />
                  <button
                    onClick={handleUpdateSelectedPlayerChips}
                    className="px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-xs uppercase tracking-wider rounded-xl shadow transition-colors"
                  >
                    Update Stack
                  </button>
                </div>
              </div>

              {/* Advanced buttons */}
              <div className="border-t border-white/10 pt-4 mt-2 flex flex-col gap-2.5">
                <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Direct Button Transfers</span>
                
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleSetDealerManual(selectedPlayer.id)}
                    className="py-2.5 px-3 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/15 rounded-xl font-display text-xs font-bold transition-all"
                  >
                    Give Dealer (D) Button
                  </button>

                  <button
                    onClick={() => {
                      // Set turn directly
                      const targetIdx = players.findIndex(p => p.id === selectedPlayer.id);
                      if (targetIdx !== -1) {
                        handleSetTurnManual(selectedPlayer.id);
                      }
                    }}
                    className="py-2.5 px-3 bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 rounded-xl font-display text-xs font-bold transition-all"
                  >
                    Force Turn Action
                  </button>
                </div>
              </div>

              {/* Safety Delete Player */}
              <button
                onClick={() => {
                  if (confirm(`Remove ${selectedPlayer.name} from the table?`)) {
                    removePlayer(selectedPlayer.id);
                    setSelectedPlayer(null);
                  }
                }}
                className="mt-4 py-2.5 w-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/15 rounded-xl font-display text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <UserMinus className="w-4 h-4" />
                Kick {selectedPlayer.name} from Table
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
