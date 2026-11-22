import type {
  AvatarLoadout,
  CharacterDefinition,
  EquipmentSlot,
  ItemRarity,
  UnlockSource,
} from "./types.js";

/** UI / catalog categories (product language). */
export type CosmeticCategory =
  | "hats"
  | "glasses"
  | "shirts"
  | "sweaters"
  | "accessories"
  | "pants"
  | "shoes";

export type ShopCurrency = "points" | "money";

export type ShopSection = "standard" | "championship";

export type ShopProductKind = "cosmetic" | "level_retry" | "character";

export type ShopItem = {
  id: string;
  kind: ShopProductKind;
  title: string;
  section: ShopSection;
  /** Present for cosmetics. */
  category?: CosmeticCategory;
  /** Points price when purchasable with points. */
  pricePoints?: number;
  /** Stub money units (no real payment secrets). */
  priceMoney?: number;
  rarity: ItemRarity;
  description: string;
  visualKey: string;
  sourceTags: UnlockSource[];
  previewLabel: string;
};

export type PlayerEconomy = {
  totalPoints: number;
  moneyBalance: number;
  ownedItemIds: string[];
  ownedCharacterIds: string[];
  retryCredits: number;
  championshipParticipated: boolean;
  avatar: AvatarLoadout;
  secondAttemptCount: number;
  /** Idempotency keys for unique loot (first-clear, exclusive drops). */
  grantedLootKeys: string[];
};

export type EconomyMutationResult =
  | { ok: true; economy: PlayerEconomy }
  | { ok: false; reason: string; economy: PlayerEconomy };

export const CATEGORY_TO_SLOT: Record<CosmeticCategory, EquipmentSlot> = {
  hats: "hat",
  glasses: "glasses",
  shirts: "shirt",
  sweaters: "sweater",
  accessories: "accessory",
  pants: "pants",
  shoes: "shoes",
};

export const SLOT_TO_CATEGORY: Record<EquipmentSlot, CosmeticCategory> = {
  hat: "hats",
  glasses: "glasses",
  shirt: "shirts",
  sweater: "sweaters",
  accessory: "accessories",
  pants: "pants",
  shoes: "shoes",
};

export const COSMETIC_CATEGORIES: CosmeticCategory[] = [
  "hats",
  "glasses",
  "shirts",
  "sweaters",
  "accessories",
  "pants",
  "shoes",
];

export const STARTER_CHARACTER_ID = "char-traveler";

/** Starter cosmetics granted on account create. */
export const STARTER_ITEM_IDS = [
  "starter-shirt",
  "starter-pants",
  "starter-shoes",
] as const;

export const STARTER_CHARACTER_IDS = [STARTER_CHARACTER_ID] as const;

/** Demo stub money so shop can be exercised without real payments. */
export const STARTER_MONEY_BALANCE = 40;

export function createDefaultAvatar(): AvatarLoadout {
  return {
    characterId: STARTER_CHARACTER_ID,
    equipped: {
      shirt: "starter-shirt",
      pants: "starter-pants",
      shoes: "starter-shoes",
    },
  };
}

function cosmetic(
  partial: Omit<ShopItem, "kind" | "section" | "rarity" | "description" | "visualKey" | "sourceTags" | "previewLabel"> &
    Partial<Pick<ShopItem, "section" | "rarity" | "description" | "visualKey" | "sourceTags" | "previewLabel">>,
): ShopItem {
  const {
    section = "standard",
    rarity = "common",
    description = partial.title,
    visualKey = partial.id,
    sourceTags = ["shop"],
    previewLabel = partial.title,
    ...rest
  } = partial;
  return {
    ...rest,
    kind: "cosmetic",
    section,
    rarity,
    description,
    visualKey,
    sourceTags,
    previewLabel,
  };
}

