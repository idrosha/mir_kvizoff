import type { PartyRoomPublicDto } from "@mir-games/adapters-telegram";
import { AppShell, type NavTab } from "../components/AppShell";
import { AvatarView } from "../components/AvatarView";
import { LootReveal } from "../components/LootReveal";

type Props = {
  room: PartyRoomPublicDto;
  totalPoints?: number;
  onAgain: () => void;
  onMenu: () => void;
  onNavigate?: (tab: NavTab) => void;
};

export function PartyResultScreen({
  room,
  totalPoints = 0,
  onAgain,
  onMenu,
  onNavigate,
}: Props) {
  return (
    <AppShell
      title="Итоги комнаты"
      coins={totalPoints}
      active="menu"
      onNavigate={onNavigate}
      hideNav={!onNavigate}
    >
      <section className="screen result-screen party-result">
        <h1>Итоги комнаты</h1>
        <p className="subtitle">{room.title}</p>

        <LootReveal rewards={room.rewards} heading="Получено" />

        <ol className="party-leaderboard">
          {room.leaderboard.map((p, idx) => (
            <li key={p.playerId} className="party-leaderboard-row">
              <span className="party-rank">#{idx + 1}</span>
              <AvatarView loadout={p.avatar} size="sm" label="" />
              <span className="party-name">{p.displayName ?? p.playerId}</span>
              <strong className="party-score">{p.score}</strong>
            </li>
          ))}
        </ol>

        <div className="actions" style={{ display: "grid", gap: "0.5rem" }}>
          <button type="button" className="btn" onClick={onAgain}>
            К комнатам
          </button>
          <button type="button" className="btn-secondary" onClick={onMenu}>
            В меню
          </button>
        </div>
      </section>
    </AppShell>
  );
}