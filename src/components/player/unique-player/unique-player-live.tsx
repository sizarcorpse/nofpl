import type { LiveElementStats } from "@/utils/type";
import { TEAMS } from "@/utils/data";
import { UniquePlayerTeamCrest } from "@/components/player/unique-player/unique-player-team-crest";
import type { ElementSummaryUpcomingFixture } from "@/utils/type";

const LIVE_COLUMNS = [
  { key: "minutes", label: "MIN", title: "Minutes played" },
  { key: "goals_scored", label: "GOALS", title: "Goals" },
  { key: "assists", label: "ASSISTS", title: "Assists" },
  { key: "bonus", label: "BONUS", title: "Bonus" },
  { key: "bps", label: "BPS", title: "Bonus points system" },
  { key: "clean_sheets", label: "CS", title: "Clean sheets" },
  {
    key: "defensive_contribution",
    label: "DC",
    title: "Defensive contribution",
  },
] as const satisfies ReadonlyArray<{
  key: keyof LiveElementStats;
  label: string;
  title: string;
}>;

export function UniquePlayerLive({
  live,
  gameweek,
  teamId,
  fixtures,
}: {
  live: LiveElementStats;
  gameweek?: number;
  teamId: number;
  fixtures: ElementSummaryUpcomingFixture[];
}) {
  const liveFixture = fixtures.find(
    (fixture) =>
      !fixture.finished &&
      fixture.minutes > 0 &&
      fixture.team_h_score !== null &&
      fixture.team_a_score !== null &&
      (gameweek === undefined || fixture.event === gameweek),
  );
  const playerTeam = TEAMS[teamId];
  const livePoints =
    live.total_points > 0 ? `+${live.total_points}` : live.total_points;

  return (
    <section
      aria-label={`Live statistics${gameweek ? ` for gameweek ${gameweek}` : ""}`}
      className="rounded-[18px] border border-primary/20 bg-card px-[13px] py-[13px] text-card-foreground"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-[7px] text-[11px] font-bold tracking-[-0.01em]">
          <span
            aria-hidden="true"
            className="size-[7px] rounded-full bg-primary"
          />
          {liveFixture ? "Live match" : "Gameweek stats"}
        </h3>
        {gameweek !== undefined && (
          <span className="text-[9px] font-semibold text-muted-foreground">
            GW {gameweek}
          </span>
        )}
      </div>

      {liveFixture ? (
        <div className="mt-3 grid grid-cols-[42px_minmax(0,1fr)_42px_62px] items-center gap-[7px] text-center">
          <div className="flex flex-col items-center gap-1 text-[8px] font-bold tracking-[0.08em] text-muted-foreground">
            <UniquePlayerTeamCrest teamId={liveFixture.team_h} size={25} />
            <span>{TEAMS[liveFixture.team_h]?.short_name ?? "HOME"}</span>
          </div>
          <div
            aria-label={`${TEAMS[liveFixture.team_h]?.name ?? "Home team"} ${liveFixture.team_h_score}, ${TEAMS[liveFixture.team_a]?.name ?? "Away team"} ${liveFixture.team_a_score}`}
            className="flex items-center justify-center gap-[9px] text-[23px] font-extrabold tracking-[-0.05em] tabular-nums"
          >
            <strong>{liveFixture.team_h_score}</strong>
            <span className="text-[14px] font-medium text-muted-foreground">
              :
            </span>
            <strong>{liveFixture.team_a_score}</strong>
          </div>
          <div className="flex flex-col items-center gap-1 text-[8px] font-bold tracking-[0.08em] text-muted-foreground">
            <UniquePlayerTeamCrest teamId={liveFixture.team_a} size={25} />
            <span>{TEAMS[liveFixture.team_a]?.short_name ?? "AWAY"}</span>
          </div>
          <div className="flex flex-col items-end gap-px border-l border-border pl-2 text-right">
            <strong className="text-[18px] font-extrabold tracking-[-0.04em] text-primary">
              {livePoints}
            </strong>
            <small className="text-[8px] font-bold tracking-[0.1em] text-muted-foreground">
              LIVE PTS
            </small>
          </div>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_62px] items-center gap-[7px]">
          <div className="flex min-w-0 items-center gap-2">
            <UniquePlayerTeamCrest teamId={teamId} size={25} />
            <div className="flex min-w-0 flex-col gap-[3px]">
              <span className="truncate text-[8px] font-bold tracking-[0.08em] text-muted-foreground">
                {playerTeam?.short_name ?? "FPL"}
              </span>
              <span className="truncate text-[9px] text-muted-foreground">
                Gameweek performance
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-px border-l border-border pl-2 text-right">
            <strong className="text-[18px] font-extrabold tracking-[-0.04em] text-primary">
              {livePoints}
            </strong>
            <small className="text-[8px] font-bold tracking-[0.1em] text-muted-foreground">
              LIVE PTS
            </small>
          </div>
        </div>
      )}

      <dl className="mt-[11px] grid grid-cols-7">
        {LIVE_COLUMNS.map(({ key, label, title }) => (
          <div
            key={key}
            className="flex min-w-0 flex-col items-center gap-1 border-r border-border last:border-r-0"
            title={title}
          >
            <dt className="truncate text-[8px] font-bold tracking-[0.06em] text-muted-foreground">
              {label}
            </dt>
            <dd className="truncate text-[10px] font-bold leading-3 tabular-nums">
              {live[key]}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
