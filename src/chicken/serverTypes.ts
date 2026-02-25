import type { ServerBaseMessage } from "../fireball/serverTypes";

/**
 * Chicken game server response shapes.
 * Internal — not exported from the public surface.
 */

export interface ServerChickenGameState {
  RoundActive: boolean;
  IsGameOver: boolean;
  Mode: string;
  Step: number;
  BetAmount: number;
  OperatorBetId: string;
  CurrentMultiplier: number;
  Multipliers: number[];
  Pending: { Mode: string; BetAmount: number } | null;
}

export interface ServerStartGameResponse extends ServerBaseMessage {
  State: ServerChickenGameState;
}

export interface ServerMoveResponse extends ServerBaseMessage {
  Popped: boolean;
  StepCompleted: number;
  CurrentMultiplier: number;
  PopChance: number;
  Roll: number;
  State: ServerChickenGameState;
}

export interface ServerCashOutResponse extends ServerBaseMessage {
  WinAmount: number;
  CashoutMultiplier: number;
  State: ServerChickenGameState;
}
