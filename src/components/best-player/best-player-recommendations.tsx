import {
  formatNumber,
  likelyReason,
  numberValue,
  playerName,
  playerPriceProjection,
  positionName,
  SectionCard,
  teamName,
} from "@/components/best-player/best-player-shared";
import { RecommendationTable } from "@/components/best-player/best-player-tables";
import type {
  BestPlayerDashboardData,
  PlayerAnalysis,
} from "@/features/fpl/use-cases/best-player";

export default function BestPlayerRecommendations({
  data,
  reports,
}: {
  data: BestPlayerDashboardData;
  reports: PlayerAnalysis[];
}) {
  const activeReports = reports
    .filter(
      (report) =>
        report.nextFixtures.length > 0 && report.projection.likely !== null,
    )
    .sort(
      (left, right) =>
        (right.projection.likely ?? Number.NEGATIVE_INFINITY) -
        (left.projection.likely ?? Number.NEGATIVE_INFINITY),
    );
  const captainPool = activeReports.filter(
    (report) =>
      (report.availability.chanceOfPlaying === null ||
        report.availability.chanceOfPlaying > 75) &&
      report.availability.rotationRisk !== "High",
  );
  const captain = captainPool[0] ?? activeReports[0];
  const viceCaptain = activeReports.find(
    (report) => report.player.id !== captain?.player.id,
  );
  const budgets = activeReports
    .filter((report) => report.player.now_cost < 60)
    .slice(0, 5);
  const differentials = activeReports
    .filter((report) => {
      const ownership = numberValue(report.player.selected_by_percent);
      if (ownership === null || ownership >= 10) {
        return false;
      }

      if (report.position === "GKP") {
        return (
          report.positionStats.savesPerAppearance !== null &&
          report.positionStats.savesPerAppearance >= 3
        );
      }
      if (report.position === "DEF") {
        return (
          (report.recent5.xGI !== null && report.recent5.xGI >= 0.3) ||
          (report.positionStats.cleanSheetRate !== null &&
            report.positionStats.cleanSheetRate >= 0.4)
        );
      }
      return report.recent5.xGI !== null && report.recent5.xGI >= 0.5;
    })
    .slice(0, 5);
  const fallerIds = new Set(
    data.priceWatchPlayers
      .filter((player) => playerPriceProjection(player).change < 0)
      .map((player) => player.id),
  );
  const avoid = reports
    .map((report) => {
      const reasons: string[] = [];
      const status = report.availability.status.toLowerCase();

      if (status === "i" || status === "d") {
        reasons.push(`status ${report.availability.status}`);
      }
      if (
        report.availability.chanceOfPlaying !== null &&
        report.availability.chanceOfPlaying <= 50
      ) {
        reasons.push(
          `${report.availability.chanceOfPlaying}% chance of playing`,
        );
      }
      if (report.availability.rotationRisk === "High") {
        reasons.push(
          `recent start rate ${formatNumber(
            (report.availability.startProbability ?? 0) * 100,
            0,
          )}%`,
        );
      }
      if (report.fixtureDataAvailable && report.nextFixtures.length === 0) {
        reasons.push("blank gameweek");
      } else if (
        report.nextFixtures.length > 0 &&
        report.nextFixtures.every(
          (fixture) => fixture.difficulty !== null && fixture.difficulty >= 4,
        )
      ) {
        reasons.push("all next-GW fixtures have difficulty 4+");
      }
      if (report.projection.regression === "High points / low xGI") {
        reasons.push("high-points / low-xGI regression flag");
      }
      if (fallerIds.has(report.player.id)) {
        reasons.push("bootstrap projection flags a price fall");
      }

      return { report, reasons };
    })
    .filter(({ reasons }) => reasons.length > 0)
    .slice(0, 10);
  const recommendations = [
    ...activeReports.filter((report) => report.position === "GKP").slice(0, 3),
    ...activeReports.filter((report) => report.position === "DEF").slice(0, 5),
    ...activeReports.filter((report) => report.position === "MID").slice(0, 5),
    ...activeReports.filter((report) => report.position === "FWD").slice(0, 4),
  ];

  return (
    <>
      <SectionCard
        title="Ranked recommendations"
        description="Ranked by the next-gameweek likely projection after fixture, venue, availability, recent-start, and same-opponent adjustments. Each reason cites returned FPL data."
      >
        <div className="space-y-4">
          <RecommendationTable
            title="Top 3 goalkeepers"
            reports={recommendations.filter(
              (report) => report.position === "GKP",
            )}
            data={data}
          />
          <RecommendationTable
            title="Top 5 defenders"
            reports={recommendations.filter(
              (report) => report.position === "DEF",
            )}
            data={data}
          />
          <RecommendationTable
            title="Top 5 midfielders"
            reports={recommendations.filter(
              (report) => report.position === "MID",
            )}
            data={data}
          />
          <RecommendationTable
            title="Top 4 forwards"
            reports={recommendations.filter(
              (report) => report.position === "FWD",
            )}
            data={data}
          />
          <RecommendationTable
            title="Top 11 overall"
            reports={activeReports.slice(0, 11)}
            data={data}
          />
        </div>
      </SectionCard>

      <SectionCard title="Captain and vice-captain">
        {captain ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {[captain, viceCaptain]
              .filter(
                (report): report is PlayerAnalysis => report !== undefined,
              )
              .map((report, index) => (
                <div
                  key={report.player.id}
                  className="rounded-xl border border-border bg-muted/30 p-3"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {index === 0 ? "Captain" : "Vice-captain"}
                  </p>
                  <p className="mt-1 text-sm font-bold">
                    {playerName(report.player)} ·{" "}
                    {formatNumber(report.projection.likely)} likely
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {likelyReason(report)}
                  </p>
                </div>
              ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            No captaincy recommendation has a usable projection and listed
            fixture.
          </p>
        )}
      </SectionCard>

      <SectionCard
        title="Budget picks under £6.0m"
        description="Top available likely projections among shortlisted players priced below £6.0m."
      >
        <RecommendationTable
          title="Budget shortlist"
          reports={budgets}
          data={data}
        />
      </SectionCard>

      <SectionCard
        title="Differentials under 10% ownership"
        description="Underlying-data screens: MID/FWD xGI ≥0.50; DEF xGI ≥0.30 or recent clean-sheet rate ≥40%; GKP saves ≥3 per appearance."
      >
        <RecommendationTable
          title="Differential shortlist"
          reports={differentials}
          data={data}
        />
      </SectionCard>

      <SectionCard
        title="Players to avoid / monitor"
        description="Risk flags from injury status, chance of playing, recent starts, fixtures, regression, and bootstrap price projection; use as a watchlist rather than certainty."
      >
        {avoid.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No flagged avoid/monitor candidates in the successfully analyzed
            shortlist.
          </p>
        ) : (
          <ul className="space-y-2">
            {avoid.map(({ report, reasons }) => (
              <li
                key={report.player.id}
                className="rounded-lg border border-border px-3 py-2 text-xs"
              >
                <strong>{playerName(report.player)}</strong>{" "}
                <span className="text-muted-foreground">
                  ({teamName(report.player, data)},{" "}
                  {positionName(report.player, data)})
                </span>
                <p className="mt-1 text-muted-foreground">
                  {reasons.join(" · ")}
                  {report.availability.news
                    ? ` — ${report.availability.news}`
                    : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </>
  );
}
