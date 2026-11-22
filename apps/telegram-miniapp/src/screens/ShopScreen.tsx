import { useEffect, useMemo, useState } from "react";
import type {
  ShopApiClient,
  AccountSnapshotDto,
  ShopItem,
} from "@mir-games/adapters-telegram";
import type { PaymentPort } from "@mir-games/platform-contracts";
import type { AvatarLoadout, CharacterDefinition, EquipmentSlot } from "@mir-games/game-core";
import {
  CATEGORY_TO_SLOT,
  COSMETIC_CATEGORIES,
  resolveCatalogTitle,
  type CosmeticCategory,
} from "@mir-games/game-core";
import { AppShell, type NavTab } from "../components/AppShell";
import { AvatarView } from "../components/AvatarView";

const CATEGORY_LABELS: Record<CosmeticCategory, string> = {
  hats: "Шляпы",
  glasses: "Очки",
  shirts: "Рубашки",
  sweaters: "Кофты",
  accessories: "Аксессуары",
  pants: "Штаны",
  shoes: "Обувь",
};

const SOURCE_LABELS: Record<string, string> = {
  shop: "Магазин",
  starter: "Старт",
  loot_single: "Одиночная",
  loot_online: "Онлайн",
  loot_party: "Вечеринка",
  championship: "Чемпионат",
  level_clear: "Первый клир",
};

type MainTab = "characters" | "clothing" | "consumables" | "championship" | "wardrobe";

type WardrobeFilter = "all" | "equipped" | "owned";

type Props = {
  playerId: string;
  shopApi: ShopApiClient;
  payment: PaymentPort;
  account: AccountSnapshotDto;
  onAccountChange: (next: AccountSnapshotDto) => void;
  onBack: () => void;
  onNavigate: (tab: NavTab) => void;
  initialTab?: MainTab;
};

function itemEquipped(loadout: AvatarLoadout, itemId: string): boolean {
  return Object.values(loadout.equipped).includes(itemId);
}

function findEquippedSlot(loadout: AvatarLoadout, itemId: string): EquipmentSlot | null {
  for (const [slot, id] of Object.entries(loadout.equipped)) {
    if (id === itemId) {
      return slot as EquipmentSlot;
    }
  }
  return null;
}

