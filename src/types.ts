/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PlayerStatus = 'active' | 'folded' | 'all-in' | 'sitting-out';

export interface Player {
  id: string;
  name: string;
  chips: number;       // Current balance in pockets/stack (not including current round's bet)
  currentBet: number;  // Current round's bet amount
  totalBuyIn: number;  // Total chips purchased ever in this match
  status: PlayerStatus;
  isDealer: boolean;
  isSmallBlind: boolean;
  isBigBlind: boolean;
}

export type GamePhase = 'setup' | 'betting' | 'showdown';

export interface ActionLog {
  id: string;
  timestamp: string;
  message: string;
  type: 'action' | 'system' | 'pot' | 'buyin';
}

export interface MatchSettings {
  smallBlind: number;
  bigBlind: number;
  startingChips: number;
}