export function getCharacterCatalog(): CharacterDefinition[] {
  return [
    {
      id: "char-traveler",
      title: "Путешественник",
      rarity: "common",
      unlockSource: "starter",
      previewTone: "sand",
      description: "Стартовый герой экспедиции. Всегда с вами.",
    },
    {
      id: "char-navigator",
      title: "Навигатор",
      rarity: "uncommon",
      pricePoints: 80,
      priceMoney: 12,
      unlockSource: "shop",
      previewTone: "teal",
      description: "Читает звёзды и компасы лучше карт.",
    },
    {
      id: "char-scholar",
      title: "Учёный",
      rarity: "uncommon",
      pricePoints: 90,
      priceMoney: 14,
      unlockSource: "shop",
      previewTone: "ink",
      description: "Архивы и рукописи — его родная стихия.",
    },
    {
      id: "char-merchant",
      title: "Купец",
      rarity: "rare",
      pricePoints: 120,
      priceMoney: 18,
      unlockSource: "shop",
      previewTone: "amber",
      description: "Знает цену редкостям на любом базаре.",
    },
    {
      id: "char-champ-guard",
      title: "Страж чемпионата",
      rarity: "epic",
      unlockSource: "championship",
      previewTone: "laurel",
      description: "Эксклюзив арены чемпионата. Не продаётся.",
    },
    {
      id: "char-shadow-courier",
      title: "Теневой курьер",
      rarity: "epic",
      unlockSource: "loot_online",
      previewTone: "shadow",
      description: "Добыча побед в онлайн 1 на 1.",
    },
    {
      id: "char-cartographer",
      title: "Картограф",
      rarity: "rare",
      unlockSource: "loot_party",
      previewTone: "map",
      description: "Награда топ-3 в комнате вечеринки.",
    },
    {
      id: "char-legendary-explorer",
      title: "Легендарный исследователь",
      rarity: "legendary",
      unlockSource: "level_clear",
      previewTone: "gold",
      description: "За идеальный проход уровня в одиночной экспедиции.",
    },
  ];
}

export function findCharacter(characterId: string): CharacterDefinition | undefined {
  return getCharacterCatalog().find((c) => c.id === characterId);
}

