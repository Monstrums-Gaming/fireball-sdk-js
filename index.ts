// ── Fireball SDK ──────────────────────────────────────────────────────────────
export type {
  FireballClientConfig,
  GameMode,
  Environment,
  FireballError,
  AuthResult,
  BalanceResult,
} from "./src/fireball/types";

export { FireballClient } from "./src/fireball/FireballClient";

// ── Chicken Game ──────────────────────────────────────────────────────────────
export type {
  ChickenMode,
  ChickenGameState,
  StartGameResult,
  MoveResult,
  CashOutResult,
} from "./src/chicken/types";

export { ChickenGame } from "./src/chicken/ChickenGame";

// ── Slots Game ────────────────────────────────────────────────────────────────
export type { SpinResult } from "./src/slots/types";

export { SlotsGame } from "./src/slots/SlotsGame";
