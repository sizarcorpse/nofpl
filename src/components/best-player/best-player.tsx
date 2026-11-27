import { PlayerDetails } from "@/components/best-player/best-player-details";
import BestPlayerPriceChanges from "@/components/best-player/best-player-price-changes";
import BestPlayerRecommendations from "@/components/best-player/best-player-recommendations";
import BestPlayerSectionNav from "@/components/best-player/best-player-section-nav";
import {
  ProjectionTable,
  ShortlistTable,
} from "@/components/best-player/best-player-tables";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PlayerAnalysis } from "@/features/fpl/use-cases/best-player";
import { getBestPlayerDashboardDataUseCase } from "@/features/fpl/use-cases/best-player";
import { formatUtc } from "./best-player-shared";

export default async function BestPlayer() {
  const data = await getBestPlayerDashboardDataUseCase();
  const reportsById = new Map<number, PlayerAnalysis>(
    data.reports.map((report): [number, PlayerAnalysis] => [
      report.player.id,
      report,
    ]),
  );
  const reportCount = data.reports.length;

  return (
    <section className="w-full space-y-4" aria-labelledby="best-player-title">
      <Card className="w-full gap-0 rounded-[1.15rem] border border-border bg-card px-3 py-3 text-card-foreground shadow-sm">
        <CardHeader className="flex flex-row items-start justify-between gap-3 rounded-[20px] border border-border bg-muted/40 px-[14px] py-[13px]">
          <div className="min-w-0">
            <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-primary">
              Fantasy Premier League · 2026/27 player analysis
            </p>
            <CardTitle
              id="best-player-title"
              className="mt-1 scroll-mt-20 text-xl font-bold tracking-tight"
            >
              Best player picks
            </CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              {data.nextEvent
                ? `Gameweek ${data.nextEvent.id} · deadline ${formatUtc(data.nextEvent.deadline_time)}`
                : "No upcoming gameweek is marked is_next by the official API."}
            </p>
          </div>
        </CardHeader>
      </Card>

      {data.nextEvent ? (
        <>
          <BestPlayerSectionNav />

          <div id="shortlist" className="scroll-mt-20">
            <ShortlistTable data={data} reportsById={reportsById} />
          </div>
          <div id="projections" className="scroll-mt-20">
            <ProjectionTable data={data} reportsById={reportsById} />
          </div>
          <div id="recommendations" className="scroll-mt-20">
            <BestPlayerRecommendations data={data} reports={data.reports} />
          </div>
          <div id="price-watch" className="scroll-mt-20">
            <BestPlayerPriceChanges data={data} />
          </div>
          <div id="player-details" className="scroll-mt-20">
            <PlayerDetails data={data} reports={data.reports} />
          </div>
        </>
      ) : (
        <Card className="w-full rounded-[1.15rem] border border-border bg-card p-4">
          <p className="text-sm font-semibold">No next gameweek available.</p>
          <p className="mt-1 text-xs text-muted-foreground">
            No player detail requests were made because the bootstrap did not
            identify an event with is_next: true.
          </p>
        </Card>
      )}
    </section>
  );
}