export function getShopCatalog(): ShopItem[] {
  return [
    // —— Starters ——
    cosmetic({
      id: "starter-shirt",
      title: "Стартовая рубашка",
      category: "shirts",
      pricePoints: 0,
      rarity: "common",
      description: "Лёгкая рубашка новичка экспедиции.",
      sourceTags: ["starter"],
      previewLabel: "Старт",
    }),
    cosmetic({
      id: "starter-pants",
      title: "Стартовые штаны",
      category: "pants",
      pricePoints: 0,
      rarity: "common",
      description: "Удобные штаны для первых маршрутов.",
      sourceTags: ["starter"],
      previewLabel: "Старт",
    }),
    cosmetic({
      id: "starter-shoes",
      title: "Стартовая обувь",
      category: "shoes",
      pricePoints: 0,
      rarity: "common",
      description: "Прочные ботинки для первой страны.",
      sourceTags: ["starter"],
      previewLabel: "Старт",
    }),

    // —— Hats (≥3) ——
    cosmetic({
      id: "hat-fez",
      title: "Феска",
      category: "hats",
      pricePoints: 25,
      priceMoney: 5,
      rarity: "common",
      description: "Красная феска с кисточкой — дух Каира.",
    }),
    cosmetic({
      id: "hat-turban",
      title: "Тюрбан",
      category: "hats",
      pricePoints: 40,
      priceMoney: 8,
      rarity: "uncommon",
      description: "Плотный тюрбан путешественника по пустыне.",
    }),
    cosmetic({
      id: "hat-explorer",
      title: "Шляпа исследователя",
      category: "hats",
      pricePoints: 35,
      priceMoney: 7,
      rarity: "common",
      description: "Классическая широкополая шляпа маршрута.",
    }),
    cosmetic({
      id: "hat-beret",
      title: "Берет картографа",
      category: "hats",
      pricePoints: 32,
      priceMoney: 6,
      rarity: "uncommon",
      description: "Мягкий берет для ночных штудий карт.",
    }),
    cosmetic({
      id: "hat-panama",
      title: "Панама странника",
      category: "hats",
      pricePoints: 28,
      priceMoney: 5,
      rarity: "common",
      description: "Светлая панама от полуденного солнца.",
    }),

    // —— Glasses (≥3) ——
    cosmetic({
      id: "glasses-round",
      title: "Круглые очки",
      category: "glasses",
      pricePoints: 20,
      priceMoney: 4,
      rarity: "common",
      description: "Круглые линзы учёного.",
    }),
    cosmetic({
      id: "glasses-sun",
      title: "Солнечные очки",
      category: "glasses",
      pricePoints: 30,
      priceMoney: 6,
      rarity: "common",
      description: "Тёмные стёкла для ярких площадей.",
    }),
    cosmetic({
      id: "glasses-aviator",
      title: "Авиаторы",
      category: "glasses",
      pricePoints: 38,
      priceMoney: 7,
      rarity: "uncommon",
      description: "Металлическая оправа пилота маршрутов.",
    }),
    cosmetic({
      id: "glasses-monocle",
      title: "Монокль архивариуса",
      category: "glasses",
      pricePoints: 42,
      priceMoney: 8,
      rarity: "rare",
      description: "Один глаз — на детали рукописей.",
    }),

    // —— Shirts (≥3 + starter) ——
    cosmetic({
      id: "shirt-linen",
      title: "Льняная рубашка",
      category: "shirts",
      pricePoints: 35,
      priceMoney: 7,
      rarity: "common",
      description: "Дышащий лён для жарких городов.",
    }),
    cosmetic({
      id: "shirt-safari",
      title: "Рубашка сафари",
      category: "shirts",
      pricePoints: 40,
      priceMoney: 8,
      rarity: "uncommon",
      description: "С карманами под полевой журнал.",
    }),
    cosmetic({
      id: "shirt-silk",
      title: "Шёлковая блуза",
      category: "shirts",
      pricePoints: 55,
      priceMoney: 10,
      rarity: "rare",
      description: "Лёгкий шёлк для вечерних салонов.",
    }),
    cosmetic({
      id: "shirt-denim",
      title: "Джинсовая рубашка",
      category: "shirts",
      pricePoints: 33,
      priceMoney: 6,
      rarity: "common",
      description: "Плотная джинса для долгих переходов.",
    }),

    // —— Sweaters (≥3) ——
    cosmetic({
      id: "sweater-nile",
      title: "Кофта «Нил»",
      category: "sweaters",
      pricePoints: 45,
      priceMoney: 9,
      rarity: "uncommon",
      description: "Бирюзовая вязка цвета великой реки.",
    }),
    cosmetic({
      id: "sweater-wool",
      title: "Шерстяной свитер",
      category: "sweaters",
      pricePoints: 40,
      priceMoney: 8,
      rarity: "common",
      description: "Тёплая шерсть северных маршрутов.",
    }),
    cosmetic({
      id: "sweater-cardigan",
      title: "Кардиган библиотекаря",
      category: "sweaters",
      pricePoints: 48,
      priceMoney: 9,
      rarity: "uncommon",
      description: "Мягкий кардиган для архивных ночей.",
    }),
    cosmetic({
      id: "sweater-expedition",
      title: "Свитер экспедиции",
      category: "sweaters",
      pricePoints: 52,
      priceMoney: 10,
      rarity: "rare",
      description: "Плотный свитер с нашивкой маршрута.",
    }),

    // —— Accessories (≥3) ——
    cosmetic({
      id: "accessory-amulet",
      title: "Амулет",
      category: "accessories",
      pricePoints: 22,
      priceMoney: 5,
      rarity: "common",
      description: "Простой амулет на удачу в пути.",
    }),
    cosmetic({
      id: "accessory-compass",
      title: "Компас навигатора",
      category: "accessories",
      pricePoints: 36,
      priceMoney: 7,
      rarity: "uncommon",
      description: "Латунный компас, всегда на север.",
    }),
    cosmetic({
      id: "accessory-scarf",
      title: "Шарф каравана",
      category: "accessories",
      pricePoints: 28,
      priceMoney: 5,
      rarity: "common",
      description: "Пёстрый шарф пыльных дорог.",
    }),
    cosmetic({
      id: "accessory-satchel",
      title: "Сумка курьера",
      category: "accessories",
      pricePoints: 44,
      priceMoney: 8,
      rarity: "rare",
      description: "Кожаная сумка для карт и писем.",
    }),

    // —— Pants (≥3 + starter) ——
    cosmetic({
      id: "pants-sand",
      title: "Песочные штаны",
      category: "pants",
      pricePoints: 28,
      priceMoney: 6,
      rarity: "common",
      description: "Песочный оттенок пустынных троп.",
    }),
    cosmetic({
      id: "pants-cargo",
      title: "Карго исследователя",
      category: "pants",
      pricePoints: 34,
      priceMoney: 7,
      rarity: "uncommon",
      description: "Много карманов — много находок.",
    }),
    cosmetic({
      id: "pants-linen",
      title: "Льняные брюки",
      category: "pants",
      pricePoints: 30,
      priceMoney: 6,
      rarity: "common",
      description: "Свободный лён для жарких улиц.",
    }),
    cosmetic({
      id: "pants-formal",
      title: "Брюки дипломата",
      category: "pants",
      pricePoints: 50,
      priceMoney: 9,
      rarity: "rare",
      description: "Строгий крой для официальных визитов.",
    }),

    // —— Shoes (≥3 + starter) ——
    cosmetic({
      id: "shoes-desert",
      title: "Пустынные ботинки",
      category: "shoes",
      pricePoints: 26,
      priceMoney: 5,
      rarity: "common",
      description: "Пыльные ботинки оазисов.",
    }),
    cosmetic({
      id: "shoes-boots",
      title: "Походные сапоги",
      category: "shoes",
      pricePoints: 38,
      priceMoney: 7,
      rarity: "uncommon",
      description: "Высокие сапоги для горных троп.",
    }),
    cosmetic({
      id: "shoes-sandals",
      title: "Сандалии площади",
      category: "shoes",
      pricePoints: 24,
      priceMoney: 4,
      rarity: "common",
      description: "Лёгкие сандалии средиземноморья.",
    }),
    cosmetic({
      id: "shoes-oxford",
      title: "Оксфорды купца",
      category: "shoes",
      pricePoints: 46,
      priceMoney: 9,
      rarity: "rare",
      description: "Начищенная кожа торговых кварталов.",
    }),

    // —— Country first-clear loot (not sold; unlock via single-player) ——
    cosmetic({
      id: "loot-egypt-scarab",
      title: "Скарабей Нила",
      category: "accessories",
      rarity: "uncommon",
      description: "Первый клир Египта — жук-хранитель.",
      sourceTags: ["loot_single", "level_clear"],
      previewLabel: "Египет",
    }),
    cosmetic({
      id: "loot-italy-mask",
      title: "Венецианская маска",
      category: "hats",
      rarity: "uncommon",
      description: "Награда за Италию — карнавальная маска.",
      sourceTags: ["loot_single", "level_clear"],
      previewLabel: "Италия",
    }),
    cosmetic({
      id: "loot-japan-fan",
      title: "Веер сакуры",
      category: "accessories",
      rarity: "uncommon",
      description: "Награда за Японию — веер с сакурой.",
      sourceTags: ["loot_single", "level_clear"],
      previewLabel: "Япония",
    }),
    cosmetic({
      id: "loot-france-beret",
      title: "Парижский берет",
      category: "hats",
      rarity: "uncommon",
      description: "Награда за Францию — берет с бантом.",
      sourceTags: ["loot_single", "level_clear"],
      previewLabel: "Франция",
    }),
    cosmetic({
      id: "loot-russia-ushanka",
      title: "Ушанка севера",
      category: "hats",
      rarity: "uncommon",
      description: "Награда за Россию — тёплая ушанка.",
      sourceTags: ["loot_single", "level_clear"],
      previewLabel: "Россия",
    }),
    cosmetic({
      id: "loot-brazil-feather",
      title: "Перо карнавала",
      category: "accessories",
      rarity: "uncommon",
      description: "Награда за Бразилию — яркое перо.",
      sourceTags: ["loot_single", "level_clear"],
      previewLabel: "Бразилия",
    }),
    cosmetic({
      id: "loot-india-bindi",
      title: "Тика странника",
      category: "accessories",
      rarity: "uncommon",
      description: "Награда за Индию — украшение лба.",
      sourceTags: ["loot_single", "level_clear"],
      previewLabel: "Индия",
    }),
    cosmetic({
      id: "loot-china-lantern",
      title: "Фонарик шёлкового пути",
      category: "accessories",
      rarity: "uncommon",
      description: "Награда за Китай — мини-фонарик.",
      sourceTags: ["loot_single", "level_clear"],
      previewLabel: "Китай",
    }),
    cosmetic({
      id: "loot-greece-olive",
      title: "Оливковый венок",
      category: "hats",
      rarity: "uncommon",
      description: "Награда за Грецию — венок из олив.",
      sourceTags: ["loot_single", "level_clear"],
      previewLabel: "Греция",
    }),
    cosmetic({
      id: "loot-mexico-sombrero",
      title: "Сомбреро плато",
      category: "hats",
      rarity: "uncommon",
      description: "Награда за Мексику — широкополая шляпа.",
      sourceTags: ["loot_single", "level_clear"],
      previewLabel: "Мексика",
    }),

    // —— Online / party exclusive cosmetics ——
    cosmetic({
      id: "loot-online-visor",
      title: "Забрало дуэли",
      category: "glasses",
      rarity: "rare",
      description: "Шанс выпадения за победу в 1 на 1.",
      sourceTags: ["loot_online"],
      previewLabel: "Онлайн",
    }),
    cosmetic({
      id: "loot-party-host-badge",
      title: "Значок ведущего",
      category: "accessories",
      rarity: "rare",
      description: "Награда хосту завершённой комнаты.",
      sourceTags: ["loot_party"],
      previewLabel: "Пати",
    }),
    cosmetic({
      id: "loot-party-confetti",
      title: "Конфетти топ-3",
      category: "accessories",
      rarity: "uncommon",
      description: "Лут топ-3 участников вечеринки.",
      sourceTags: ["loot_party"],
      previewLabel: "Пати",
    }),
    cosmetic({
      id: "loot-perfect-medal",
      title: "Медаль идеала",
      category: "accessories",
      rarity: "epic",
      description: "За точность ≥90% в одиночной игре.",
      sourceTags: ["loot_single"],
      previewLabel: "Идеал",
    }),

    // —— Consumable ——
    {
      id: "level-retry",
      kind: "level_retry",
      title: "Повторная попытка уровня",
      section: "standard",
      pricePoints: 15,
      priceMoney: 3,
      rarity: "common",
      description: "Даёт ещё одну попытку уже пройденного уровня.",
      visualKey: "level-retry",
      sourceTags: ["shop"],
      previewLabel: "Расходник",
    },

    // —— Championship-only (not purchasable) ——
    cosmetic({
      id: "champ-hat-laurel",
      title: "Лавровый венок чемпиона",
      category: "hats",
      section: "championship",
      pricePoints: 0,
      rarity: "epic",
      description: "Открывается участием в чемпионате.",
      sourceTags: ["championship"],
      previewLabel: "Чемпионат",
    }),
    cosmetic({
      id: "champ-cape",
      title: "Плащ чемпиона",
      category: "accessories",
      section: "championship",
      pricePoints: 0,
      rarity: "epic",
      description: "Плащ арены — только после входа в сезон.",
      sourceTags: ["championship"],
      previewLabel: "Чемпионат",
    }),
    cosmetic({
      id: "champ-shoes-gold",
      title: "Золотые сандалии",
      category: "shoes",
      section: "championship",
      pricePoints: 0,
      rarity: "legendary",
      description: "Сияющая обувь чемпионской арены.",
      sourceTags: ["championship"],
      previewLabel: "Чемпионат",
    }),
    cosmetic({
      id: "champ-winner-crown",
      title: "Корона победителя",
      category: "hats",
      section: "championship",
      rarity: "legendary",
      description: "Эксклюзив победителю периода чемпионата.",
      sourceTags: ["championship"],
      previewLabel: "Победитель",
    }),
    cosmetic({
      id: "champ-consolation-pin",
      title: "Значок финалиста",
      category: "accessories",
      section: "championship",
      rarity: "rare",
      description: "Утешительная награда участникам финиша.",
      sourceTags: ["championship"],
      previewLabel: "Финиш",
    }),
  ];
}

