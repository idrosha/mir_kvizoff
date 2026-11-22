import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applyOnlineMatchRewards,
  applyPartySeatRewards,
  applySingleRunRewards,
  previewSingleLevelRewards,
} from "./rewards.js";
import {
  STARTER_CHARACTER_ID,
  STARTER_ITEM_IDS,
  STARTER_MONEY_BALANCE,
  createDefaultAvatar,
  type PlayerEconomy,
} from "./shop.js";

function baseEconomy(over: Partial<PlayerEconomy> = {}): PlayerEconomy {
  return {
    totalPoints: 0,
    moneyBalance: STARTER_MONEY_BALANCE,
    ownedItemIds: [...STARTER_ITEM_IDS],
    ownedCharacterIds: [STARTER_CHARACTER_ID],
    retryCredits: 0,
    championshipParticipated: false,
    avatar: createDefaultAvatar(),
    secondAttemptCount: 0,
    grantedLootKeys: [],
    ...over,
  };
}

describe("single-run rewards", () => {
  it("grants first-clear money + thematic item once", () => {
    const result = {
      levelIndex: 1,
      totalQuestions: 30,
      correctCount: 20,
      score: 20,
      answers: [],
    };
    const first = applySingleRunRewards(baseEconomy(), result, { wasAlreadyCompleted: false });
    assert.ok(first.grants.some((g) => g.kind === "money" && g.reason === "first_clear"));
    assert.ok(first.grants.some((g) => g.itemId === "loot-egypt-scarab"));
    assert.ok(first.economy.ownedItemIds.includes("loot-egypt-scarab"));
    assert.equal(first.economy.moneyBalance, STARTER_MONEY_BALANCE + 8);

    const again = applySingleRunRewards(first.economy, result, { wasAlreadyCompleted: true });
    assert.ok(!again.grants.some((g) => g.reason === "first_clear"));
    assert.equal(again.economy.moneyBalance, first.economy.moneyBalance);
  });

  it("grants perfect bonuses and legendary explorer on 100%", () => {
    const result = {
      levelIndex: 2,
      totalQuestions: 10,
      correctCount: 10,
      score: 10,
      answers: [],
    };
    const out = applySingleRunRewards(baseEconomy(), result, { wasAlreadyCompleted: false });
    assert.ok(out.grants.some((g) => g.itemId === "loot-perfect-medal"));
    assert.ok(out.grants.some((g) => g.characterId === "char-legendary-explorer"));
    assert.ok(out.economy.ownedCharacterIds.includes("char-legendary-explorer"));
  });

  it("previews map rewards for egypt", () => {
    const preview = previewSingleLevelRewards(1);
    assert.equal(preview.thematicItemId, "loot-egypt-scarab");
    assert.ok(preview.thematicTitle);
  });
});

describe("online and party rewards", () => {
  it("pays win / draw / loss money idempotently per match", () => {
    const win = applyOnlineMatchRewards(baseEconomy(), "win", "m1");
    assert.ok(win.grants.some((g) => g.reason === "online_win" && g.kind === "money"));
    const again = applyOnlineMatchRewards(win.economy, "win", "m1");
    assert.equal(again.grants.length, 0);
    assert.equal(again.economy.moneyBalance, win.economy.moneyBalance);

    const draw = applyOnlineMatchRewards(baseEconomy(), "draw", "m2");
    assert.ok(draw.grants.some((g) => g.amount === 2));
  });

  it("rewards party participation, top3 and host", () => {
    const out = applyPartySeatRewards(baseEconomy(), "room-1", {
      playerId: "p1",
      score: 9,
      isHost: true,
    }, 1);
    assert.ok(out.grants.some((g) => g.reason === "party_participation"));
    assert.ok(out.grants.some((g) => g.reason === "party_top3"));
    assert.ok(out.grants.some((g) => g.itemId === "loot-party-host-badge"));
    assert.ok(out.economy.ownedCharacterIds.includes("char-cartographer"));
  });
});