export function ShopScreen({
  playerId,
  shopApi,
  payment,
  account,
  onAccountChange,
  onBack,
  onNavigate,
  initialTab = "characters",
}: Props) {
  const [items, setItems] = useState<ShopItem[]>([]);
  const [characters, setCharacters] = useState<CharacterDefinition[]>([]);
  const [mainTab, setMainTab] = useState<MainTab>(initialTab);
  const [clothCategory, setClothCategory] = useState<CosmeticCategory>("hats");
  const [wardrobeFilter, setWardrobeFilter] = useState<WardrobeFilter>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [previewLoadout, setPreviewLoadout] = useState<AvatarLoadout>(account.avatar);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void shopApi.catalog(playerId).then((catalog) => {
      setItems(catalog.items);
      setCharacters(catalog.characters);
    });
  }, [playerId, shopApi]);

  useEffect(() => {
    setPreviewLoadout(account.avatar);
  }, [account.avatar]);

  const standardCosmetics = useMemo(
    () => items.filter((i) => i.kind === "cosmetic" && i.section === "standard"),
    [items],
  );
  const clothItems = useMemo(
    () => standardCosmetics.filter((i) => i.category === clothCategory),
    [standardCosmetics, clothCategory],
  );
  const retries = useMemo(() => items.filter((i) => i.kind === "level_retry"), [items]);
  const championship = useMemo(
    () => items.filter((i) => i.section === "championship" && i.kind === "cosmetic"),
    [items],
  );

  const ownedItems = useMemo(
    () => items.filter((i) => account.ownedItemIds.includes(i.id)),
    [account.ownedItemIds, items],
  );
  const ownedCharacters = useMemo(
    () => characters.filter((c) => account.ownedCharacterIds.includes(c.id)),
    [account.ownedCharacterIds, characters],
  );

  const wardrobeRows = useMemo(() => {
    const rows: Array<{ kind: "item" | "character"; id: string; title: string; rarity: string; visualKey: string; sources: string[] }> =
      [];
    for (const item of ownedItems) {
      rows.push({
        kind: "item",
        id: item.id,
        title: item.title,
        rarity: item.rarity,
        visualKey: item.visualKey,
        sources: item.sourceTags,
      });
    }
    for (const ch of ownedCharacters) {
      rows.push({
        kind: "character",
        id: ch.id,
        title: ch.title,
        rarity: ch.rarity,
        visualKey: ch.id,
        sources: [ch.unlockSource],
      });
    }
    let filtered = rows;
    if (wardrobeFilter === "equipped") {
      filtered = filtered.filter(
        (r) =>
          (r.kind === "item" && itemEquipped(account.avatar, r.id)) ||
          (r.kind === "character" && account.avatar.characterId === r.id),
      );
    }
    if (wardrobeFilter === "owned") {
      filtered = filtered;
    }
    if (sourceFilter !== "all") {
      filtered = filtered.filter((r) => r.sources.includes(sourceFilter));
    }
    return filtered;
  }, [account.avatar, ownedCharacters, ownedItems, sourceFilter, wardrobeFilter]);

  async function buyPoints(itemId: string): Promise<void> {
    setBusy(true);
    setError(null);
    try {
      const next = await shopApi.buy(playerId, itemId, "points");
      onAccountChange(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function buyMoney(itemId: string): Promise<void> {
    setBusy(true);
    setError(null);
    try {
      const result = await payment.purchase(itemId);
      if (!result.ok) {
        throw new Error(result.reason ?? "Payment failed");
      }
      const next = await shopApi.account(playerId);
      onAccountChange(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function equip(itemId: string): Promise<void> {
    setBusy(true);
    setError(null);
    try {
      const next = await shopApi.equip(playerId, itemId);
      onAccountChange(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function unequipSlot(slot: EquipmentSlot): Promise<void> {
    setBusy(true);
    setError(null);
    try {
      const next = await shopApi.unequip(playerId, slot);
      onAccountChange(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function selectCharacter(characterId: string): Promise<void> {
    setBusy(true);
    setError(null);
    try {
      const next = await shopApi.selectCharacter(playerId, characterId);
      onAccountChange(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  function tryOnItem(item: ShopItem): void {
    if (!item.category) {
      return;
    }
    const slot = CATEGORY_TO_SLOT[item.category];
    setPreviewLoadout((prev) => ({
      ...prev,
      equipped: { ...prev.equipped, [slot]: item.id },
    }));
  }

  function tryOnCharacter(characterId: string): void {
    setPreviewLoadout((prev) => ({ ...prev, characterId }));
  }

  function renderCosmeticCard(item: ShopItem, options?: { locked?: boolean }) {
    const owned = account.ownedItemIds.includes(item.id);
    const equipped = itemEquipped(account.avatar, item.id);
    const slot = item.category ? CATEGORY_TO_SLOT[item.category] : null;
  const locked = options?.locked === true;

    return (
      <li key={item.id} className={`item-card rarity-${item.rarity} ${locked ? "is-locked" : ""}`} data-visual={item.visualKey}>
        <span className={`rarity-badge rarity-${item.rarity}`}>{item.previewLabel}</span>
        <div className="item-card-art" aria-hidden="true" />
        <div className="item-card-body">
          <strong>{item.title}</strong>
          <p className="item-card-desc">{item.description}</p>
          {!locked ? (
            <p className="shop-meta">
              {item.pricePoints !== undefined ? `${item.pricePoints} очк.` : "—"} ·{" "}
              {item.priceMoney !== undefined ? `${item.priceMoney} ден.` : "—"}
            </p>
          ) : (
            <p className="shop-meta muted">Только за участие в чемпионате</p>
          )}
        </div>
        <div className="item-card-actions">
          <button
            type="button"
            className="btn-ghost btn-sm"
            disabled={busy}
            onClick={() => tryOnItem(item)}
          >
            Примерка
          </button>
          {owned ? (
            <>
              <button
                type="button"
                className="btn-secondary btn-sm"
                disabled={busy || equipped || locked}
                onClick={() => void equip(item.id)}
              >
                {equipped ? "Надето" : "Надеть"}
              </button>
              {equipped && slot ? (
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  disabled={busy}
                  onClick={() => void unequipSlot(slot)}
                >
                  Снять
                </button>
              ) : null}
            </>
          ) : !locked ? (
            <>
              <button
                type="button"
                className="btn-secondary btn-sm"
                disabled={busy || item.pricePoints === undefined}
                onClick={() => void buyPoints(item.id)}
              >
                За очки
              </button>
              <button
                type="button"
                className="btn-primary btn-sm"
                disabled={busy || item.priceMoney === undefined}
                onClick={() => void buyMoney(item.id)}
              >
                За деньги
              </button>
            </>
          ) : (
            <span className="badge">Закрыто</span>
          )}
        </div>
      </li>
    );
  }

  function renderCharacterCard(ch: CharacterDefinition) {
    const owned = account.ownedCharacterIds.includes(ch.id);
    const active = account.avatar.characterId === ch.id;
    const purchasable = ch.unlockSource === "shop";

    return (
      <li key={ch.id} className={`item-card rarity-${ch.rarity}`} data-visual={ch.id}>
        <span className={`rarity-badge rarity-${ch.rarity}`}>{ch.rarity}</span>
        <div className="item-card-art character-tone" aria-hidden="true" />
        <div className="item-card-body">
          <strong>{ch.title}</strong>
          <p className="item-card-desc">{ch.description}</p>
          {purchasable ? (
            <p className="shop-meta">
              {ch.pricePoints ?? "—"} очк. · {ch.priceMoney ?? "—"} ден.
            </p>
          ) : (
            <p className="shop-meta muted">Особая разблокировка</p>
          )}
        </div>
        <div className="item-card-actions">
          <button
            type="button"
            className="btn-ghost btn-sm"
            disabled={busy}
            onClick={() => tryOnCharacter(ch.id)}
          >
            Примерка
          </button>
          {owned ? (
            <button
              type="button"
              className="btn-secondary btn-sm"
              disabled={busy || active}
              onClick={() => void selectCharacter(ch.id)}
            >
              {active ? "Выбран" : "Выбрать"}
            </button>
          ) : purchasable ? (
            <>
              <button
                type="button"
                className="btn-secondary btn-sm"
                disabled={busy || ch.pricePoints === undefined}
                onClick={() => void buyPoints(ch.id)}
              >
                За очки
              </button>
              <button
                type="button"
                className="btn-primary btn-sm"
                disabled={busy || ch.priceMoney === undefined}
                onClick={() => void buyMoney(ch.id)}
              >
                За деньги
              </button>
            </>
          ) : (
            <span className="badge">Недоступен</span>
          )}
        </div>
      </li>
    );
  }

  const mainTabs: { id: MainTab; label: string }[] = [
    { id: "characters", label: "Персонажи" },
    { id: "clothing", label: "Одежда" },
    { id: "consumables", label: "Расходники" },
    { id: "championship", label: "Чемпионат" },
    { id: "wardrobe", label: "Гардероб" },
  ];

  return (
    <AppShell
      title="Магазин"
      coins={account.totalPoints}
      active="shop"
      onNavigate={onNavigate}
      onProfile={() => onNavigate("account")}
    >
      <section className="screen shop-screen">
        <header className="brand-header">
          <p className="eyebrow">
            <span className="ms">styler</span>
            Гардероб экспедиций
          </p>
          <h1>Магазин</h1>
          <p className="subtitle">
            Очки: {account.totalPoints} · Деньги: {account.moneyBalance} · Попытки:{" "}
            {account.retryCredits}
          </p>
        </header>

        <div className="profile-stage shop-tryon-stage">
          <AvatarView loadout={previewLoadout} size="lg" label="Примерка" />
          <p className="subtitle shop-tryon-hint">
            Персонаж: {resolveCatalogTitle(previewLoadout.characterId)}
          </p>
        </div>

        {error ? <p className="error-banner">{error}</p> : null}

        <div className="shop-main-tabs" role="tablist" aria-label="Разделы магазина">
          {mainTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mainTab === tab.id}
              className={`shop-main-tab ${mainTab === tab.id ? "is-active" : ""}`}
              onClick={() => setMainTab(tab.id)}
              disabled={busy}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {mainTab === "characters" ? (
          <ul className="shop-card-grid">{characters.map(renderCharacterCard)}</ul>
        ) : null}

        {mainTab === "clothing" ? (
          <>
            <div className="category-tabs" role="tablist" aria-label="Категории одежды">
              {COSMETIC_CATEGORIES.map((id) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={clothCategory === id}
                  className={`category-tab ${clothCategory === id ? "is-active" : ""}`}
                  onClick={() => setClothCategory(id)}
                  disabled={busy}
                >
                  {CATEGORY_LABELS[id]}
                </button>
              ))}
            </div>
            <ul className="shop-card-grid">{clothItems.map((item) => renderCosmeticCard(item))}</ul>
          </>
        ) : null}

        {mainTab === "consumables" ? (
          <ul className="shop-card-grid">
            {retries.map((item) => (
              <li key={item.id} className="item-card rarity-common" data-visual={item.visualKey}>
                <span className="rarity-badge rarity-common">расходник</span>
                <div className="item-card-art" aria-hidden="true" />
                <div className="item-card-body">
                  <strong>{item.title}</strong>
                  <p className="item-card-desc">{item.description}</p>
                  <p className="shop-meta">
                    {item.pricePoints} очк. · {item.priceMoney} ден. · на складе: {account.retryCredits}
                  </p>
                </div>
                <div className="item-card-actions">
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    disabled={busy}
                    onClick={() => void buyPoints(item.id)}
                  >
                    За очки
                  </button>
                  <button
                    type="button"
                    className="btn-primary btn-sm"
                    disabled={busy}
                    onClick={() => void buyMoney(item.id)}
                  >
                    За деньги
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        {mainTab === "championship" ? (
          <div className={`champ-lock ${account.championshipParticipated ? "is-open" : ""}`}>
            {!account.championshipParticipated ? (
              <p className="champ-lock-msg">
                Секция заблокирована до участия в чемпионате. Покупка за очки или деньги недоступна.
              </p>
            ) : (
              <p className="champ-lock-msg">Секция открыта — надевайте кубковые предметы.</p>
            )}
            <ul className="shop-card-grid">
              {championship.map((item) =>
                renderCosmeticCard(item, { locked: !account.championshipParticipated }),
              )}
            </ul>
          </div>
        ) : null}

        {mainTab === "wardrobe" ? (
          <>
            <div className="wardrobe-filters">
              <div className="wardrobe-filter-group" role="tablist" aria-label="Фильтр гардероба">
                {(
                  [
                    { id: "all", label: "Всё" },
                    { id: "equipped", label: "Надето" },
                    { id: "owned", label: "В коллекции" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    className={`category-tab ${wardrobeFilter === f.id ? "is-active" : ""}`}
                    onClick={() => setWardrobeFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <label className="wardrobe-source-filter">
                <span>Источник</span>
                <select
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value)}
                  disabled={busy}
                >
                  <option value="all">Все</option>
                  {Object.entries(SOURCE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <ul className="wardrobe-grid">
              {wardrobeRows.map((row) => {
                const equipped =
                  row.kind === "character"
                    ? account.avatar.characterId === row.id
                    : itemEquipped(account.avatar, row.id);
                const slot =
                  row.kind === "item"
                    ? findEquippedSlot(account.avatar, row.id) ??
                      (items.find((i) => i.id === row.id)?.category
                        ? CATEGORY_TO_SLOT[items.find((i) => i.id === row.id)!.category!]
                        : null)
                    : null;
                return (
                  <li key={row.id} className={`item-card rarity-${row.rarity}`} data-visual={row.visualKey}>
                    <span className={`rarity-badge rarity-${row.rarity}`}>
                      {row.sources.map((s) => SOURCE_LABELS[s] ?? s).join(" · ") || "коллекция"}
                    </span>
                    <div className="item-card-art" aria-hidden="true" />
                    <div className="item-card-body">
                      <strong>{row.title}</strong>
                      <p className="shop-meta">{row.kind === "character" ? "Персонаж" : "Предмет"}</p>
                    </div>
                    <div className="item-card-actions">
                      {row.kind === "character" ? (
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          disabled={busy || equipped}
                          onClick={() => void selectCharacter(row.id)}
                        >
                          {equipped ? "Выбран" : "Выбрать"}
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn-ghost btn-sm"
                            disabled={busy}
                            onClick={() => {
                              const item = items.find((i) => i.id === row.id);
                              if (item) {
                                tryOnItem(item);
                              }
                            }}
                          >
                            Примерка
                          </button>
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            disabled={busy || equipped}
                            onClick={() => void equip(row.id)}
                          >
                            {equipped ? "Надето" : "Надеть"}
                          </button>
                          {equipped && slot ? (
                            <button
                              type="button"
                              className="btn-ghost btn-sm"
                              disabled={busy}
                              onClick={() => void unequipSlot(slot)}
                            >
                              Снять
                            </button>
                          ) : null}
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
            {wardrobeRows.length === 0 ? (
              <p className="subtitle">Пока пусто — пройдите уровни или купите снаряжение.</p>
            ) : null}
          </>
        ) : null}

        <button
          type="button"
          className="btn-secondary btn-block"
          onClick={onBack}
          style={{ marginTop: "1rem" }}
        >
          На главную
        </button>
      </section>
    </AppShell>
  );
}