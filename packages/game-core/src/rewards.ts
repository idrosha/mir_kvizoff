import {
  findCharacter,
  findShopItem,
  grantCharacterIfMissing,
  grantItemIfMissing,
  grantUniqueLoot,
  type PlayerEconomy,
} from "./shop.js";
import type { LevelRunResult, RewardGrant } from "./types.js";

/** Thematic first-clear cosmetic per single-player country (levels 1–10). */
export const SINGLE_LEVEL_LOOT: Record<number, string> = {
  1: "loot-egypt-scarab",
  2: "loot-italy-mask",
  3: "loot-japan-fan",
  4: "loot-france-beret",
  5: "loot-russia-ushanka",
  6: "loot-brazil-feather",
  7: "loot-india-bindi",
  8: "loot-china-lantern",
  9: "loot-greece-olive",
  10: "loot-mexico-sombrero",
};

export const FIRST_CLEAR_MONEY = 8;
export const PERFECT_ACCURACY = 0.9;
export const PERFECT_MONEY_BONUS = 5;
export const ONLINE_WIN_MONEY = 6;
export const ONLINE_DRAW_MONEY = 2;
export const ONLINE_LOSS_MONEY = 1;
export const PARTY_PARTICIPATION_MONEY = 2;
export const PARTY_PARTICIPATION_POINTS = 3;
export const PARTY_TOP3_MONEY = 5;
export const CHAMP_CONSOLATION_ITEM = "champ-consolation-pin";
export const CHAMP_WINNER_ITEM = "champ-winner-crown";

export type RewardPreview = {
  levelIndex: number;
  firstClearMoney: number;
  thematicItemId: string | null;
  thematicTitle: string | null;
  perfectBonusMoney: number;
  notes: string[];
};

export type ApplyRewardsResult = {
  economy: PlayerEconomy;
  grants: RewardGrant[];
};

function titleForItem(itemId: string): string {
  return findShopItem(itemId)?.title ?? itemId;
}

function rarityForItem(itemId: string) {
  return findShopItem(itemId)?.rarity;
}

function visualForItem(itemId: string) {
  return findShopItem(itemId)?.visualKey ?? itemId;
}

/** Map node reward preview (client display; server still authoritative on grant). */
export function previewSingleLevelRewards(levelIndex: number): RewardPreview {
  const thematicItemId = SINGLE_LEVEL_LOOT[levelIndex] ?? null;
  const thematicTitle = thematicItemId ? titleForItem(thematicItemId) : null;
  return {
    levelIndex,
    firstClearMoney: FIRST_CLEAR_MONEY,
    thematicItemId,
    thematicTitle,
    perfectBonusMoney: PERFECT_MONEY_BONUS,
    notes: [
      "Очки за верные ответы",
      `Первый клир: +${FIRST_CLEAR_MONEY} ден.` +
        (thematicTitle ? ` и «${thematicTitle}»` : ""),
      `Точность ≥90%: +${PERFECT_MONEY_BONUS} ден. и редкий трофей`,
      "Повторный проход: только очки",
    ],
  };
}

/**
 * Single-player commit rewards.
 * Points for the run are applied by the caller (progress store) before or after;
 * this function adds money / cosmetics / characters and returns display grants
 * including a points grant mirror for the UI.
 */
