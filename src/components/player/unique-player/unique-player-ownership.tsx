import { UniquePlayerDetailLabel } from "@/components/player/unique-player/unique-player-detail-label";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { LeagueEntryEventHistory } from "@/utils/type";

function ManagerList({
  title,
  managers,
}: {
  title: string;
  managers: LeagueEntryEventHistory[];
}) {
  return (
    <section>
      <h4 className="mb-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.16em] text-fpl-muted">
        <span>
          {title} · {managers.length}
        </span>
      </h4>
      <ScrollArea className="h-57.5 rounded-md">
        <div className="divide-y">
          {managers.length > 0 ? (
            managers.map((manager) => (
              <ManagerRow key={manager.entry} manager={manager} />
            ))
          ) : (
            <p className="border-t border-fpl-line py-3 text-sm text-fpl-muted">
              No managers in this group.
            </p>
          )}
        </div>
      </ScrollArea>
    </section>
  );
}

function ManagerRow({ manager }: { manager: LeagueEntryEventHistory }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 bg-fpl-tile px-2 py-2">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-fpl-ink">
          <span className="mr-1 font-medium text-fpl-muted">
            #{manager.league_entry_rank}
          </span>
          {manager.entry_name}
        </p>
        <p className="mt-0.5 truncate text-xs text-fpl-muted">
          {manager.player_name}
        </p>
      </div>
      <div className="text-right">
        <p className="text-[15px] font-bold leading-5 text-fpl-ink">
          {manager.total_points} P
        </p>
        <p className="text-xs text-fpl-muted">{manager.points} GWP</p>
      </div>
    </div>
  );
}

export function UniquePlayerOwnership({
  associated,
  dropped,
}: {
  associated: LeagueEntryEventHistory[];
  dropped: LeagueEntryEventHistory[];
}) {
  return (
    <AccordionItem
      value="ownership"
      className="border-0 border-t border-fpl-line"
    >
      <AccordionTrigger className="gap-3 px-0 py-4 hover:no-underline">
        <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,0.85fr)_minmax(0,1.8fr)] items-center gap-3">
          <UniquePlayerDetailLabel title="Ownership" subtitle="In my league" />
          <span className="min-w-0">
            <span aria-hidden="true" className="flex h-3 gap-1">
              <span
                className="min-w-0 rounded-full border border-fpl-bar bg-fpl-lime"
                style={{ flex: associated.length }}
              />
              <span
                className="min-w-0 rounded-full bg-fpl-bar"
                style={{ flex: dropped.length }}
              />
            </span>
            <span className="mt-1.5 flex justify-between gap-2 text-[11px] font-semibold leading-4">
              <span className="truncate text-fpl-ink">
                {associated.length} picked
              </span>
              <span className="truncate text-fpl-muted">
                {dropped.length} dropped
              </span>
            </span>
          </span>
        </span>
      </AccordionTrigger>

      <AccordionContent className="px-0 pb-4">
        <div className="space-y-4">
          <ManagerList title="Picked" managers={associated} />
          <ManagerList title="Dropped" managers={dropped} />
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
