import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInMemoryProgressStore } from "./store.js";

describe("ProgressStore shop + account", () => {
  it("buys cosmetics / retries and reflects them on account snapshot", () => {
    const store = createInMemoryProgressStore(() => 1);
    const playerId = "demo:shopper";
    store.getOrCreate(playerId, "Shopper");
    store.buyItem(playerId, "hat-fez", "money");
    store.equipItem(playerId, "hat-fez");
    store.buyItem(playerId, "level-retry", "money");

    const snap = store.snapshot(playerId);
    assert.ok(snap.ownedItemIds.includes("hat-fez"));
    assert.equal(snap.avatar.equipped.hat, "hat-fez");
    assert.equal(snap.retryCredits, 1);
    assert.equal(snap.championshipParticipated, false);
    assert.equal(snap.settings.language, "ru");
  });

  it("consumes retry credit on second level commit and bumps secondAttemptCount", () => {
    const store = createInMemoryProgressStore(() => 1);
    const playerId = "demo:retry";
    store.getOrCreate(playerId);
    store.buyItem(playerId, "level-retry", "money");

    const result = {
      levelIndex: 1,
      totalQuestions: 30,
      correctCount: 10,
      score: 10,
      answers: [],
    };
    store.commitRun(playerId, result);
    assert.equal(store.snapshot(playerId).retryCredits, 1);

    store.commitRun(playerId, { ...result, score: 12, correctCount: 12 });
    const after = store.snapshot(playerId);
    assert.equal(after.retryCredits, 0);
    assert.equal(after.secondAttemptCount, 1);
    assert.equal(after.stats.totalAttempts, 2);
  });

  it("grants first-clear loot once and keeps character starter", () => {
    const store = createInMemoryProgressStore(() => 1);
    const playerId = "demo:loot";
    store.getOrCreate(playerId);
    const snap0 = store.snapshot(playerId);
    assert.ok(snap0.ownedCharacterIds.includes("char-traveler"));
    assert.equal(snap0.avatar.characterId, "char-traveler");

    const first = store.commitRun(playerId, {
      levelIndex: 1,
      totalQuestions: 30,
      correctCount: 30,
      score: 30,
      answers: [],
    });
    assert.ok(first.rewards.some((g) => g.itemId === "loot-egypt-scarab"));
    assert.ok(first.account.ownedItemIds.includes("loot-egypt-scarab"));
    assert.ok(first.account.ownedCharacterIds.includes("char-legendary-explorer"));

    store.buyItem(playerId, "level-retry", "money");
    const second = store.commitRun(playerId, {
      levelIndex: 1,
      totalQuestions: 30,
      correctCount: 10,
      score: 10,
      answers: [],
    });
    assert.ok(!second.rewards.some((g) => g.reason === "first_clear"));
  });

  it("buys and selects shop characters", () => {
    const store = createInMemoryProgressStore(() => 1);
    const playerId = "demo:char";
    store.getOrCreate(playerId);
    store.buyItem(playerId, "char-navigator", "money");
    store.selectCharacter(playerId, "char-navigator");
    assert.equal(store.snapshot(playerId).avatar.characterId, "char-navigator");
    store.unequip(playerId, "shirt");
    assert.equal(store.snapshot(playerId).avatar.equipped.shirt, undefined);
  });

  it("rejects second commit without retry credit", () => {
    const store = createInMemoryProgressStore(() => 1);
    const playerId = "demo:blocked";
    store.getOrCreate(playerId);
    const result = {
      levelIndex: 1,
      totalQuestions: 30,
      correctCount: 5,
      score: 5,
      answers: [],
    };
    store.commitRun(playerId, result);
    assert.throws(() => store.commitRun(playerId, result), /retry/i);
  });

  it("confirms stub receipts idempotently and updates profile", () => {
    const store = createInMemoryProgressStore(() => 1);
    const playerId = "demo:pay";
    store.getOrCreate(playerId);
    store.confirmStubReceipt(playerId, {
      provider: "stub-web",
      receiptId: "stub:r1",
      productId: "glasses-round",
    });
    store.confirmStubReceipt(playerId, {
      provider: "stub-web",
      receiptId: "stub:r1",
      productId: "glasses-round",
    });
    assert.ok(store.snapshot(playerId).ownedItemIds.includes("glasses-round"));

    store.updateProfile(playerId, "Новое имя");
    assert.equal(store.snapshot(playerId).displayName, "Новое имя");
  });

  it("keeps championship shop locked until participation mark", () => {
    const store = createInMemoryProgressStore(() => 1);
    const playerId = "demo:champ";
    store.getOrCreate(playerId);
    assert.throws(() => store.buyItem(playerId, "champ-hat-laurel", "points"), /Championship/);
    store.markChampionshipParticipated(playerId);
    store.equipItem(playerId, "champ-hat-laurel");
    assert.equal(store.snapshot(playerId).avatar.equipped.hat, "champ-hat-laurel");
  });
});
