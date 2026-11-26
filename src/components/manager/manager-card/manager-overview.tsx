import type { LeagueEntryEventHistory, TeamPlayer } from "@/utils/type";
import {
  LayoutGrid,
  Trophy,
  Users,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";

function ManagerMetric({
  icon: Icon,
  value,
  label,
}: {
  icon: LucideIcon;
  value: string;
  label: string;
}) {
  return (
    <div className="flex min-w-0 flex-col rounded-[13px] bg-fpl-chip-background px-2 py-2 text-fpl-chip-foreground">
      <Icon
        aria-hidden="true"
        className="mb-1.5 size-3.5 text-fpl-lime"
        strokeWidth={2}
      />
      <span className="truncate text-base font-bold leading-5">{value}</span>
      <span className="mt-0.5 truncate text-[8px] font-semibold tracking-[0.11em] text-fpl-chip-muted">
        {label}
      </span>
    </div>
  );
}

function getFormation(players: TeamPlayer[]): string {
  const starters = players.filter((player) => player.pick.position <= 11);

  return [2, 3, 4]
    .map(
      (elementType) =>
        starters.filter((player) => player.element_type === elementType).length,
    )
    .join("-");
}

function getAverageOwnership(players: TeamPlayer[]): string {
  if (players.length === 0) {
    return "0.0";
  }

  const ownershipTotal = players.reduce(
    (total, player) =>
      total + (Number.parseFloat(player.selected_by_percent) || 0),
    0,
  );

  return (ownershipTotal / players.length).toFixed(1);
}

export function ManagerOverview({
  manager,
  players,
}: {
  manager: LeagueEntryEventHistory;
  players: TeamPlayer[];
}) {
  const [firstName, ...remainingName] = manager.player_name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const lastName = remainingName.length
    ? remainingName.join(" ")
    : firstName || "Manager";
  const givenName = remainingName.length ? firstName : "";

  const metrics = [
    {
      icon: Trophy,
      value: manager.entry_event_history_total_points.toString(),
      label: "POINTS",
    },
    {
      icon: Zap,
      value: manager.entry_event_history_points.toString(),
      label: "GWP",
    },
    {
      icon: Wallet,
      value: `£${(manager.value / 10).toFixed(1)}`,
      label: "VALUE",
    },
    { icon: LayoutGrid, value: getFormation(players), label: "SHAPE" },
    {
      icon: Users,
      value: `${getAverageOwnership(players)}%`,
      label: "AVG OWN",
    },
  ];

  return (
    <section className="rounded-[22px] bg-fpl-lime p-4 text-fpl-hero-foreground">
      <div className="flex items-stretch justify-between gap-3">
        <div className="min-w-0 flex-1 self-center">
          <p className="truncate text-[10px] font-bold uppercase tracking-[0.16em]">
            Manager · Gameweek {manager.event}
          </p>
          {givenName && (
            <p className="mt-4 truncate text-[19px] font-medium leading-6">
              {givenName}
            </p>
          )}
          <h2 className="break-words text-[clamp(2.5rem,12vw,3.375rem)] font-bold uppercase leading-[0.95] tracking-[-0.035em]">
            {lastName}
          </h2>
          <p className="mt-3 inline-flex max-w-full rounded-full bg-fpl-chip-background px-3 py-1.5 text-[11px] font-bold text-fpl-lime">
            <span className="truncate">{manager.entry_name}</span>
          </p>
        </div>

        <div className="flex w-[104px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[18px] bg-fpl-chip-background text-fpl-chip-foreground">
          <span className="text-[40px] font-bold leading-[1.05] tracking-[-0.04em] text-fpl-lime">
            #{manager.league_entry_rank}
          </span>
          <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-fpl-chip-muted">
            League rank
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-5 gap-1.5">
        {metrics.map((metric) => (
          <ManagerMetric key={metric.label} {...metric} />
        ))}
      </div>
    </section>
  );
}
