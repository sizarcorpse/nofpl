import { ManagerCaptaincyPlayer } from "@/components/manager/manager-card/manager-captaincy-player";
import { Card } from "@/components/ui/card";
import type { TeamPlayer } from "@/utils/type";

export function ManagerCaptaincy({ players }: { players: TeamPlayer[] }) {
  const captain = players.find((player) => player.pick.is_captain);
  const viceCaptain = players.find((player) => player.pick.is_vice_captain);

  return (
    <Card className="mt-[10px] gap-0 rounded-[17px] border-border bg-card p-3 text-card-foreground">
      <h2 className="mb-[10px] text-[8px] font-extrabold uppercase tracking-[0.15em] text-muted-foreground">
        Captaincy
      </h2>
      <div className="grid grid-cols-2 gap-[9px]">
        <ManagerCaptaincyPlayer player={captain} role="Captain" badge="C" />
        <ManagerCaptaincyPlayer player={viceCaptain} role="Vice" badge="V" />
      </div>
    </Card>
  );
}