export function findShopItem(itemId: string): ShopItem | undefined {
  return getShopCatalog().find((item) => item.id === itemId);
}

/** Display title for item or character id — never show raw ids in UI copy. */
export function resolveCatalogTitle(id: string): string {
  return findShopItem(id)?.title ?? findCharacter(id)?.title ?? id;
}

function cloneEconomy(economy: PlayerEconomy): PlayerEconomy {
  return {
    ...economy,
    ownedItemIds: [...economy.ownedItemIds],
    ownedCharacterIds: [...economy.ownedCharacterIds],
    grantedLootKeys: [...economy.grantedLootKeys],
    avatar: {
      characterId: economy.avatar.characterId,
      equipped: { ...economy.avatar.equipped },
    },
  };
}

function isShopPurchasableCharacter(character: CharacterDefinition): boolean {
  return character.unlockSource === "shop";
}

/**
 * Purchase a standard catalog item or shop character with points or stub money.
 * Championship / loot-only products cannot be bought.
 */
export function purchaseShopItem(
  economy: PlayerEconomy,
  itemId: string,
  currency: ShopCurrency,
): EconomyMutationResult {
  const current = cloneEconomy(economy);

  const character = findCharacter(itemId);
  if (character) {
    if (!isShopPurchasableCharacter(character)) {
      return {
        ok: false,
        reason: "Character unlocks only via loot or championship",
        economy: current,
      };
    }
    if (current.ownedCharacterIds.includes(character.id)) {
      return { ok: false, reason: "Already owned", economy: current };
    }
    const price = currency === "points" ? character.pricePoints : character.priceMoney;
    if (price === undefined) {
      return {
        ok: false,
        reason: `Character ${itemId} cannot be bought with ${currency}`,
        economy: current,
      };
    }
    if (currency === "points") {
      if (current.totalPoints < price) {
        return { ok: false, reason: "Not enough points", economy: current };
      }
      current.totalPoints -= price;
    } else {
      if (current.moneyBalance < price) {
        return { ok: false, reason: "Not enough money (stub)", economy: current };
      }
      current.moneyBalance -= price;
    }
    current.ownedCharacterIds.push(character.id);
    return { ok: true, economy: current };
  }

  const item = findShopItem(itemId);
  if (!item) {
    return { ok: false, reason: `Unknown product: ${itemId}`, economy: current };
  }

  if (item.section === "championship") {
    return {
      ok: false,
      reason: "Championship items unlock only by championship participation",
      economy: current,
    };
  }

  if (item.sourceTags.some((t) => t === "loot_single" || t === "loot_online" || t === "loot_party" || t === "level_clear")) {
    if (!item.sourceTags.includes("shop") && item.pricePoints === undefined && item.priceMoney === undefined) {
      return {
        ok: false,
        reason: "Loot-only item cannot be purchased",
        economy: current,
      };
    }
  }

  if (item.kind === "cosmetic" && current.ownedItemIds.includes(item.id)) {
    return { ok: false, reason: "Already owned", economy: current };
  }

  const price = currency === "points" ? item.pricePoints : item.priceMoney;
  if (price === undefined) {
    return {
      ok: false,
      reason: `Product ${itemId} cannot be bought with ${currency}`,
      economy: current,
    };
  }

  if (currency === "points") {
    if (current.totalPoints < price) {
      return { ok: false, reason: "Not enough points", economy: current };
    }
    current.totalPoints -= price;
  } else {
    if (current.moneyBalance < price) {
      return { ok: false, reason: "Not enough money (stub)", economy: current };
    }
    current.moneyBalance -= price;
  }

  if (item.kind === "cosmetic") {
    current.ownedItemIds.push(item.id);
  } else if (item.kind === "level_retry") {
    current.retryCredits += 1;
  }

  return { ok: true, economy: current };
}

