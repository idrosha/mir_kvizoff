import { useState } from "react";
import type { AccountSnapshotDto, ShopApiClient } from "@mir-games/adapters-telegram";
import { resolveCatalogTitle } from "@mir-games/game-core";
import { AppShell, type NavTab } from "../components/AppShell";
import { AvatarView } from "../components/AvatarView";

const SLOT_LABELS: Record<string, string> = {
  hat: "Шляпа",
  glasses: "Очки",
  shirt: "Рубашка",
  sweater: "Кофта",
  accessory: "Аксессуар",
  pants: "Штаны",
  shoes: "Обувь",
};

type Props = {
  playerId: string;
  shopApi: ShopApiClient;
  account: AccountSnapshotDto;
  onAccountChange: (next: AccountSnapshotDto) => void;
  onDisplayNameChange: (name: string) => void;
  onBack: () => void;
  onNavigate: (tab: NavTab) => void;
  onSettings?: () => void;
  onShop?: () => void;
  onWardrobe?: () => void;
};

export function AccountScreen({
  playerId,
  shopApi,
  account,
  onAccountChange,
  onDisplayNameChange,
  onNavigate,
  onSettings,
  onShop,
  onWardrobe,
}: Props) {
  const [nameDraft, setNameDraft] = useState(account.displayName ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const equippedSlots = Object.entries(account.avatar.equipped).filter(
    (entry): entry is [string, string] => typeof entry[1] === "string" && entry[1].length > 0,
  );
  const characterTitle = resolveCatalogTitle(account.avatar.characterId);

  async function saveProfile(): Promise<void> {
    setBusy(true);
    setError(null);
    try {
      const next = await shopApi.updateProfile(playerId, nameDraft);
      onAccountChange(next);
      if (next.displayName) {
        onDisplayNameChange(next.displayName);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell
      title="Профиль"
      coins={account.totalPoints}
      active="account"
      onNavigate={onNavigate}
      onProfile={() => undefined}
    >
      <section className="screen account-screen">
        <header className="brand-header">
          <p className="eyebrow">
            <span className="ms">explore</span>
            Исследователь
          </p>
          <h1>{account.displayName ?? "Профиль"}</h1>
          <p className="subtitle">{account.playerId}</p>
        </header>

        <div className="profile-stage">
          <AvatarView loadout={account.avatar} size="lg" label={account.displayName ?? "Игрок"} />
        </div>

        <div className="account-summary">
          <h2 className="section-title">Персонаж</h2>
          <p className="account-character-name">{characterTitle}</p>
          <h2 className="section-title">Экипировка</h2>
          <ul className="account-slot-list">
            {equippedSlots.length === 0 ? (
              <li className="muted">Слоты пусты</li>
            ) : (
              equippedSlots.map(([slot, itemId]) => (
                <li key={slot}>
                  <span>{SLOT_LABELS[slot] ?? slot}</span>
                  <strong>{resolveCatalogTitle(itemId)}</strong>
                </li>
              ))
            )}
          </ul>
          <h2 className="section-title">Коллекция</h2>
          <p className="subtitle">
            {account.ownedItemIds.length} предметов · {account.ownedCharacterIds.length} персонажей
          </p>
        </div>

        <div className="bento account-currencies">
          <div className="bento-card">
            <dt>Очки</dt>
            <dd>{account.totalPoints}</dd>
          </div>
          <div className="bento-card">
            <dt>Деньги</dt>
            <dd>{account.moneyBalance}</dd>
          </div>
          <div className="bento-card">
            <dt>Попытки</dt>
            <dd>{account.retryCredits}</dd>
          </div>
        </div>

        {error ? <p className="error-banner">{error}</p> : null}

        <label className="field">
          <span>Имя</span>
          <input
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            maxLength={40}
            disabled={busy}
          />
        </label>
        <button
          type="button"
          className="btn btn-block"
          disabled={busy}
          onClick={() => void saveProfile()}
        >
          Сохранить профиль
        </button>

        <h2 className="section-title">Статистика</h2>
        <dl className="stats-grid">
          <div>
            <dt>Пройдено уровней</dt>
            <dd>{account.stats.levelsCompleted}</dd>
          </div>
          <div>
            <dt>Всего попыток</dt>
            <dd>{account.stats.totalAttempts}</dd>
          </div>
          <div>
            <dt>Сумма лучших</dt>
            <dd>{account.stats.bestScoreSum}</dd>
          </div>
          <div>
            <dt>Вторые попытки</dt>
            <dd>{account.secondAttemptCount}</dd>
          </div>
          <div>
            <dt>Онлайн-рейтинг</dt>
            <dd>{account.onlineRating ?? "—"}</dd>
          </div>
        </dl>

        <ul className="settings-list">
          <li>
            <button
              type="button"
              className="settings-row"
              style={{ width: "100%", border: 0, background: "var(--surface-container-lowest)" }}
              onClick={() => (onShop ? onShop() : onNavigate("shop"))}
            >
              <div className="settings-row-main">
                <div className="settings-row-icon">
                  <span className="ms">storefront</span>
                </div>
                <div>
                  <strong>В магазин</strong>
                  <p className="subtitle">Персонажи и экипировка</p>
                </div>
              </div>
              <span className="ms">chevron_right</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className="settings-row"
              style={{ width: "100%", border: 0, background: "var(--surface-container-lowest)" }}
              onClick={() => (onWardrobe ? onWardrobe() : onShop ? onShop() : onNavigate("shop"))}
            >
              <div className="settings-row-main">
                <div className="settings-row-icon">
                  <span className="ms">checkroom</span>
                </div>
                <div>
                  <strong>Гардероб</strong>
                  <p className="subtitle">Коллекция и фильтры</p>
                </div>
              </div>
              <span className="ms">chevron_right</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className="settings-row"
              style={{ width: "100%", border: 0, background: "var(--surface-container-lowest)" }}
              onClick={() => (onSettings ? onSettings() : onNavigate("menu"))}
            >
              <div className="settings-row-main">
                <div className="settings-row-icon">
                  <span className="ms">settings</span>
                </div>
                <div>
                  <strong>Настройки</strong>
                  <p className="subtitle">Язык и звук</p>
                </div>
              </div>
              <span className="ms">chevron_right</span>
            </button>
          </li>
        </ul>
      </section>
    </AppShell>
  );
}