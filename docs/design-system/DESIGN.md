# Мир Квизов — Design System

Визуальный язык: **интеллектуальные экспедиции** (teal / sand), не neon-arcade и не purple-glow default.

Источник токенов в коде: `packages/quiz-ui/styles.css`. Web и Telegram Mini App делят один файл стилей.

## Токены

| Роль | CSS variable | Значение (ориентир) |
|---|---|---|
| Canvas / paper | `--canvas`, `--background` | тёплый eggshell / `#f7f4ef` |
| Ink | `--ink`, `--on-surface` | `#1c2430` |
| Accent (teal) | `--accent`, `--primary` | `#2f6f6a` / `#0f5652` |
| Sand | `--sand`, `--secondary` | `#c4a574` / `#735a30` |
| OK / danger | `--ok`, `--danger` | зелёный / терракотовый |
| Radius | `--radius-sm` … `--radius-xl` | 0.5–1.5rem |
| Shadow | `--shadow-1`, `--shadow-2` | мягкие, без glow |

Не использовать: purple-on-white градиенты, dark-default оболочки, multi-layer neon glow, emoji как основной визуальный язык.

## Типографика

- Display / brand: **Plus Jakarta Sans** (`--font-display`)
- Body: Inter / Segoe как fallback (`--font-body`)
- Иконки: Material Symbols Outlined (`.ms`)

Иерархия экрана: eyebrow → brand / H1 → один короткий subtitle → CTA.

## Компоненты

### Buttons
- `.btn` / `.btn-primary` — главный CTA
- `.btn-secondary` — вторичный
- `.btn-ghost` — низкий приоритет
- `.btn-block` — на всю ширину
- `.btn-sm` — компактные действия в карточках

### Tabs
- `.shop-main-tabs` — верхний уровень магазина (Персонажи / Одежда / …)
- `.category-tabs` / `.category-tab` — категории одежды
- Active: `.is-active`

### Bento / sections
- Один job на секцию: заголовок + одна supporting sentence
- Избегать «дашборд-шума» на первом viewport меню

### Avatar
- `.avatar` + sizes `.avatar-sm|md|lg`
- Figure: `.avatar-figure` с `data-character`, `data-hat|glasses|shirt|…`
- Слои: head / torso / sweater / legs / feet / hat / glasses / accessory
- Игроку показываем русские названия (`resolveCatalogTitle`), сырые id — только в `title`/`aria`

### Item card
- `.item-card` + `data-visual={visualKey}`
- `.item-card-art` — цветовой / градиентный превью-свитч
- Состояния: `.is-owned`, `.is-equipped`, `.is-locked`

### Loot
- `.loot-reveal` — блок «Получено»
- `.loot-chip` — одна награда (очки / деньги / вещь / персонаж)
- Анимация появления 2–3 осмысленных motion на Result / Leaders / Shop try-on

## Редкость (rarity)

| Rarity | Класс | Цвет-ориентир |
|---|---|---|
| common | `.rarity-common` / `.rarity-badge` | muted sand-gray |
| uncommon | `.rarity-uncommon` | teal soft |
| rare | `.rarity-rare` | deep teal |
| epic | `.rarity-epic` | amber / sand-deep |
| legendary | `.rarity-legendary` | gold laurel |

Бейдж всегда рядом с названием предмета/персонажа — не вместо превью.

## States

| State | Правило |
|---|---|
| locked | Championship / loot-only: нельзя купить; показать «лок» + источник |
| owned | CTA «надеть» / «выбрать»; повторная покупка уникального — запрещена |
| equipped | CTA «снять» (unequip); бейдж «надето» |
| try-on | Клик по owned сразу примеряет на live `AvatarView`; unowned — «купить» |

## Экраны (кратко)

1. **Menu** — hero бренда «Мир Квизов», traveler-card с активным персонажем, режимы без визуального шума  
2. **Map** — маршрут; detail узла с реальными наградами (`previewSingleLevelRewards`)  
3. **Play** — вопрос + timer; компактный аватар  
4. **Result** — celebrate + loot reveal + CTA  
5. **Online / Party / Championship** — AppShell chrome, аватары, loot на result  
6. **Shop / Wardrobe** — превью, вкладки, rarity, buy / equip / unequip / select-character  
7. **Account** — персонаж, слоты, инвентарь summary, валюты  
8. **Settings** — язык / звук  
9. **Leaders** — рейтинг с аватарами персонажей  

## Паритет

Любые UI-правки сначала в `packages/quiz-ui/styles.css` и одинаковых screen-паттернах `apps/web` ↔ `apps/telegram-miniapp`. Бизнес-логика — только в `game-core` + bot-server, не в React.
