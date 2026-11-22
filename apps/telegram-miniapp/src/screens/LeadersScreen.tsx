import { useEffect, useState } from "react";
import type { LeaderboardEntryDto, LeadersApiClient } from "@mir-games/adapters-telegram";
import { createDefaultAvatar } from "@mir-games/game-core";
import { AvatarView } from "../components/AvatarView";

type Props = {
  leadersApi: LeadersApiClient;
  onBack: () => void;
};

export function LeadersScreen({ leadersApi, onBack }: Props) {
  const [entries, setEntries] = useState<LeaderboardEntryDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void leadersApi
      .list(30)
      .then(setEntries)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : String(err));
      });
  }, [leadersApi]);

  return (
    <section className="screen leaders-screen">
      <button type="button" className="link-back" onClick={onBack}>
        ← Меню
      </button>
      <header className="brand-header">
        <p className="eyebrow">
          <span className="ms">trophy</span>
          Рейтинг экспедиций
        </p>
        <h1>Лидеры</h1>
        <p className="subtitle">Онлайн-рейтинг с сервера. Аватары — активный персонаж игрока.</p>
      </header>
      {error ? <p className="error-banner">{error}</p> : null}
      {entries.length === 0 && !error ? <p className="subtitle">Нет записей.</p> : null}
      <ol className="leaders-list">
        {entries.map((e, idx) => (
          <li key={e.playerId} className="leaders-row">
            <span className="leaders-rank">#{idx + 1}</span>
            <AvatarView
              loadout={e.avatar ?? createDefaultAvatar()}
              size="sm"
              label={e.displayName ?? e.playerId}
            />
            <div className="leaders-meta">
              <strong>{e.displayName ?? e.playerId}</strong>
              <p className="muted">
                рейтинг {e.onlineRating} · очки {e.totalPoints} · уровней {e.levelsCompleted}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <button type="button" className="btn-secondary btn-block" onClick={onBack}>
        На главную
      </button>
    </section>
  );
}
