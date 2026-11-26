import { UniquePlayerDetailLabel } from "@/components/player/unique-player/unique-player-detail-label";
import { UniquePlayerManagerGroup } from "@/components/player/unique-player/unique-player-manager-group";
import type { LeagueEntryEventHistory } from "@/utils/type";

export function UniquePlayerOwnership({
  associated,
  dropped,
}: {
  associated: LeagueEntryEventHistory[];
  dropped: LeagueEntryEventHistory[];
}) {
  return (
    <section className="min-w-0">
      <div className="space-y-4">
        <UniquePlayerManagerGroup
          title="Picked by managers"
          action="picked"
          managers={associated}
        />
        <UniquePlayerManagerGroup
          title="Dropped by managers"
          action="dropped"
          managers={dropped}
        />
      </div>
    </section>
  );
}
