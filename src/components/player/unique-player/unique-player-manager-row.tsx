import type { LeagueEntryEventHistory } from "@/utils/type";

export function UniquePlayerManagerRow({
  manager,
}: {
  manager: LeagueEntryEventHistory;
}) {
  return (
    <li className="grid min-h-[51px] grid-cols-[27px_minmax(0,1fr)_auto] items-center gap-[9px] border-t border-border/70 first:border-t-0">
      <span className="text-[9px] font-bold tabular-nums text-muted-foreground">
        #{String(manager.league_entry_rank).padStart(2, "0")}
      </span>
      <span className="flex min-w-0 flex-col gap-[3px]">
        <strong className="truncate text-[10px] font-semibold">
          {manager.entry_name}
        </strong>
        <span className="truncate text-[8px] text-muted-foreground">
          {manager.player_name}
        </span>
      </span>
      <span className="flex flex-col items-end gap-[3px] text-right">
        <strong className="text-[10px] font-bold tabular-nums">
          {manager.total_points}
          <small className="ml-1 text-[8px] font-semibold text-muted-foreground">
            PTS
          </small>
        </strong>
        <span className="text-[8px] text-muted-foreground">
          {manager.points} GW PTS
        </span>
      </span>
    </li>
  );
}