export function applySingleRunRewards(
  economy: PlayerEconomy,
  result: LevelRunResult,
  options: { wasAlreadyCompleted: boolean },
): ApplyRewardsResult {
  let current = { ...economy };
  const grants: RewardGrant[] = [];

  grants.push({
    kind: "points",
    title: "Очки экспедиции",
    reason: "run_score",
    amount: result.score,
  });

  const accuracy =
    result.totalQuestions > 0 ? result.correctCount / result.totalQuestions : 0;
  const isRetry = options.wasAlreadyCompleted;
  const firstClear = !options.wasAlreadyCompleted;

  if (firstClear) {
    const moneyKey = `single:first-clear-money:${result.levelIndex}`;
    const moneyGrant = grantUniqueLoot(current, moneyKey, (draft) => {
      draft.moneyBalance += FIRST_CLEAR_MONEY;
    });
    current = moneyGrant.economy;
    if (moneyGrant.granted) {
      grants.push({
        kind: "money",
        title: "Бонус первого прохождения",
        reason: "first_clear",
        amount: FIRST_CLEAR_MONEY,
      });
    }

    const thematicId = SINGLE_LEVEL_LOOT[result.levelIndex];
    if (thematicId) {
      const lootKey = `single:first-clear-item:${result.levelIndex}`;
      const itemGrant = grantUniqueLoot(current, lootKey, (draft) => {
        Object.assign(draft, grantItemIfMissing(draft, thematicId));
      });
      current = itemGrant.economy;
      if (itemGrant.granted) {
        grants.push({
          kind: "item",
          title: titleForItem(thematicId),
          reason: "first_clear",
          itemId: thematicId,
          rarity: rarityForItem(thematicId),
          visualKey: visualForItem(thematicId),
        });
      }
    }
  }

  if (!isRetry && accuracy >= PERFECT_ACCURACY) {
    const perfectMoneyKey = `single:perfect-money:${result.levelIndex}`;
    const moneyGrant = grantUniqueLoot(current, perfectMoneyKey, (draft) => {
      draft.moneyBalance += PERFECT_MONEY_BONUS;
    });
    current = moneyGrant.economy;
    if (moneyGrant.granted) {
      grants.push({
        kind: "money",
        title: "Бонус точности",
        reason: "perfect",
        amount: PERFECT_MONEY_BONUS,
      });
    }

    const medalKey = `single:perfect-medal:${result.levelIndex}`;
    const medalGrant = grantUniqueLoot(current, medalKey, (draft) => {
      Object.assign(draft, grantItemIfMissing(draft, "loot-perfect-medal"));
    });
    current = medalGrant.economy;
    if (medalGrant.granted) {
      grants.push({
        kind: "item",
        title: titleForItem("loot-perfect-medal"),
        reason: "perfect",
        itemId: "loot-perfect-medal",
        rarity: rarityForItem("loot-perfect-medal"),
        visualKey: visualForItem("loot-perfect-medal"),
      });
    }

    if (accuracy >= 1) {
      const explorerKey = "single:legendary-explorer";
      const charGrant = grantUniqueLoot(current, explorerKey, (draft) => {
        Object.assign(draft, grantCharacterIfMissing(draft, "char-legendary-explorer"));
      });
      current = charGrant.economy;
      if (charGrant.granted) {
        const character = findCharacter("char-legendary-explorer");
        grants.push({
          kind: "character",
          title: character?.title ?? "Легендарный исследователь",
          reason: "perfect",
          characterId: "char-legendary-explorer",
          rarity: character?.rarity,
          visualKey: character?.previewTone,
        });
      }
    }
  }

  return { economy: current, grants };
}

export type OnlineOutcome = "win" | "draw" | "loss";

export function onlineOutcomeFromScores(you: number, opponent: number): OnlineOutcome {
  if (you > opponent) return "win";
  if (you < opponent) return "loss";
  return "draw";
}