/** Select an owned character as the active avatar body. */
export function selectOwnedCharacter(
  economy: PlayerEconomy,
  characterId: string,
): EconomyMutationResult {
  const current = cloneEconomy(economy);
  if (!findCharacter(characterId)) {
    return { ok: false, reason: `Unknown character: ${characterId}`, economy: current };
  }
  if (!current.ownedCharacterIds.includes(characterId)) {
    return { ok: false, reason: "Character not owned", economy: current };
  }
  current.avatar.characterId = characterId;
  return { ok: true, economy: current };
}

/** Equip an owned cosmetic; championship items require participation. */
export function equipOwnedItem(
  economy: PlayerEconomy,
  itemId: string,
): EconomyMutationResult {
  const current = cloneEconomy(economy);
  const item = findShopItem(itemId);
  if (!item || item.kind !== "cosmetic" || !item.category) {
    return { ok: false, reason: `Not a cosmetic: ${itemId}`, economy: current };
  }
  if (!current.ownedItemIds.includes(itemId)) {
    return { ok: false, reason: "Item not owned", economy: current };
  }
  if (item.section === "championship" && !current.championshipParticipated) {
    return {
      ok: false,
      reason: "Championship section locked until participation",
      economy: current,
    };
  }
  const slot = CATEGORY_TO_SLOT[item.category];
  current.avatar.equipped[slot] = itemId;
  return { ok: true, economy: current };
}

