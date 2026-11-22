import type { ChampionshipRunDto } from "@mir-games/adapters-telegram";
import type { RewardGrant } from "@mir-games/game-core";
import { AppShell, type NavTab } from "../components/AppShell";
import { AvatarView } from "../components/AvatarView";
import { LootReveal } from "../components/LootReveal";

type Props = {
  run: ChampionshipRunDto;
  rewards?: RewardGrant[];
  totalPoints?: number;
  onLobby: () => void;
  onMenu: () => void;
  onNavigate?: (tab: NavTab) => void;
};

export function ChampionshipResultScreen({
  run,
  rewards = [],
  totalPoints = 0,
  onLobby,
  onMenu,
  onNavigate,
}: Props) {
  return (
    <AppShell
      title="Чемпионат"
      coins={totalPoints}
      active="championship"
      onNavigate={onNavigate}
      hideNav={!onNavigate}
    >
      <section className="screen result-screen championship-result">
        <header className="brand-header">
          <p className="brand">Мир Квизов</p>
          <h1>Забег завершён</h1>
          <p className="subtitle">Очки чемпионата считает только сервер.</p>
        </header>

        <div className="championship-avatar-row">
          <AvatarView loadout={run.you.avatar} size="lg" label="Вы" />
        </div>

        <p className="result-score">{run.you.score}</p>
        <p className="subtitle">Период {run.periodKey}</p>

        <LootReveal rewards={rewards} heading="Получено" />

        <ul className="online-round-list">
          {run.roundThemes.map((theme, i) => (
            <li key={theme}>
              Раунд {i + 1}: {theme}
            </li>
          ))}
        </ul>

        <div className="actions">
          <button type="button" className="btn" onClick={onLobby}>
            К чемпионату
          </button>
          <button type="button" className="btn btn-ghost" onClick={onMenu}>
            В меню
          </button>
        </div>
      </section>
    </AppShell>
  );
}