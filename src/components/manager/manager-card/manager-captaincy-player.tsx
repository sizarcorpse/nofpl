import { ManagerPlayerAvatar } from "@/components/manager/manager-card/manager-player-avatar";
import type { TeamPlayer } from "@/utils/type";

export function ManagerCaptaincyPlayer({
  player,
  role,
  badge,
}: {
  player?: TeamPlayer;
  role: "Captain" | "Vice";
  badge: "C" | "V";
}) {
  if (!player) {
    return (
      <p className="text-[8px] text-muted-foreground">
        No {role.toLowerCase()} selected.
      </p>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-[7px]">
      <ManagerPlayerAvatar player={player} badge={badge} />
      <div className="flex min-w-0 flex-col gap-[3px]">
        <p className="truncate text-[9px] font-[750] text-card-foreground">
          {player.first_name} {player.second_name}
        </p>
        <p className="truncate text-[8px] text-muted-foreground">
          {role} · {player.selected_by_percent}%
        </p>
      </div>
    </div>
  );
}
