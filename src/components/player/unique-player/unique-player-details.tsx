import { UniquePlayerFixture } from "@/components/player/unique-player/unique-player-fixture";
import { UniquePlayerHistory } from "@/components/player/unique-player/unique-player-history";
import { UniquePlayerOverviewPanel } from "@/components/player/unique-player/unique-player-overview-panel";
import { UniquePlayerOwnership } from "@/components/player/unique-player/unique-player-ownership";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  ElementSummaryFixture,
  ElementSummaryUpcomingFixture,
  LeagueEntryEventHistory,
  LiveElementStats,
} from "@/utils/type";

export function UniquePlayerDetails({
  associated,
  dropped,
  fullHistory,
  gameweek,
  live,
  recentHistory,
  fixtures,
  teamId,
}: {
  associated: LeagueEntryEventHistory[];
  dropped: LeagueEntryEventHistory[];
  fullHistory: ElementSummaryFixture[];
  gameweek?: number;
  live: LiveElementStats;
  recentHistory: ElementSummaryFixture[];
  fixtures: ElementSummaryUpcomingFixture[];
  teamId: number;
}) {
  return (
    <Tabs defaultValue="overview" className="mt-3 gap-3">
      <TabsList
        aria-label="Player card sections"
        className="sticky top-2 z-[5] grid h-auto w-full grid-cols-4 gap-[3px] rounded-[14px] border border-border bg-muted/90 p-1 shadow-sm backdrop-blur"
      >
        <TabsTrigger
          value="overview"
          className="min-h-8 rounded-[10px] px-[1px] py-[5px] text-[9px] font-semibold"
        >
          Overview
        </TabsTrigger>
        <TabsTrigger
          value="manager"
          className="min-h-8 rounded-[10px] px-[1px] py-[5px] text-[9px] font-semibold"
        >
          Manager
        </TabsTrigger>
        <TabsTrigger
          value="history"
          className="min-h-8 rounded-[10px] px-[1px] py-[5px] text-[9px] font-semibold"
        >
          History
        </TabsTrigger>
        <TabsTrigger
          value="fixtures"
          className="min-h-8 rounded-[10px] px-[1px] py-[5px] text-[9px] font-semibold"
        >
          Fixtures
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="min-w-0 outline-none">
        <UniquePlayerOverviewPanel
          fixtures={fixtures}
          gameweek={gameweek}
          history={recentHistory}
          live={live}
          teamId={teamId}
        />
      </TabsContent>
      <TabsContent value="manager" className="min-w-0 outline-none">
        <UniquePlayerOwnership associated={associated} dropped={dropped} />
      </TabsContent>
      <TabsContent value="history" className="min-w-0 outline-none">
        <UniquePlayerHistory history={fullHistory} />
      </TabsContent>
      <TabsContent value="fixtures" className="min-w-0 outline-none">
        <UniquePlayerFixture fixtures={fixtures} history={fullHistory} />
      </TabsContent>
    </Tabs>
  );
}
