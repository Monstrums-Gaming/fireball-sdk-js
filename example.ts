/**
 * Fireball Client — Usage Example
 *
 * Demonstrates the full game flow using FireballClient + ChickenGame:
 *   connect → authorize → start round → make moves → cash out / handle pop
 *
 * Copy .env.example to .env, fill in your credentials, then run:
 *   npm run example
 */

import "dotenv/config";
import { FireballClient, ChickenGame } from "./index";
import type { FireballError, ChickenMode, Environment, GameMode } from "./index";

// ─── Config from .env ─────────────────────────────────────────────────────────

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
}

const client = new FireballClient({
  operatorId:       requireEnv("FIREBALL_OPERATOR_ID"),
  gameId:           requireEnv("FIREBALL_GAME_ID"),
  operatorPlayerId: requireEnv("FIREBALL_OPERATOR_PLAYER_ID"),
  token:            requireEnv("FIREBALL_TOKEN"),
  environment:      (process.env.FIREBALL_ENVIRONMENT ?? "development") as Environment,
  gameMode:         (process.env.FIREBALL_GAME_MODE ?? "fun") as GameMode,
  currency:         process.env.FIREBALL_CURRENCY ?? "USD",
  debug:            process.env.FIREBALL_DEBUG === "true",
});

const game = new ChickenGame(client);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatMoney(cents: number, currency: string): string {
  return (cents / 100).toLocaleString("en-US", { style: "currency", currency });
}

// ─── Game Loop ────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  // ── 1. Connect ─────────────────────────────────────────────────────────────
  console.log("Connecting...");
  await client.connect();
  console.log("Connected.");

  // ── 2. Authorize ───────────────────────────────────────────────────────────
  console.log("Authorizing...");
  const auth = await client.authorize();
  console.log(
    `Authorized — Player: ${auth.playerId} | ` +
    `Balance: ${formatMoney(auth.balance, auth.currency)} | ` +
    `Multiplier: ${auth.multiplier}x`
  );

  // ── 3. Check balance ───────────────────────────────────────────────────────
  const { balance, currency } = await client.getBalance();
  console.log(`Balance: ${formatMoney(balance, currency)}`);

  // ── 4. Start a round ───────────────────────────────────────────────────────
  const BET_AMOUNT = 5;
  const MODE: ChickenMode = "easy";

  console.log(`\nStarting round — bet: $${BET_AMOUNT}, mode: ${MODE}`);
  const start = await game.startRound(BET_AMOUNT, MODE);
  console.log(`Round started. Initial step: ${start.state.step}`);

  // ── 5. Make moves until popped or max moves reached ────────────────────────
  const MAX_MOVES = 5;

  for (let i = 0; i < MAX_MOVES; i++) {
    console.log(`\nMove ${i + 1} (step ${game.currentStep})...`);
    const move = await game.move();

    if (move.popped) {
      console.log(
        `Popped! Lost at step ${move.stepCompleted}. ` +
        `Final multiplier: ${move.currentMultiplier.toFixed(2)}x`
      );
      break;
    }

    const popPct = (move.popChance * 100).toFixed(1);
    console.log(
      `Safe! Step ${move.stepCompleted} | ` +
      `Multiplier: ${move.currentMultiplier.toFixed(2)}x | ` +
      `Pop chance: ${popPct}%`
    );

    // Cash out on the last allowed move rather than risk another
    if (i === MAX_MOVES - 1 && game.inRound) {
      console.log("\nReached move limit — cashing out...");
      const cashout = await game.cashOut();
      console.log(
        `Cashed out! Won: ${formatMoney(cashout.winAmount, currency)} | ` +
        `Multiplier: ${cashout.cashoutMultiplier.toFixed(2)}x`
      );
    }
  }

  // ── 6. Final balance ───────────────────────────────────────────────────────
  const final = await client.getBalance();
  console.log(`\nFinal balance: ${formatMoney(final.balance, final.currency)}`);

  await client.disconnect();
  console.log("Disconnected.");
}

// ─── Error handling ───────────────────────────────────────────────────────────

main().catch((err: unknown) => {
  if (err && typeof err === "object" && "reason" in err) {
    const e = err as FireballError;
    console.error(`[${e.name}] ${e.reason} (code: ${e.code})`);
  } else {
    console.error("Unexpected error:", err);
  }
  process.exit(1);
});
