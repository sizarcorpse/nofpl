import { UniquePlayerManagerRow } from "@/components/player/unique-player/unique-player-manager-row";
import { UniquePlayerDetailLabel } from "@/components/player/unique-player/unique-player-detail-label";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { LeagueEntryEventHistory } from "@/utils/type";

export function UniquePlayerManagerGroup({
  title,
  action,
  managers,
}: {
  title: string;
  action: "picked" | "dropped";
  managers: LeagueEntryEventHistory[];
}) {
  return (
    <section className="space-y-[10px]">
      <div className="flex items-end justify-between gap-2 px-[2px]">
        <UniquePlayerDetailLabel title={title} subtitle="League activity" />
        <Badge
          variant="secondary"
          className="shrink-0 px-2 py-1 text-[9px] font-bold"
        >
          {managers.length}
        </Badge>
      </div>
      <Card className="gap-0 overflow-hidden rounded-[14px] border border-border p-0 shadow-none">
        {managers.length > 0 ? (
          <ScrollArea
            className="w-full rounded-md"
            style={{ height: Math.min(managers.length * 51, 230) }}
          >
            <ol aria-label={title} className="m-0 list-none px-3">
              {managers.map((manager) => (
                <UniquePlayerManagerRow key={manager.entry} manager={manager} />
              ))}
            </ol>
          </ScrollArea>
        ) : (
          <p className="px-3 py-3 text-[8px] text-muted-foreground">
            No managers in this group.
          </p>
        )}
        <div className="flex justify-between gap-2 border-t border-border px-3 py-[10px] text-[8px] text-muted-foreground">
          <span>
            <strong className="text-foreground">{managers.length}</strong>{" "}
            {managers.length === 1 ? "manager" : "managers"} {action}
          </span>
          <span className="shrink-0">This gameweek</span>
        </div>
      </Card>
    </section>
  );
}
