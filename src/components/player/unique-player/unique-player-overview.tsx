import { Card } from "@/components/ui/card";
import { cn } from "@/libs/shadcn/utils";
import type { UniquePlayer as UniquePlayerData } from "@/utils/type";

type Player = UniquePlayerData["player"];

export function UniquePlayerOverview({ player }: { player: Player }) {
  const statistics = [
    {
      label: "Price",
      value: `£${(player.now_cost / 10).toFixed(1)}`,
      unit: "m",
    },
    { label: "Form", value: player.form },
    {
      label: "Points",
      value: player.total_points.toString(),
      unit: "pts",
    },
    {
      label: "Selected",
      value: player.selected_by_percent,
      unit: "%",
    },
    {
      label: "Captained",
      value: player.captain_count.toString(),
    },
  ];

  return (
    <Card
      role="group"
      aria-label="Player season statistics"
      className="mt-[10px] grid grid-cols-5 gap-0 rounded-[16px] border border-border px-[2px] py-3 shadow-none"
    >
      {statistics.map((statistic, index) => (
        <div
          key={statistic.label}
          className={cn(
            "flex min-w-0 flex-col items-center gap-[5px] px-[2px] text-center",
            index > 0 && "border-l border-border",
          )}
        >
          <span className="truncate text-[8px] font-bold uppercase tracking-[0.11em] text-muted-foreground">
            {statistic.label}
          </span>
          <strong className="truncate text-[13px] font-bold leading-none tracking-[-0.035em] tabular-nums">
            {statistic.value}
            {statistic.unit && (
              <small className="ml-0.5 text-[9px] font-semibold tracking-normal text-muted-foreground">
                {statistic.unit}
              </small>
            )}
          </strong>
        </div>
      ))}
    </Card>
  );
}
