/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Player, ActionLog, PlayerStatus } from '../types';

export function createPlayer(name: string, chips: number, id?: string): Player {
  return {
    id: id || Math.random().toString(36).substring(2, 9),
    name: name.trim(),
    chips: chips,
    currentBet: 0,
    totalBuyIn: chips,
    status: 'active',
    isDealer: false,
    isSmallBlind: false,
    isBigBlind: false,
  };
}

export function formatChips(amount: number): string {
  if (amount >= 1e6) return `${(amount / 1e6).toFixed(1)}M`;
  if (amount >= 1e3) return `${(amount / 1e3).toFixed(1)}K`;
  return amount.toString();
}

export function generateLog(message: string, type: ActionLog['type']): ActionLog {
  const now = new Date();
  const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  return {
    id: Math.random().toString(36).substring(2, 9),
    timestamp,
    message,
    type,
  };
}

/**
 * Calculates blind assignments based on the dealer button position.
 * @param players List of active players
 * @param dealerIndex Index of the current dealer
 */
export function assignBlinds(players: Player[], dealerIndex: number): Player[] {
  const updated = players.map(p => ({
    ...p,
    isDealer: false,
    isSmallBlind: false,
    isBigBlind: false,
  }));

  if (updated.length === 0) return updated;

  // Filter out any players who are sitting out (folded or out of chips/inactive)
  const activeIndices = updated
    .map((p, idx) => ({ p, idx }))
    .filter(item => item.p.status !== 'sitting-out')
    .map(item => item.idx);

  if (activeIndices.length === 0) return updated;

  // Resolve dealer position among active players
  let actualDealerIndex = dealerIndex;
  if (!activeIndices.includes(dealerIndex)) {
    // Find nearest active index
    const nextActive = activeIndices.find(idx => idx >= dealerIndex) ?? activeIndices[0];
    actualDealerIndex = nextActive;
  }

  updated[actualDealerIndex].isDealer = true;

  // Assign Blinds
  if (activeIndices.length === 2) {
    // Heads Up rule: Dealer is Small Blind, the other player is Big Blind
    updated[actualDealerIndex].isSmallBlind = true;
    const otherIdx = activeIndices.find(idx => idx !== actualDealerIndex)!;
    updated[otherIdx].isBigBlind = true;
  } else if (activeIndices.length > 2) {
    const dealerPos = activeIndices.indexOf(actualDealerIndex);
    
    // SB is next active player after dealer
    const sbPos = (dealerPos + 1) % activeIndices.length;
    const sbIdx = activeIndices[sbPos];
    updated[sbIdx].isSmallBlind = true;

    // BB is next active player after SB
    const bbPos = (dealerPos + 2) % activeIndices.length;
    const bbIdx = activeIndices[bbPos];
    updated[bbIdx].isBigBlind = true;
  }

  return updated;
}
