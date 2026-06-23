/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { Player, ActionLog, GamePhase, MatchSettings, PlayerStatus } from '../types';
import { createPlayer, generateLog, assignBlinds } from '../utils/pokerHelpers';

const INITIAL_PLAYERS_DATA = [
  { name: 'Alex', chips: 1000 },
  { name: 'Beatriz', chips: 1000 },
  { name: 'Carlos', chips: 1000 },
  { name: 'Daniela', chips: 1000 },
];

const LOCAL_STORAGE_KEY_PLAYERS = 'poker_tracker_players';
const LOCAL_STORAGE_KEY_SETTINGS = 'poker_tracker_settings';
const LOCAL_STORAGE_KEY_POT = 'poker_tracker_pot';
const LOCAL_STORAGE_KEY_PHASE = 'poker_tracker_phase';
const LOCAL_STORAGE_KEY_LOGS = 'poker_tracker_logs';
const LOCAL_STORAGE_KEY_DEALER = 'poker_tracker_dealer';
const LOCAL_STORAGE_KEY_TURN = 'poker_tracker_turn';

export function usePokerMatch() {
  // --- Game Settings ---
  const [settings, setSettings] = useState<MatchSettings>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_SETTINGS);
    return saved ? JSON.parse(saved) : { smallBlind: 10, bigBlind: 20, startingChips: 1000 };
  });

  // --- Players list ---
  const [players, setPlayers] = useState<Player[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_PLAYERS);
    if (saved) return JSON.parse(saved);
    
    // Default initial setup
    const initialPlayers = INITIAL_PLAYERS_DATA.map((p, i) => createPlayer(p.name, p.chips));
    // Assign starter dealer & blinds
    if (initialPlayers.length > 0) {
      initialPlayers[0].isDealer = true;
      initialPlayers[0].isSmallBlind = false; // logic will rotate
    }
    return assignBlinds(initialPlayers, 0);
  });

  // --- Match state ---
  const [pot, setPot] = useState<number>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_POT);
    return saved ? parseInt(saved, 10) : 0;
  });

  const [phase, setPhase] = useState<GamePhase>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_PHASE);
    return (saved as GamePhase) || 'setup';
  });

  const [dealerIndex, setDealerIndex] = useState<number>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_DEALER);
    return saved ? parseInt(saved, 10) : 0;
  });

  const [activeTurnIndex, setActiveTurnIndex] = useState<number>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_TURN);
    return saved ? parseInt(saved, 10) : 0;
  });

  const [logs, setLogs] = useState<ActionLog[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_LOGS);
    if (saved) return JSON.parse(saved);
    return [
      generateLog('Poker Match Started! Add players to begin.', 'system'),
      generateLog('Setup blinds as SB: 10, BB: 20.', 'system'),
    ];
  });

  // --- Save to LocalStorage ---
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PLAYERS, JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_POT, pot.toString());
  }, [pot]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PHASE, phase);
  }, [phase]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_DEALER, dealerIndex.toString());
  }, [dealerIndex]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_TURN, activeTurnIndex.toString());
  }, [activeTurnIndex]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_LOGS, JSON.stringify(logs));
  }, [logs]);

  // --- Helper state getters ---
  const activePlayers = players.filter(p => p.status !== 'sitting-out');
  const livingPlayers = players.filter(p => p.status === 'active' || p.status === 'all-in');
  const currentMaxBet = Math.max(...players.map(p => p.currentBet), 0);

  // --- Log action ---
  const addLog = useCallback((message: string, type: ActionLog['type'] = 'action') => {
    setLogs(prev => [generateLog(message, type), ...prev.slice(0, 99)]);
  }, []);

  // --- Reset Entire Match ---
  const resetMatch = useCallback((customPlayers?: { name: string; startingChips: number }[]) => {
    const targetPlayers = customPlayers || INITIAL_PLAYERS_DATA;
    const freshPlayers = targetPlayers.map(p => createPlayer(p.name, p.startingChips || settings.startingChips));
    freshPlayers[0].isDealer = true;
    const completePlayers = assignBlinds(freshPlayers, 0);

    setPlayers(completePlayers);
    setPot(0);
    setPhase('betting');
    setDealerIndex(0);
    setActiveTurnIndex(0);
    setLogs([
      generateLog('New match initiated & stacks refilled!', 'system'),
      generateLog(`Blinds: ${settings.smallBlind} / ${settings.bigBlind}`, 'system'),
    ]);
  }, [settings]);

  // --- Turn Management Helper ---
  const moveToNextTurn = useCallback((currentPlayersState: Player[], currentIdx: number) => {
    if (currentPlayersState.length === 0) return;
    
    // Find next active player that is not folded, not sitting-out, and not all-in (with chips left)
    let nextIdx = currentIdx;
    let found = false;
    for (let i = 1; i <= currentPlayersState.length; i++) {
      const idx = (currentIdx + i) % currentPlayersState.length;
      const p = currentPlayersState[idx];
      if (p.status === 'active' && p.chips > 0) {
        nextIdx = idx;
        found = true;
        break;
      }
    }
    
    if (found) {
      setActiveTurnIndex(nextIdx);
    }
  }, []);

  // --- Player Management ---
  const addPlayer = useCallback((name: string, customChips?: number) => {
    const chipsVal = customChips || settings.startingChips;
    const newP = createPlayer(name, chipsVal);
    
    setPlayers(prev => {
      const nextList = [...prev, newP];
      return assignBlinds(nextList, dealerIndex);
    });
    addLog(`Player ${name} joined the table with ${chipsVal} chips.`, 'system');
  }, [settings, dealerIndex, addLog]);

  const removePlayer = useCallback((id: string) => {
    setPlayers(prev => {
      const target = prev.find(p => p.id === id);
      if (target) {
        addLog(`Player ${target.name} left the table.`, 'system');
      }
      const nextList = prev.filter(p => p.id !== id);
      return assignBlinds(nextList, 0);
    });
    setDealerIndex(0);
    setActiveTurnIndex(0);
  }, [addLog]);

  const rebuyPlayer = useCallback((id: string, amount: number) => {
    setPlayers(prev => prev.map(p => {
      if (p.id === id) {
        addLog(`${p.name} did a Re-Buy (+${amount} chips).`, 'buyin');
        return {
          ...p,
          chips: p.chips + amount,
          totalBuyIn: p.totalBuyIn + amount,
          status: p.status === 'sitting-out' ? 'active' : p.status,
        };
      }
      return p;
    }));
  }, [addLog]);

  // --- Set Blinds Manually / Auto ---
  const postBlinds = useCallback(() => {
    setPlayers(prev => {
      const updated = prev.map(p => {
        let bet = 0;
        let chips = p.chips;
        
        if (p.isSmallBlind) {
          bet = Math.min(settings.smallBlind, chips);
          chips -= bet;
          addLog(`${p.name} posts Small Blind: ${bet}`, 'action');
        } else if (p.isBigBlind) {
          bet = Math.min(settings.bigBlind, chips);
          chips -= bet;
          addLog(`${p.name} posts Big Blind: ${bet}`, 'action');
        }

        return {
          ...p,
          chips,
          currentBet: p.currentBet + bet,
          status: chips === 0 && bet > 0 ? 'all-in' as PlayerStatus : p.status,
        };
      });

      // Find initial action player (Under The Gun - usually left of Big Blind)
      const bigBlindIdx = updated.findIndex(p => p.isBigBlind);
      if (bigBlindIdx !== -1) {
        const nextTurnIdx = (bigBlindIdx + 1) % updated.length;
        setActiveTurnIndex(nextTurnIdx);
      }
      return updated;
    });
  }, [settings, addLog]);

  // --- Core Poker Mechanics ---

  // 1. Fold
  const foldPlayer = useCallback((id: string) => {
    let playerName = '';
    setPlayers(prev => {
      const updated = prev.map(p => {
        if (p.id === id) {
          playerName = p.name;
          return { ...p, status: 'folded' as PlayerStatus };
        }
        return p;
      });

      addLog(`${playerName} folds (pass).`, 'action');
      moveToNextTurn(updated, prev.findIndex(p => p.id === id));
      return updated;
    });
  }, [addLog, moveToNextTurn]);

  // 2. Check / Pass without adding chips
  const checkPlayer = useCallback((id: string) => {
    let playerName = '';
    setPlayers(prev => {
      const target = prev.find(p => p.id === id);
      if (target) {
        playerName = target.name;
      }
      addLog(`${playerName} checks (pass).`, 'action');
      moveToNextTurn(prev, prev.findIndex(p => p.id === id));
      return prev;
    });
  }, [addLog, moveToNextTurn]);

  // 3. Call
  const callPlayer = useCallback((id: string) => {
    let playerName = '';
    let chipsCalled = 0;
    
    setPlayers(prev => {
      const highestBet = Math.max(...prev.map(p => p.currentBet), 0);
      const updated = prev.map(p => {
        if (p.id === id) {
          playerName = p.name;
          const extraRequired = highestBet - p.currentBet;
          const actuallyBet = Math.min(extraRequired, p.chips);
          chipsCalled = actuallyBet;
          
          const nextChips = p.chips - actuallyBet;
          return {
            ...p,
            chips: nextChips,
            currentBet: p.currentBet + actuallyBet,
            status: nextChips === 0 ? 'all-in' as PlayerStatus : p.status,
          };
        }
        return p;
      });

      addLog(`${playerName} calls ${chipsCalled} chips.`, 'action');
      moveToNextTurn(updated, prev.findIndex(p => p.id === id));
      return updated;
    });
  }, [addLog, moveToNextTurn]);

  // 4. Raise (Go Up) / Bet
  const raisePlayer = useCallback((id: string, raiseToAmount: number) => {
    let playerName = '';
    let extraChipsAdded = 0;

    setPlayers(prev => {
      const updated = prev.map(p => {
        if (p.id === id) {
          playerName = p.name;
          const currentTotalBet = raiseToAmount;
          extraChipsAdded = currentTotalBet - p.currentBet;
          
          // Verify player has enough chips
          const actualDeducted = Math.min(extraChipsAdded, p.chips);
          const nextChips = p.chips - actualDeducted;
          
          return {
            ...p,
            chips: nextChips,
            currentBet: p.currentBet + actualDeducted,
            status: nextChips === 0 ? 'all-in' as PlayerStatus : p.status,
          };
        }
        return p;
      });

      addLog(`${playerName} raises (goes up) to ${raiseToAmount} chips.`, 'action');
      moveToNextTurn(updated, prev.findIndex(p => p.id === id));
      return updated;
    });
  }, [addLog, moveToNextTurn]);

  // 5. All In (Commit everything)
  const allInPlayer = useCallback((id: string) => {
    let playerName = '';
    let committedAmount = 0;

    setPlayers(prev => {
      const updated = prev.map(p => {
        if (p.id === id) {
          playerName = p.name;
          committedAmount = p.chips;
          
          return {
            ...p,
            currentBet: p.currentBet + p.chips,
            chips: 0,
            status: 'all-in' as PlayerStatus,
          };
        }
        return p;
      });

      addLog(`${playerName} goes ALL-IN committing their last ${committedAmount} chips! 🚀`, 'action');
      moveToNextTurn(updated, prev.findIndex(p => p.id === id));
      return updated;
    });
  }, [addLog, moveToNextTurn]);

  // --- Hand / State Management Rounds ---

  // 6. Gather Bets into main Pot (At the end of a round of betting pre-flop, flop, etc.)
  const collectBetsToPot = useCallback(() => {
    setPlayers(prev => {
      let accumulatedBets = 0;
      const updated = prev.map(p => {
        accumulatedBets += p.currentBet;
        return {
          ...p,
          currentBet: 0,
        };
      });

      if (accumulatedBets > 0) {
        setPot(current => current + accumulatedBets);
        addLog(`Round complete. Collected ${accumulatedBets} chips into the POT! Total POT is now ${pot + accumulatedBets}.`, 'pot');
      } else {
        addLog('No new bets to collect this round.', 'system');
      }
      return updated;
    });
  }, [pot, addLog]);

  // 7. Distribute (award) pot to the winners (Split pot is supported)
  const awardPot = useCallback((winnersList: { id: string; amount: number }[]) => {
    let text = 'Pot of ';
    
    setPlayers(prev => {
      const updated = prev.map(p => {
        const winningInfo = winnersList.find(w => w.id === p.id);
        if (winningInfo && winningInfo.amount > 0) {
          addLog(`Awarded ${winningInfo.amount} chips to ${p.name}! 🏆`, 'pot');
          return {
            ...p,
            chips: p.chips + winningInfo.amount,
            status: p.status === 'folded' ? 'active' : p.status, // return active for next hand
          };
        }
        return p;
      });

      setPot(currentPot => {
        const distributed = winnersList.reduce((acc, curr) => acc + curr.amount, 0);
        return Math.max(0, currentPot - distributed);
      });

      return updated;
    });
  }, [addLog]);

  // 8. Deal Next Hand / Move Dealer Button
  const startNextHand = useCallback(() => {
    collectBetsToPot(); // Collect any leftover bets to the Pot just in case
    
    setPlayers(prev => {
      // Find all players with active balances or non-zero stakes to determine next dealer
      const activeOrEligible = prev.map((p, idx) => ({ p, idx }))
        .filter(item => item.p.chips > 0 || item.p.status !== 'sitting-out');

      if (activeOrEligible.length === 0) return prev;

      // Find next dealer index
      const currentDealerPos = activeOrEligible.findIndex(item => item.idx === dealerIndex);
      const nextDealerPos = (currentDealerPos + 1) % activeOrEligible.length;
      const nextDealerIdx = activeOrEligible[nextDealerPos].idx;

      setDealerIndex(nextDealerIdx);

      // Reset all players status for next hand
      const resetPlayers = prev.map(p => {
        let status: PlayerStatus = 'active';
        if (p.chips === 0) {
          status = 'sitting-out'; // Bust out / need re-buy
          addLog(`${p.name} is out of chips! Needs a Re-buy to join.`, 'system');
        }
        return {
          ...p,
          currentBet: 0,
          status,
        };
      });

      const nextBlindsAssigned = assignBlinds(resetPlayers, nextDealerIdx);
      addLog('--- Hand Complete. Dealing next hand! ---', 'system');
      
      // Auto-post blinds for the next hand
      setTimeout(() => {
        postBlinds();
      }, 50);

      return nextBlindsAssigned;
    });
  }, [dealerIndex, collectBetsToPot, addLog, postBlinds]);

  return {
    players,
    pot,
    phase,
    settings,
    logs,
    activeTurnIndex,
    setActiveTurnIndex,
    dealerIndex,
    currentMaxBet,
    activePlayers,
    livingPlayers,
    setPlayers,
    setSettings,
    setPot,
    setPhase,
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
    addLog,
  };
}
