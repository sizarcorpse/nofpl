import type { TeamPlayer } from "@/utils/type";

export function ManagerSquadHeading({
  event,
  players,
}: {
  event: number;
  players: TeamPlayer[];
}) {
  const starters = players.filter(
    (player) => player.pick.position <= 11,
  ).length;
  const bench = players.length - starters;

  return (
    <div className="mt-[17px] mb-2 flex items-end justify-between gap-2 px-[2px]">
      <div className="min-w-0">
        <p className="text-[8px] font-extrabold uppercase tracking-[0.15em] text-muted-foreground">
          Gameweek {event}
        </p>
        <h2 className="mt-[3px] text-[14px] font-bold tracking-[-0.04em] text-card-foreground">
          Starting squad &amp; bench
        </h2>
      </div>
      <span className="shrink-0 text-right text-[8px] text-muted-foreground">
        {starters} starters · {bench} bench shown
      </span>
    </div>
  );
}
