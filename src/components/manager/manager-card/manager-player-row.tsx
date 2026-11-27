import { ManagerPlayerAvatar } from "@/components/manager/manager-card/manager-player-avatar";
import { TEAMS } from "@/utils/data";
import type { TeamPlayer } from "@/utils/type";

const POSITION_SHORT_NAME: Record<number, string> = {
  1: "GK",
  2: "DEF",
  3: "MID",
  4: "FWD",
};

export function ManagerPlayerRow({
  player,
  showPosition = false,
}: {
  player: TeamPlayer;
  showPosition?: boolean;
}) {
  const team = TEAMS[player.team];
  const positionName = POSITION_SHORT_NAME[player.element_type];

  return (
    <li className="grid min-h-[61px] grid-cols-[39px_minmax(0,1fr)_auto] items-center gap-2 border-b border-border/80 py-[7px] last:border-0">
      <ManagerPlayerAvatar
        player={player}
        size="row"
        badge={
          player.pick.is_captain
            ? "C"
            : player.pick.is_vice_captain
              ? "V"
              : undefined
        }
      />

      <span className="flex min-w-0 flex-col gap-[3px]">
        <span className="truncate text-[11px] font-[720] tracking-[-0.015em] text-card-foreground">
          {player.first_name} {player.second_name}
        </span>
        <span className="flex min-w-0 items-center gap-[5px] overflow-hidden whitespace-nowrap text-[8px] text-muted-foreground">
          <span
            aria-hidden="true"
            className="size-[6px] shrink-0 rounded-full ring-1 ring-border"
            style={{
              backgroundColor: team?.color_code ?? "var(--muted-foreground)",
            }}
          />
          {showPosition && positionName && (
            <span className="shrink-0">{positionName} ·</span>
          )}
          <span className="truncate">{team?.name ?? "Unknown club"}</span>
        </span>
      </span>

      <span className="flex shrink-0 flex-col items-end gap-[3px] pl-[3px] text-right">
        <span className="text-[11px] font-[780] tracking-[-0.025em] tabular-nums text-card-foreground">
          £{(player.now_cost / 10).toFixed(1)}
        </span>
        <span className="whitespace-nowrap text-[8px] tabular-nums text-muted-foreground">
          {player.total_points} pts · {player.selected_by_percent}%
        </span>
      </span>
    </li>
  );
}
