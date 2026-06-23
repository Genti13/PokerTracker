/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Player, MatchSettings } from '../types';
import { RotateCw, HeartHandshake, FolderInput, UserPlus, Settings, RefreshCw, Trash2, Coins } from 'lucide-react';

interface AdminMatchControlsProps {
  players: Player[];
  pot: number;
  currentMaxBet: number;
  settings: MatchSettings;
  onUpdateSettings: (s: MatchSettings) => void;
  onCollectBets: () => void;
  onAwardPot: (winners: { id: string; amount: number }[]) => void;
  onStartNextHand: () => void;
  onResetMatch: () => void;
  onAddPlayer: (name: string, chips?: number) => void;
  onRemovePlayer: (id: string) => void;
  onRebuyPlayer: (id: string, amount: number) => void;
}

export default function AdminMatchControls({
  players,
  pot,
  currentMaxBet,
  settings,
  onUpdateSettings,
  onCollectBets,
  onAwardPot,
  onStartNextHand,
  onResetMatch,
  onAddPlayer,
  onRemovePlayer,
  onRebuyPlayer,
}: AdminMatchControlsProps) {
  // Tabs: 'admin' | 'settings' | 'players'
  const [activeTab, setActiveTab] = useState<'admin' | 'settings' | 'players'>('admin');
  
  // Custom winner selection state
  const [selectedWinners, setSelectedWinners] = useState<string[]>([]);
  const [customPayouts, setCustomPayouts] = useState<{ [id: string]: number }>({});
  const [isAwardingOpen, setIsAwardingOpen] = useState(false);

  // Quick player input state
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerStack, setNewPlayerStack] = useState(settings.startingChips.toString());

  // Quick re-buy state
  const [rebuyAmount, setRebuyAmount] = useState('1000');

  // Multiplier or custom payouts helper
  const handleToggleWinner = (id: string) => {
    setSelectedWinners(prev => {
      const isWinner = prev.includes(id);
      let updatedWinners;
      if (isWinner) {
        updatedWinners = prev.filter(wId => wId !== id);
      } else {
        updatedWinners = [...prev, id];
      }

      // Auto-recalculate split evenly
      const autoAmount = updatedWinners.length > 0 ? Math.floor(pot / updatedWinners.length) : 0;
      const nextPayouts: { [id: string]: number } = {};
      updatedWinners.forEach(wId => {
        nextPayouts[wId] = autoAmount;
      });
      setCustomPayouts(nextPayouts);

      return updatedWinners;
    });
  };

  const handleCustomPayoutChange = (id: string, val: string) => {
    const num = parseInt(val, 10) || 0;
    setCustomPayouts(prev => ({
      ...prev,
      [id]: num,
    }));
  };

  const handleAwardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedWinners.length === 0) return;

    const list = selectedWinners.map(id => ({
      id,
      amount: customPayouts[id] || 0,
    }));

    onAwardPot(list);
    setSelectedWinners([]);
    setCustomPayouts({});
    setIsAwardingOpen(false);
  };

  const totalsPayoutAmount: number = Object.keys(customPayouts).reduce(
    (acc: number, key: string) => acc + (customPayouts[key] as number || 0),
    0
  );

  return (
    <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl shadow-xl overflow-hidden relative select-none">
      {/* Frosted style tabs header bar */}
      <div className="flex border-b border-white/10 bg-black/20">
        <button
          onClick={() => setActiveTab('admin')}
          className={`flex-1 py-3 px-4 font-display font-semibold text-xs uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'admin'
              ? 'border-yellow-500 text-yellow-300 bg-white/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <HeartHandshake className="w-3.5 h-3.5" />
          Rounds & Pot
        </button>
        <button
          onClick={() => setActiveTab('players')}
          className={`flex-1 py-3 px-4 font-display font-semibold text-xs uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'players'
              ? 'border-yellow-500 text-yellow-300 bg-white/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <UserPlus className="w-3.5 h-3.5" />
          Players ({players.length})
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex-1 py-3 px-4 font-display font-semibold text-xs uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'settings'
              ? 'border-yellow-500 text-yellow-300 bg-white/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          Config
        </button>
      </div>

      <div className="p-4 md:p-5">
        {/* ================= TABS: ROUNDS & GAMEPLAY ADMIN ================= */}
        {activeTab === 'admin' && (
          <div className="flex flex-col gap-4">
            
            {/* Quick action buttons row */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={onCollectBets}
                className="bg-white/5 hover:bg-white/10 active:bg-white/15 text-slate-200 border border-white/10 rounded-xl p-3 flex flex-col items-center justify-center gap-1 text-center transition-all shadow-sm"
              >
                <FolderInput className="w-5 h-5 text-emerald-400" />
                <span className="font-display font-bold text-xs uppercase tracking-wide">Collect Bets</span>
                <span className="text-[10px] text-slate-400">Pile round bets to pot</span>
              </button>

              <button
                onClick={onStartNextHand}
                className="bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-750 text-white font-semibold rounded-xl p-3 flex flex-col items-center justify-center gap-1 text-center transition-all shadow-md shadow-emerald-600/10"
              >
                <RotateCw className="w-5 h-5 text-emerald-200" />
                <span className="font-display font-bold text-xs uppercase tracking-wide">Next Hand</span>
                <span className="text-[10px] text-emerald-200">Rotate blinds & deal</span>
              </button>
            </div>

            {/* Award Pot segment */}
            <div className="bg-black/20 rounded-xl p-4 border border-white/10 flex flex-col items-center">
              <div className="flex items-center justify-between w-full mb-2">
                <span className="text-xs text-slate-400 font-display font-medium uppercase tracking-wider">Pot Distribution</span>
                <span className="font-mono text-sm font-bold text-amber-400">{pot} chips available</span>
              </div>

              {!isAwardingOpen ? (
                <button
                  disabled={pot === 0}
                  onClick={() => {
                    setIsAwardingOpen(true);
                    setSelectedWinners([]);
                  }}
                  className={`w-full py-2.5 rounded-xl font-display font-bold text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 transition-all ${
                    pot === 0
                      ? 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/5'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/10'
                  }`}
                >
                  <Coins className="w-4 h-4" />
                  Award / Distribute Pot
                </button>
              ) : (
                <form onSubmit={handleAwardSubmit} className="w-full flex flex-col gap-3 mt-1.5">
                  <span className="text-xs text-slate-300 font-display">Check winner(s) of this pot:</span>
                  
                  {/* List of active gamers for selection */}
                  <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto pr-1">
                    {players
                      .filter(p => p.status !== 'sitting-out')
                      .map(p => {
                        const isChecked = selectedWinners.includes(p.id);
                        return (
                          <div
                            key={p.id}
                            onClick={() => handleToggleWinner(p.id)}
                            className={`flex items-center justify-between p-2 rounded-lg border cursor-pointer select-none transition-all ${
                              isChecked
                                ? 'bg-emerald-500/10 border-emerald-500/40'
                                : 'bg-white/5 border-white/5 hover:bg-white/10'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {}} // handled by div onClick
                                className="rounded text-emerald-500 focus:ring-emerald-500 h-4.5 w-4.5 accent-emerald-500"
                              />
                              <span className="text-sm font-display font-medium text-slate-100">{p.name}</span>
                            </div>

                            {isChecked && (
                              <div className="flex items-center gap-1 opacity-100">
                                <span className="text-[10px] text-slate-400 font-mono">Award:</span>
                                <input
                                  type="number"
                                  value={customPayouts[p.id] || 0}
                                  onClick={(e) => e.stopPropagation()} // stop toggle action when typing
                                  onChange={(e) => handleCustomPayoutChange(p.id, e.target.value)}
                                  className="w-20 bg-black/40 border border-white/10 rounded px-1.5 py-0.5 text-xs text-center font-mono text-emerald-300"
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>

                  {/* Submit actions */}
                  <div className="flex items-center justify-between border-t border-white/10 pt-3 mt-1">
                    <span className="font-mono text-xs text-slate-400">
                      Total payout: <span className={totalsPayoutAmount > pot ? 'text-red-400 font-bold' : 'text-slate-300'}>{totalsPayoutAmount} / {pot}</span>
                    </span>

                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setIsAwardingOpen(false)}
                        className="px-3 py-1 bg-white/5 hover:bg-white/10 text-slate-300 rounded-lg text-xs font-display font-semibold border border-white/10"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={selectedWinners.length === 0 || totalsPayoutAmount > pot}
                        className={`px-3 py-1 rounded-lg text-xs font-display font-bold uppercase tracking-wider ${
                          selectedWinners.length === 0 || totalsPayoutAmount > pot
                            ? 'bg-white/5 text-slate-500 cursor-not-allowed'
                            : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        }`}
                      >
                        Commit Pot
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* Quick Reset & Table Clear */}
            <button
              onClick={() => {
                if (confirm('Are you absolutely sure you want to reset the current match? All chips stacked will be restored to default value.')) {
                  onResetMatch();
                }
              }}
              className="py-1.5 text-[10px] font-display font-bold text-rose-400/80 hover:text-rose-400 tracking-wider flex items-center justify-center gap-1 uppercase hover:bg-rose-500/5 rounded-lg border border-transparent hover:border-white/10 transition-colors w-fit mx-auto mt-2"
            >
              <RefreshCw className="w-3 h-3" /> Reset Match
            </button>
          </div>
        )}

        {/* ================= TABS: PLAYER ROSTER AND RE-BUY ================= */}
        {activeTab === 'players' && (
          <div className="flex flex-col gap-4">
            {/* Quick add player inline form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newPlayerName.trim()) return;
                onAddPlayer(newPlayerName, parseInt(newPlayerStack, 10) || settings.startingChips);
                setNewPlayerName('');
              }}
              className="bg-black/25 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2.5"
            >
              <div className="text-xs font-display font-bold text-slate-300 uppercase tracking-wide">
                Add Player to Table
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Player name..."
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  className="bg-black/20 border border-white/10 text-white text-xs rounded-lg px-2.5 py-2.5 outline-none focus:border-emerald-500 w-full"
                />
                <input
                  type="number"
                  placeholder="Buy-In stack"
                  value={newPlayerStack}
                  onChange={(e) => setNewPlayerStack(e.target.value)}
                  className="bg-black/20 border border-white/10 text-white text-xs rounded-lg px-2.5 py-2.5 outline-none focus:border-emerald-500 w-full font-mono"
                />
              </div>
              <button
                type="submit"
                className="py-2 bg-emerald-650 bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-xs uppercase rounded-lg shadow"
              >
                Insert Player
              </button>
            </form>

            {/* List of active players for editing / deleting / re-buy */}
            <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
              <span className="text-xs text-slate-400 font-display font-medium">Table Roster</span>
              {players.map(p => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-2.5 bg-white/2 border border-white/5 rounded-xl"
                >
                  <div className="flex flex-col pr-2">
                    <span className="text-xs font-display font-bold text-slate-200 uppercase truncate">
                      {p.name}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      Stack: {p.chips} | Total BI: {p.totalBuyIn}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Quick Re-buy button */}
                    <button
                      onClick={() => onRebuyPlayer(p.id, parseInt(rebuyAmount, 10))}
                      className="px-2 py-1 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-300 border border-yellow-500/15 rounded font-display text-[10px] uppercase font-bold transition-colors"
                      title="Quick Re-buy chips"
                    >
                      +{rebuyAmount} Re-Buy
                    </button>

                    {/* Trash remove button */}
                    <button
                      onClick={() => {
                        if (confirm(`Remove ${p.name} from the table?`)) {
                          onRemovePlayer(p.id);
                        }
                      }}
                      className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded transition-colors"
                      title="Remove Player"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick config for Rebuy increment values */}
            <div className="flex items-center justify-between text-xs text-slate-400 border-t border-white/10 pt-3">
              <span>Set Quick Re-buy Amount:</span>
              <input
                type="number"
                value={rebuyAmount}
                onChange={(e) => setRebuyAmount(e.target.value)}
                className="w-20 bg-black/20 border border-white/10 rounded px-1.5 py-0.5 text-center font-mono text-white text-xs outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        )}

        {/* ================= TABS: BLINDS & STACK SETTINGS ================= */}
        {activeTab === 'settings' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              alert('Settings updated successfully!');
            }}
            className="flex flex-col gap-4"
          >
            {/* SB */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-300 font-display font-medium">Small Blind Amount</label>
              <input
                type="number"
                value={settings.smallBlind}
                onChange={(e) => {
                  const sb = parseInt(e.target.value, 10) || 0;
                  onUpdateSettings({ ...settings, smallBlind: sb });
                }}
                className="bg-black/20 border border-white/10 text-white text-sm rounded-lg px-2.5 py-2 outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            {/* BB */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-300 font-display font-medium">Big Blind Amount</label>
              <input
                type="number"
                value={settings.bigBlind}
                onChange={(e) => {
                  const bb = parseInt(e.target.value, 10) || 0;
                  onUpdateSettings({ ...settings, bigBlind: bb });
                }}
                className="bg-black/20 border border-white/10 text-white text-sm rounded-lg px-2.5 py-2 outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            {/* Default Buy-In */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-300 font-display font-medium">Default Starting Chips Stack</label>
              <input
                type="number"
                value={settings.startingChips}
                onChange={(e) => {
                  const starting = parseInt(e.target.value, 10) || 0;
                  onUpdateSettings({ ...settings, startingChips: starting });
                }}
                className="bg-black/20 border border-white/10 text-white text-sm rounded-lg px-2.5 py-2 outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div className="bg-white/5 text-slate-300 text-[11px] p-2.5 rounded-lg border border-white/10 font-sans mt-1">
              Settings persist automatically via LocalStorage. New players joining the match will receive the starting chips configured above.
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
