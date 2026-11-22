import type {
  AvatarLoadout,
  CharacterDefinition,
  RewardGrant,
  RewardPreview,
  ShopCurrency,
  ShopItem,
  SinglePlayerProgress,
} from "@mir-games/game-core";

export type { ShopCurrency, ShopItem, CharacterDefinition, RewardGrant, RewardPreview };

export type AccountSnapshotDto = {
  playerId: string;
  displayName?: string;
  progress: SinglePlayerProgress;
  avatar: AvatarLoadout;
  totalPoints: number;
  moneyBalance: number;
  ownedItemIds: string[];
  ownedCharacterIds: string[];
  retryCredits: number;
  secondAttemptCount: number;
  championshipParticipated: boolean;
  onlineRating: number;
  settings: {
    language: string;
    soundEnabled: boolean;
  };
  stats: {
    levelsCompleted: number;
    totalAttempts: number;
    bestScoreSum: number;
  };
  /** Present on commit responses. */
  rewards?: RewardGrant[];
};

export type ShopCatalogResponse = {
  categories: string[];
  items: ShopItem[];
  characters: CharacterDefinition[];
  levelRewardPreviews: RewardPreview[];
  championshipUnlocked: boolean;
};
