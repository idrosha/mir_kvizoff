import type { RewardGrant } from "@mir-games/game-core";

type Props = {
  rewards: RewardGrant[];
  heading?: string;
};

const KIND_ICON: Record<RewardGrant["kind"], string> = {
  points: "monetization_on",
  money: "payments",
  item: "checkroom",
  character: "person",
};

const RARITY_RU: Record<string, string> = {
  common: "обычный",
  uncommon: "необычный",
  rare: "редкий",
  epic: "эпический",
  legendary: "легендарный",
};

export function LootReveal({ rewards, heading = "Получено" }: Props) {
  if (rewards.length === 0) {
    return null;
  }

  return (
    <section className="loot-reveal" aria-label={heading}>
      <h3 className="loot-reveal-heading">{heading}</h3>
      <ul className="loot-reveal-grid">
        {rewards.map((grant, index) => {
          const rarity = grant.rarity ?? "common";
          const visualKey = grant.visualKey ?? grant.itemId ?? grant.characterId ?? grant.kind;
          return (
            <li
              key={`${grant.kind}-${grant.title}-${index}`}
              className={`loot-chip rarity-${rarity}`}
              data-visual={visualKey}
            >
              <span className="loot-chip-icon ms" aria-hidden="true">
                {KIND_ICON[grant.kind]}
              </span>
              <div className="loot-chip-body">
                <strong className="loot-chip-title">{grant.title}</strong>
                {grant.amount !== undefined ? (
                  <span className="loot-chip-amount">+{grant.amount}</span>
                ) : null}
                <span className="loot-chip-reason">{grant.reason}</span>
              </div>
              <span className={`rarity-badge rarity-${rarity}`}>
                {RARITY_RU[rarity] ?? rarity}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}