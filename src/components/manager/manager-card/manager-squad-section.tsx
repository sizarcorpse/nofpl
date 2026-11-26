import { ManagerPlayerAvatar } from "@/components/manager/manager-card/manager-player-avatar";
import { ManagerPlayerRow } from "@/components/manager/manager-card/manager-player-row";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { TeamPlayer } from "@/utils/type";

export interface ManagerSquadSectionData {
  value: "goalkeeper" | "defenders" | "midfielders" | "forwards" | "bench";
  title: string;
  players: TeamPlayer[];
  showPosition?: boolean;
}

export function ManagerSquadSection({
  section,
}: {
  section: ManagerSquadSectionData;
}) {
  const value = section.players.reduce(
    (total, player) => total + player.now_cost,
    0,
  );
  const points = section.players.reduce(
    (total, player) => total + player.total_points,
    0,
  );
  const playerCount = section.players.length;
  const playerLabel = `${playerCount} player${playerCount === 1 ? "" : "s"}`;

  return (
    <AccordionItem
      value={section.value}
      className="border-0 border-t border-border first:border-t-0"
    >
      <AccordionTrigger className="min-h-[69px] items-center gap-[7px] rounded-none px-[10px] py-[9px] hover:no-underline [&>svg]:size-[13px] [&>svg]:translate-y-0 [&>svg]:text-muted-foreground">
        <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto_37px] items-center gap-[7px]">
          <span className="flex min-w-0 flex-col gap-[3px]">
            <span className="truncate text-[11px] font-[720] tracking-[-0.02em] text-card-foreground">
              {section.title}
            </span>
            <span className="truncate text-[8px] text-muted-foreground">
              {playerLabel} · £{(value / 10).toFixed(1)}
            </span>
          </span>

          <span className="flex items-center pl-2">
            {section.players.slice(0, 4).map((player, index) => (
              <ManagerPlayerAvatar
                key={player.id}
                player={player}
                size="small"
                decorative
                className={index > 0 ? "-ml-[7px]" : ""}
              />
            ))}
          </span>

          <span className="flex min-w-[37px] flex-col items-end gap-px text-right">
            <span className="text-[17px] font-extrabold leading-none tracking-[-0.05em] tabular-nums text-card-foreground">
              {points}
            </span>
            <span className="text-[7px] font-extrabold tracking-[0.1em] text-muted-foreground">
              PTS
            </span>
          </span>
        </span>
      </AccordionTrigger>

      <AccordionContent className="py-0">
        <div className="border-t border-border px-[10px]">
          {section.players.length ? (
            <ul className="m-0 list-none p-0">
              {section.players.map((player) => (
                <ManagerPlayerRow
                  key={player.id}
                  player={player}
                  showPosition={section.showPosition}
                />
              ))}
            </ul>
          ) : (
            <p className="py-2 text-[8px] text-muted-foreground">
              No players in this section.
            </p>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
