import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  COSMETIC_CATEGORIES,
  STARTER_CHARACTER_ID,
  STARTER_ITEM_IDS,
  STARTER_MONEY_BALANCE,
  createDefaultAvatar,
  equipOwnedItem,
  getCharacterCatalog,
  getShopCatalog,
  prepareRetryForCommit,
  purchaseShopItem,
  selectOwnedCharacter,
  unequipSlot,
  unlockChampionshipCosmetics,
  type PlayerEconomy,
} from "./shop.js";

function baseEconomy(over: Partial<PlayerEconomy> = {}): PlayerEconomy {
  return {
    totalPoints: 200,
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

describe("shop catalog", () => {
  it("covers all cosmetic categories with ≥3 shop items each plus retry", () => {
    const catalog = getShopCatalog();
    for (const category of COSMETIC_CATEGORIES) {
      const shopItems = catalog.filter(
        (i) =>
          i.kind === "cosmetic" &&
          i.category === category &&
          i.section === "standard" &&
          (i.pricePoints !== undefined || i.priceMoney !== undefined),
      );
      assert.ok(shopItems.length >= 3, `category ${category} needs ≥3 purchasable, got ${shopItems.length}`);
    }
    assert.ok(catalog.some((i) => i.kind === "level_retry"));
    assert.ok(catalog.some((i) => i.section === "championship"));
    assert.ok(catalog.every((i) => i.rarity && i.visualKey && i.description));
  });

  it("exposes 8 characters with starter and exclusive unlocks", () => {
    const chars = getCharacterCatalog();
    assert.ok(chars.length >= 8);
    assert.ok(chars.some((c) => c.id === STARTER_CHARACTER_ID && c.unlockSource === "starter"));
    assert.ok(chars.some((c) => c.unlockSource === "championship"));
    assert.ok(chars.some((c) => c.unlockSource === "loot_online"));
    assert.ok(chars.some((c) => c.unlockSource === "loot_party"));
  });
});

describe("purchaseShopItem", () => {
  it("buys cosmetics with points and money", () => {
    const withPoints = purchaseShopItem(baseEconomy(), "hat-fez", "points");
    assert.equal(withPoints.ok, true);
    if (!withPoints.ok) return;
    assert.equal(withPoints.economy.totalPoints, 175);
    assert.ok(withPoints.economy.ownedItemIds.includes("hat-fez"));

    const withMoney = purchaseShopItem(baseEconomy(), "glasses-round", "money");
    assert.equal(withMoney.ok, true);
    if (!withMoney.ok) return;
    assert.equal(withMoney.economy.moneyBalance, STARTER_MONEY_BALANCE - 4);
    assert.ok(withMoney.economy.ownedItemIds.includes("glasses-round"));
  });

  it("buys and selects shop characters", () => {
    const bought = purchaseShopItem(baseEconomy(), "char-navigator", "points");
    assert.equal(bought.ok, true);
    if (!bought.ok) return;
    assert.ok(bought.economy.ownedCharacterIds.includes("char-navigator"));
    const selected = selectOwnedCharacter(bought.economy, "char-navigator");
    assert.equal(selected.ok, true);
    if (!selected.ok) return;
    assert.equal(selected.economy.avatar.characterId, "char-navigator");
  });

  it("rejects loot-only and championship purchases", () => {
    const loot = purchaseShopItem(baseEconomy(), "loot-egypt-scarab", "points");
    assert.equal(loot.ok, false);
    const champ = purchaseShopItem(baseEconomy(), "champ-hat-laurel", "points");
    assert.equal(champ.ok, false);
    const shadow = purchaseShopItem(baseEconomy(), "char-shadow-courier", "points");
    assert.equal(shadow.ok, false);
  });

  it("buys level retry credits", () => {
    const result = purchaseShopItem(baseEconomy(), "level-retry", "points");
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.economy.retryCredits, 1);
    assert.equal(result.economy.totalPoints, 185);
  });

  it("rejects duplicate unique cosmetics and insufficient funds", () => {
    const poor = purchaseShopItem(baseEconomy({ totalPoints: 1 }), "hat-fez", "points");
    assert.equal(poor.ok, false);
    const owned = purchaseShopItem(baseEconomy(), "starter-shirt", "points");
    assert.equal(owned.ok, false);
  });
});

describe("equip unequip and retry", () => {
  it("equips and unequips owned cosmetics", () => {
    const owned = purchaseShopItem(baseEconomy(), "hat-fez", "points");
    assert.equal(owned.ok, true);
    if (!owned.ok) return;
    const equipped = equipOwnedItem(owned.economy, "hat-fez");
    assert.equal(equipped.ok, true);
    if (!equipped.ok) return;
    assert.equal(equipped.economy.avatar.equipped.hat, "hat-fez");
    const stripped = unequipSlot(equipped.economy, "hat");
    assert.equal(stripped.ok, true);
    if (!stripped.ok) return;
    assert.equal(stripped.economy.avatar.equipped.hat, undefined);
  });

  it("consumes retry credit on second attempt and bumps counter", () => {
    const first = prepareRetryForCommit(baseEconomy({ retryCredits: 2 }), 0);
    assert.equal(first.ok, true);
    if (!first.ok) return;
    assert.equal(first.economy.retryCredits, 2);

    const second = prepareRetryForCommit(first.economy, 1);
    assert.equal(second.ok, true);
    if (!second.ok) return;
    assert.equal(second.economy.retryCredits, 1);
    assert.equal(second.economy.secondAttemptCount, 1);

    const blocked = prepareRetryForCommit(baseEconomy({ retryCredits: 0 }), 1);
    assert.equal(blocked.ok, false);
  });

  it("unlocks championship cosmetics and guard character via participation", () => {
    const unlocked = unlockChampionshipCosmetics(baseEconomy());
    assert.equal(unlocked.championshipParticipated, true);
    assert.ok(unlocked.ownedItemIds.includes("champ-hat-laurel"));
    assert.ok(unlocked.ownedCharacterIds.includes("char-champ-guard"));
    const equip = equipOwnedItem(unlocked, "champ-hat-laurel");
    assert.equal(equip.ok, true);
  });
});