export function unequipSlot(
  economy: PlayerEconomy,
  slot: EquipmentSlot,
): EconomyMutationResult {
  const current = cloneEconomy(economy);
  delete current.avatar.equipped[slot];
  return { ok: true, economy: current };
}

/**
 * When committing a re-run, consume one retry credit and bump second-attempt counter.
 * First attempt (prevAttempts === 0) does not consume credits.
 */
export function prepareRetryForCommit(
  economy: PlayerEconomy,
  previousAttemptCount: number,
): EconomyMutationResult {
  const current = cloneEconomy(economy);
  if (previousAttemptCount < 1) {
    return { ok: true, economy: current };
  }
  if (current.retryCredits < 1) {
    return {
      ok: false,
      reason: "No retry credits — buy a level retry in the shop",
      economy: current,
    };
  }
  current.retryCredits -= 1;
  current.secondAttemptCount += 1;
  return { ok: true, economy: current };
}

/** Grant championship cosmetics after participation (entry set, not winner exclusives). */
export function unlockChampionshipCosmetics(
  economy: PlayerEconomy,
): PlayerEconomy {
  const current = cloneEconomy(economy);
  current.championshipParticipated = true;
  const entryIds = ["champ-hat-laurel", "champ-cape", "champ-shoes-gold"];
  for (const id of entryIds) {
    if (!current.ownedItemIds.includes(id)) {
      current.ownedItemIds.push(id);
    }
  }
  if (!current.ownedCharacterIds.includes("char-champ-guard")) {
    current.ownedCharacterIds.push("char-champ-guard");
  }
  return current;
}

/** Apply a unique loot grant once (idempotent via grantedLootKeys). */
export function grantUniqueLoot(
  economy: PlayerEconomy,
  lootKey: string,
  apply: (draft: PlayerEconomy) => void,
): { economy: PlayerEconomy; granted: boolean } {
  const current = cloneEconomy(economy);
  if (current.grantedLootKeys.includes(lootKey)) {
    return { economy: current, granted: false };
  }
  apply(current);
  current.grantedLootKeys.push(lootKey);
  return { economy: current, granted: true };
}

export function grantItemIfMissing(economy: PlayerEconomy, itemId: string): PlayerEconomy {
  const current = cloneEconomy(economy);
  if (!current.ownedItemIds.includes(itemId)) {
    current.ownedItemIds.push(itemId);
  }
  return current;
}

export function grantCharacterIfMissing(
  economy: PlayerEconomy,
  characterId: string,
): PlayerEconomy {
  const current = cloneEconomy(economy);
  if (!current.ownedCharacterIds.includes(characterId)) {
    current.ownedCharacterIds.push(characterId);
  }
  return current;
}