/** Online 1v1 finish rewards (rating applied separately by match store). */
export function applyOnlineMatchRewards(
  economy: PlayerEconomy,
  outcome: OnlineOutcome,
  matchId: string,
): ApplyRewardsResult {
  let current = { ...economy };
  const grants: RewardGrant[] = [];
  const baseKey = `online:${matchId}`;

  if (outcome === "win") {
    const moneyKey = `${baseKey}:win-money`;
    const moneyGrant = grantUniqueLoot(current, moneyKey, (draft) => {
      draft.moneyBalance += ONLINE_WIN_MONEY;
    });
    current = moneyGrant.economy;
    if (moneyGrant.granted) {
      grants.push({
        kind: "money",
        title: "Награда за победу",
        reason: "online_win",
        amount: ONLINE_WIN_MONEY,
      });
    }

    // Deterministic "chance": grant cosmetic once per match win key (always for stub fairness).
    const cosmeticKey = `${baseKey}:win-cosmetic`;
    const cosGrant = grantUniqueLoot(current, cosmeticKey, (draft) => {
      Object.assign(draft, grantItemIfMissing(draft, "loot-online-visor"));
    });
    current = cosGrant.economy;
    if (cosGrant.granted && current.ownedItemIds.includes("loot-online-visor")) {
      // Only announce if newly owned this grant path
      const hadBefore = economy.ownedItemIds.includes("loot-online-visor");
      if (!hadBefore) {
        grants.push({
          kind: "item",
          title: titleForItem("loot-online-visor"),
          reason: "online_win",
          itemId: "loot-online-visor",
          rarity: rarityForItem("loot-online-visor"),
          visualKey: visualForItem("loot-online-visor"),
        });
      }
    }

    const courierKey = "online:shadow-courier";
    const charGrant = grantUniqueLoot(current, courierKey, (draft) => {
      Object.assign(draft, grantCharacterIfMissing(draft, "char-shadow-courier"));
    });
    current = charGrant.economy;
    if (charGrant.granted) {
      const character = findCharacter("char-shadow-courier");
      grants.push({
        kind: "character",
        title: character?.title ?? "Теневой курьер",
        reason: "online_win",
        characterId: "char-shadow-courier",
        rarity: character?.rarity,
        visualKey: character?.previewTone,
      });
    }
  } else if (outcome === "draw") {
    const moneyKey = `${baseKey}:draw-money`;
    const moneyGrant = grantUniqueLoot(current, moneyKey, (draft) => {
      draft.moneyBalance += ONLINE_DRAW_MONEY;
    });
    current = moneyGrant.economy;
    if (moneyGrant.granted) {
      grants.push({
        kind: "money",
        title: "Награда за ничью",
        reason: "online_draw",
        amount: ONLINE_DRAW_MONEY,
      });
    }
  } else {
    const moneyKey = `${baseKey}:loss-money`;
    const moneyGrant = grantUniqueLoot(current, moneyKey, (draft) => {
      draft.moneyBalance += ONLINE_LOSS_MONEY;
    });
    current = moneyGrant.economy;
    if (moneyGrant.granted) {
      grants.push({
        kind: "money",
        title: "Утешительные монеты",
        reason: "online_loss",
        amount: ONLINE_LOSS_MONEY,
      });
    }
  }

  return { economy: current, grants };
}

export type PartyRewardSeat = {
  playerId: string;
  score: number;
  isHost: boolean;
};

/**
 * Pure table for one party seat after room finish.
 * Caller applies per player with unique roomId keys.
 */
