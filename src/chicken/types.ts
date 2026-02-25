export type ChickenMode = "easy" | "medium" | "hard" | "daredevil";

export interface ChickenGameState {
  roundActive: boolean;
  isGameOver: boolean;
  mode: string;
  step: number;
  betAmount: number;
  operatorBetId: string;
  currentMultiplier: number;
  multipliers: number[];
}

export interface StartGameResult {
  state: ChickenGameState;
}

export interface MoveResult {
  popped: boolean;
  stepCompleted: number;
  currentMultiplier: number;
  /** Pop probability used for this move (0–1) */
  popChance: number;
  roll: number;
  state: ChickenGameState;
}

export interface CashOutResult {
  /** Amount won in smallest currency unit (cents) */
  winAmount: number;
  cashoutMultiplier: number;
  state: ChickenGameState;
}
