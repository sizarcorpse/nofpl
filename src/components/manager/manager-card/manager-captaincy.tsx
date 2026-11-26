import { ManagerPlayerAvatar } from "@/components/manager/manager-card/manager-player";
import type { TeamPlayer } from "@/utils/type";

function CaptaincyPlayer({
  player,
  role,
  badge,
}: {
  player?: TeamPlayer;
  role: string;
  badge: "C" | "V";
}) {
  if (!player) {
    return (
      <p className="text-xs text-fpl-surface-muted">
        No {role.toLowerCase()} selected.
      </p>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <ManagerPlayerAvatar player={player} badge={badge} />
      <div className="min-w-0">
        <p className="truncate text-[13px] font-semibold text-fpl-surface-foreground">
          {player.first_name} {player.second_name}
        </p>
        <p className="truncate text-[11px] text-fpl-surface-muted">
          {role} · {player.selected_by_percent}%
        </p>
      </div>
    </div>
  );
}

export function ManagerCaptaincy({ players }: { players: TeamPlayer[] }) {
  const captain = players.find((player) => player.pick.is_captain);
  const viceCaptain = players.find((player) => player.pick.is_vice_captain);

  return (
    <section className="rounded-[18px] bg-fpl-surface px-3.5 py-3 text-fpl-surface-foreground">
      <h3 className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-fpl-surface-muted">
        Captaincy
      </h3>
      <div className="grid grid-cols-2 gap-2.5">
        <CaptaincyPlayer player={captain} role="Captain" badge="C" />
        <CaptaincyPlayer player={viceCaptain} role="Vice" badge="V" />
      </div>
    </section>
  );
}