export function applyPartySeatRewards(
  economy: PlayerEconomy,
  roomId: string,
  seat: PartyRewardSeat,
  rank: number,
): ApplyRewardsResult {
  let current = { ...economy };
  const grants: RewardGrant[] = [];
  const baseKey = `party:${roomId}:${seat.playerId}`;

  const partMoney = grantUniqueLoot(current, `${baseKey}:part-money`, (draft) => {
    draft.moneyBalance += PARTY_PARTICIPATION_MONEY;
    draft.totalPoints += PARTY_PARTICIPATION_POINTS;
  });
  current = partMoney.economy;
  if (partMoney.granted) {
    grants.push({
      kind: "money",
      title: "Участие в комнате",
      reason: "party_participation",
      amount: PARTY_PARTICIPATION_MONEY,
    });
    grants.push({
      kind: "points",
      title: "Очки участия",
      reason: "party_participation",
      amount: PARTY_PARTICIPATION_POINTS,
    });
  }

  if (rank <= 3) {
    const topMoney = grantUniqueLoot(current, `${baseKey}:top-money`, (draft) => {
      draft.moneyBalance += PARTY_TOP3_MONEY;
    });
    current = topMoney.economy;
    if (topMoney.granted) {
      grants.push({
        kind: "money",
        title: `Топ-${rank} комнаты`,
        reason: "party_top3",
        amount: PARTY_TOP3_MONEY,
      });
    }

    const confetti = grantUniqueLoot(current, `${baseKey}:confetti`, (draft) => {
      Object.assign(draft, grantItemIfMissing(draft, "loot-party-confetti"));
    });
    current = confetti.economy;
    if (confetti.granted && !economy.ownedItemIds.includes("loot-party-confetti")) {
      grants.push({
        kind: "item",
        title: titleForItem("loot-party-confetti"),
        reason: "party_top3",
        itemId: "loot-party-confetti",
        rarity: rarityForItem("loot-party-confetti"),
        visualKey: visualForItem("loot-party-confetti"),
      });
    }

    if (rank === 1) {
      const carto = grantUniqueLoot(current, "party:cartographer", (draft) => {
        Object.assign(draft, grantCharacterIfMissing(draft, "char-cartographer"));
      });
      current = carto.economy;
      if (carto.granted) {
        const character = findCharacter("char-cartographer");
        grants.push({
          kind: "character",
          title: character?.title ?? "Картограф",
          reason: "party_top3",
          characterId: "char-cartographer",
          rarity: character?.rarity,
          visualKey: character?.previewTone,
        });
      }
    }
  }

  if (seat.isHost) {
    const hostBadge = grantUniqueLoot(current, `${baseKey}:host-badge`, (draft) => {
      Object.assign(draft, grantItemIfMissing(draft, "loot-party-host-badge"));
    });
    current = hostBadge.economy;
    if (hostBadge.granted && !economy.ownedItemIds.includes("loot-party-host-badge")) {
      grants.push({
        kind: "item",
        title: titleForItem("loot-party-host-badge"),
        reason: "party_host",
        itemId: "loot-party-host-badge",
        rarity: rarityForItem("loot-party-host-badge"),
        visualKey: visualForItem("loot-party-host-badge"),
      });
    }
  }

  return { economy: current, grants };
}

/** Championship settle extras beyond prize-pool money. */
export function applyChampionshipSettleRewards(
  economy: PlayerEconomy,
  periodKey: string,
  role: "winner" | "finisher",
): ApplyRewardsResult {
  let current = { ...economy };
  const grants: RewardGrant[] = [];

  if (role === "winner") {
    const crown = grantUniqueLoot(current, `champ:${periodKey}:winner-crown`, (draft) => {
      Object.assign(draft, grantItemIfMissing(draft, CHAMP_WINNER_ITEM));
    });
    current = crown.economy;
    if (crown.granted && !economy.ownedItemIds.includes(CHAMP_WINNER_ITEM)) {
      grants.push({
        kind: "item",
        title: titleForItem(CHAMP_WINNER_ITEM),
        reason: "championship_winner",
        itemId: CHAMP_WINNER_ITEM,
        rarity: rarityForItem(CHAMP_WINNER_ITEM),
        visualKey: visualForItem(CHAMP_WINNER_ITEM),
      });
    }
  } else {
    const pin = grantUniqueLoot(current, `champ:${periodKey}:consolation`, (draft) => {
      Object.assign(draft, grantItemIfMissing(draft, CHAMP_CONSOLATION_ITEM));
    });
    current = pin.economy;
    if (pin.granted && !economy.ownedItemIds.includes(CHAMP_CONSOLATION_ITEM)) {
      grants.push({
        kind: "item",
        title: titleForItem(CHAMP_CONSOLATION_ITEM),
        reason: "championship_finish",
        itemId: CHAMP_CONSOLATION_ITEM,
        rarity: rarityForItem(CHAMP_CONSOLATION_ITEM),
        visualKey: visualForItem(CHAMP_CONSOLATION_ITEM),
      });
    }
  }

  return { economy: current, grants };
}
