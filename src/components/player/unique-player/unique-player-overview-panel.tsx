import { UniquePlayerFixture } from "@/components/player/unique-player/unique-player-fixture";
import { UniquePlayerLive } from "@/components/player/unique-player/unique-player-live";
import type {
  ElementSummaryFixture,
  ElementSummaryUpcomingFixture,
  LiveElementStats,
} from "@/utils/type";

export function UniquePlayerOverviewPanel({
  fixtures,
  gameweek,
  history,
  live,
  teamId,
}: {
  fixtures: ElementSummaryUpcomingFixture[];
  gameweek?: number;
  history: ElementSummaryFixture[];
  live: LiveElementStats;
  teamId: number;
}) {
  return (
    <div className="space-y-[18px]">
      <UniquePlayerLive
        fixtures={fixtures}
        gameweek={gameweek}
        live={live}
        teamId={teamId}
      />
      <UniquePlayerFixture
        fixtures={fixtures}
        history={history}
        compact
      />
    </div>
  );
}
