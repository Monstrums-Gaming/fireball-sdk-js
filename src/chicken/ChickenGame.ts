import type { FireballClient } from "../fireball/FireballClient";
import type { ChickenMode, StartGameResult, MoveResult, CashOutResult, ChickenGameState } from "./types";
import type { ServerStartGameResponse, ServerMoveResponse, ServerCashOutResponse, ServerChickenGameState } from "./serverTypes";

/**
 * Stateful wrapper around FireballClient for the Chicken game.
 *
 * Tracks step and round state internally so callers don't have to manage them.
 * Requires FireballClient to already be connected and authorized.
 *
 * @example
 * const client = new FireballClient(config);
 * await client.connect();
 * await client.authorize();
 *
 * const game = new ChickenGame(client);
 * const start = await game.startRound(5, "easy");
 * const move  = await game.move();
 * if (!move.popped) await game.cashOut();
 */
export class ChickenGame {
  private readonly client: FireballClient;
  private _step = 0;
  private _inRound = false;

  constructor(client: FireballClient) {
    this.client = client;
  }

  // ── State ─────────────────────────────────────────────────────────────────

  get inRound(): boolean {
    return this._inRound;
  }

  get currentStep(): number {
    return this._step;
  }

  // ── Actions ───────────────────────────────────────────────────────────────

  /**
   * Starts a new round.
   *
   * @param betAmount - Whole unit bet (e.g. 5 for $5). The currency multiplier
   *   from authorize() is applied automatically.
   * @param mode - Game difficulty.
   * @param cheat - Optional cheat flag for dev/testing environments.
   */
  async startRound(betAmount: number, mode: ChickenMode, cheat?: boolean): Promise<StartGameResult> {
    const raw = await this.client.send<ServerStartGameResponse>("chicken-start", {
      BetAmount: betAmount * this.client.session.multiplier,
      Mode: mode,
      ...(cheat != null ? { Cheat: cheat } : {}),
    });

    this._step = raw.State?.Step ?? 0;
    this._inRound = raw.State?.RoundActive ?? true;

    return { state: toGameState(raw.State) };
  }

  /**
   * Makes the next move. The current step is tracked internally —
   * no need to pass it manually.
   */
  async move(): Promise<MoveResult> {
    const raw = await this.client.send<ServerMoveResponse>("chicken-move", {
      ExpectedStep: this._step,
    });

    this._step = raw.StepCompleted;

    if (raw.Popped || !raw.State?.RoundActive) {
      this._inRound = false;
    }

    return {
      popped: raw.Popped,
      stepCompleted: raw.StepCompleted,
      currentMultiplier: raw.CurrentMultiplier,
      popChance: raw.PopChance,
      roll: raw.Roll,
      state: toGameState(raw.State),
    };
  }

  /** Cashes out the active round at the current multiplier. */
  async cashOut(): Promise<CashOutResult> {
    const raw = await this.client.send<ServerCashOutResponse>("chicken-cashout", {});

    this._inRound = false;
    this._step = 0;

    return {
      winAmount: raw.WinAmount,
      cashoutMultiplier: raw.CashoutMultiplier,
      state: toGameState(raw.State),
    };
  }
}

// ─── Mapper ───────────────────────────────────────────────────────────────────

function toGameState(raw: ServerChickenGameState | null | undefined): ChickenGameState {
  if (!raw) {
    return {
      roundActive: false,
      isGameOver: false,
      mode: "",
      step: 0,
      betAmount: 0,
      operatorBetId: "",
      currentMultiplier: 1,
      multipliers: [],
    };
  }
  return {
    roundActive: raw.RoundActive,
    isGameOver: raw.IsGameOver,
    mode: raw.Mode,
    step: raw.Step,
    betAmount: raw.BetAmount,
    operatorBetId: raw.OperatorBetId ?? "",
    currentMultiplier: raw.CurrentMultiplier,
    multipliers: raw.Multipliers ?? [],
  };
}
