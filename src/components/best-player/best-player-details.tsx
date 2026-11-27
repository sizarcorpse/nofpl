import {
  SectionCard,
  TableFrame,
  formatNumber,
  nextFixtureLabel,
  numberValue,
  playerName,
  positionName,
  price,
  teamName,
} from "@/components/best-player/best-player-shared";
import { Badge } from "@/components/ui/badge";
import type {
  BestPlayerDashboardData,
  FixtureReport,
  FormWindow,
  PlayerAnalysis,
} from "@/features/fpl/use-cases/best-player";
import type { ElementSummaryPastSeason } from "@/utils/type";
import type { ReactNode } from "react";

function MetricHistoryTable({
  recent3,
  recent5,
}: {
  recent3: FormWindow;
  recent5: FormWindow;
}) {
  const rows: Array<[string, number | null, number | null]> = [
    ["Points", recent3.points, recent5.points],
    ["Minutes", recent3.minutes, recent5.minutes],
    ["Goals", recent3.goals, recent5.goals],
    ["Assists", recent3.assists, recent5.assists],
    ["Clean sheets", recent3.cleanSheets, recent5.cleanSheets],
    ["Saves (GKP)", recent3.saves, recent5.saves],
    ["Bonus", recent3.bonus, recent5.bonus],
    ["BPS", recent3.bps, recent5.bps],
    ["xG", recent3.xG, recent5.xG],
    ["xA", recent3.xA, recent5.xA],
    ["xGI", recent3.xGI, recent5.xGI],
    ["Shots", recent3.shots, recent5.shots],
    ["Shots in box", recent3.shotsInBox, recent5.shotsInBox],
    ["Threat", recent3.threat, recent5.threat],
    ["Creativity", recent3.creativity, recent5.creativity],
  ];

  return (
    <TableFrame>
      <table className="w-full min-w-[400px] text-left text-[11px]">
        <thead className="bg-muted/70 text-[9px] uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-2 py-1.5">Average per appearance</th>
            <th className="px-2 py-1.5">Last 3 ({recent3.games})</th>
            <th className="px-2 py-1.5">Last 5 ({recent5.games})</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map(([label, last3, last5]) => (
            <tr key={label}>
              <td className="px-2 py-1.5">{label}</td>
              <td className="px-2 py-1.5 tabular-nums">
                {formatNumber(last3)}
              </td>
              <td className="px-2 py-1.5 tabular-nums">
                {formatNumber(last5)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </TableFrame>
  );
}

function DetailBlock({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-xl border border-border bg-muted/20 p-1.5">
      <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wide">
        {title}
      </h3>
      {children}
    </section>
  );
}

function FixtureTable({
  fixtures,
  fixtureDataAvailable,
  emptyLabel,
}: {
  fixtures: FixtureReport[];
  fixtureDataAvailable: boolean;
  emptyLabel: string;
}) {
  if (!fixtureDataAvailable) {
    return <p className="text-xs text-muted-foreground">No fixture data.</p>;
  }
  if (fixtures.length === 0) {
    return <p className="text-xs text-muted-foreground">{emptyLabel}</p>;
  }

  return (
    <TableFrame>
      <table className="w-full min-w-[570px] text-left text-[10px]">
        <thead className="bg-muted/70 text-[9px] uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-2 py-1.5">GW</th>
            <th className="px-2 py-1.5">Opponent / venue</th>
            <th className="px-2 py-1.5">Difficulty</th>
            <th className="px-2 py-1.5">Opp. overall strength</th>
            <th className="px-2 py-1.5">Opp. venue attack</th>
            <th className="px-2 py-1.5">Opp. venue defence</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {fixtures.map((fixture) => (
            <tr key={fixture.id}>
              <td className="px-2 py-1.5 tabular-nums">
                {fixture.event ?? "TBC"}
              </td>
              <td className="px-2 py-1.5">
                {fixture.opponentName} ({fixture.isHome ? "H" : "A"})
              </td>
              <td className="px-2 py-1.5 tabular-nums">
                {formatNumber(fixture.difficulty, 0)}
              </td>
              <td className="px-2 py-1.5 tabular-nums">
                {formatNumber(fixture.opponentStrength, 0)}
              </td>
              <td className="px-2 py-1.5 tabular-nums">
                {formatNumber(fixture.opponentAttackStrength, 0)}
              </td>
              <td className="px-2 py-1.5 tabular-nums">
                {formatNumber(fixture.opponentDefenceStrength, 0)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </TableFrame>
  );
}

function PastSeasonSummary({ season }: { season: ElementSummaryPastSeason }) {
  return (
    <p>
      <strong>{season.season_name}</strong>: {season.total_points} pts,{" "}
      {season.goals_scored} G, {season.assists} A, {season.clean_sheets} CS.
    </p>
  );
}

function PlayerDetail({
  report,
  data,
}: {
  report: PlayerAnalysis;
  data: BestPlayerDashboardData;
}) {
  const player = report.player;
  const chance =
    report.availability.chanceOfPlaying === null
      ? "Not reported"
      : `${report.availability.chanceOfPlaying}%`;
  const startRate =
    report.availability.startProbability === null
      ? "No data"
      : `${(report.availability.startProbability * 100).toFixed(0)}% (${report.availability.recentStarts}/${report.availability.recentStartSample} known recent starts)`;
  const priceProgress = numberValue(
    player.price_change_projections.find(
      (projection) => projection.offset === 0,
    )?.projected_percent,
  );

  return (
    <details className="group rounded-xl border border-border bg-card">
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 px-3 py-3 marker:hidden">
        <span className="min-w-0">
          <strong className="text-xs">{playerName(player)}</strong>
          <span className="ml-2 text-[10px] text-muted-foreground">
            {teamName(player, data)} · {positionName(player, data)}
          </span>
        </span>
        <span className="flex flex-wrap items-center gap-2 text-[10px]">
          <span className="text-muted-foreground">
            {nextFixtureLabel(report)}
          </span>
          <Badge variant="outline">
            likely {formatNumber(report.projection.likely)}
          </Badge>
        </span>
      </summary>

      <div className="grid gap-3 border-t border-border p-2 md:grid-cols-2">
        <DetailBlock title="A · Recent history / trend">
          <MetricHistoryTable
            recent3={report.recent3}
            recent5={report.recent5}
          />
          <p className="mt-2 text-[10px] text-muted-foreground">
            Trend: {report.trend}. Season average:{" "}
            {formatNumber(report.seasonAverage)} points/game. Regression flag:{" "}
            {report.projection.regression}.
            {report.projection.regressionNote
              ? ` ${report.projection.regressionNote}`
              : ""}
          </p>
        </DetailBlock>

        <DetailBlock title="B · Point sources / consistency">
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] sm:grid-cols-3">
            <span>Last 5 played ({report.pointSources.total} total)</span>
            <span>Goals: {report.pointSources.goals}</span>
            <span>Assists: {report.pointSources.assists}</span>
            <span>Clean sheets: {report.pointSources.cleanSheets}</span>
            <span>Bonus: {report.pointSources.bonus}</span>
            <span>Saves: {report.pointSources.saves}</span>
            <span>Appearances: {report.pointSources.appearances}</span>
            <span>
              Other / deductions: {formatNumber(report.pointSources.other)}
            </span>
          </div>
          <p className="mt-2 text-[10px] text-muted-foreground">
            5+ point returns: {report.consistency.fivePlus}/
            {report.consistency.games}; blanks (2 or fewer):{" "}
            {report.consistency.blanks}/{report.consistency.games}. Point-source
            values are derived from FPL scoring rules; other includes unlisted
            scoring events and deductions.
          </p>
        </DetailBlock>

        <DetailBlock title="C · Opponent and home / away history">
          {report.opponentHistory.length === 0 ? (
            <p className="text-[11px] text-muted-foreground">
              No opponent-level data for the next fixture(s).
            </p>
          ) : (
            <div className="space-y-2">
              {report.opponentHistory.map((opponent) => (
                <div key={opponent.opponentId}>
                  <p className="text-[11px] font-semibold">
                    {opponent.opponentName}:{" "}
                    {opponent.matches.length === 0
                      ? "no data"
                      : `${opponent.matches.length} current-season match(es), ${formatNumber(opponent.averagePoints)} avg points`}
                  </p>
                  {opponent.matches.length > 0 && (
                    <p className="text-[10px] text-muted-foreground">
                      {opponent.matches
                        .map(
                          (match) =>
                            `GW${match.round}: ${match.points} pts, ${match.goals} G, ${match.assists} A, ${match.cleanSheets} CS (${match.wasHome ? "H" : "A"})`,
                        )
                        .join(" · ")}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
          <p className="mt-2 text-[10px] text-muted-foreground">
            This-season venue averages: home{" "}
            {formatNumber(report.homeAway.homeAverage)} (
            {report.homeAway.homeGames} played), away{" "}
            {formatNumber(report.homeAway.awayAverage)} (
            {report.homeAway.awayGames} played); next venue:{" "}
            {report.homeAway.nextVenue}.
          </p>
          <p className="mt-1 text-[10px] text-muted-foreground">
            Prior seasons provide aggregate totals only; they do not include
            opponent-by-opponent match records.
          </p>
        </DetailBlock>

        <DetailBlock title="D · Availability and minutes">
          <div className="space-y-1 text-[11px]">
            <p>
              Status: {report.availability.status}; chance next round: {chance};
              recent start rate: {startRate}; rotation risk:{" "}
              {report.availability.rotationRisk}.
            </p>
            <p>
              Season starts: {formatNumber(report.availability.seasonStarts, 0)}
              ; substitute appearances:{" "}
              {formatNumber(report.availability.seasonSubAppearances, 0)}. Last
              five fixture rows: {report.availability.recentFixtureSample};
              early sub-offs (started, under 60 minutes):{" "}
              {formatNumber(report.availability.earlySubstitutions, 0)}.
            </p>
            <p>
              News: {report.availability.news ?? "No news reported by the API."}
            </p>
            <p className="text-muted-foreground">
              Chance × recent-start factor:{" "}
              {formatNumber(report.availability.chanceAndStartFactor * 100, 0)}
              %.
            </p>
          </div>
        </DetailBlock>

        <DetailBlock title="E · Next gameweek and fixture run">
          {report.fixtureDataAvailable && report.nextFixtures.length === 0 && (
            <p className="mb-2 text-[11px] font-semibold text-destructive">
              Blank gameweek — no fixture is listed for GW{data.nextEvent?.id}.
            </p>
          )}
          {report.nextFixtures.length === 2 && (
            <p className="mb-2 text-[11px] font-semibold">
              Double gameweek — 2 fixtures listed for GW{data.nextEvent?.id}.
            </p>
          )}
          {report.nextFixtures.length > 2 && (
            <p className="mb-2 text-[11px] font-semibold">
              {report.nextFixtures.length} fixtures listed for GW
              {data.nextEvent?.id}.
            </p>
          )}
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Next GW
          </p>
          <FixtureTable
            fixtures={report.nextFixtures}
            fixtureDataAvailable={report.fixtureDataAvailable}
            emptyLabel="Blank gameweek: no next-gameweek fixture returned."
          />
          <p className="mb-1 mt-3 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Next 3–5 fixtures
          </p>
          <FixtureTable
            fixtures={report.fixtureRun}
            fixtureDataAvailable={report.fixtureDataAvailable}
            emptyLabel="No upcoming fixtures returned."
          />
        </DetailBlock>

        <DetailBlock title="F · Set pieces">
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <span>
              Penalties:{" "}
              {player.penalties_order === null
                ? "Not reported"
                : `order ${player.penalties_order}`}
            </span>
            <span>
              Corners / indirect free kicks:{" "}
              {player.corners_and_indirect_freekicks_order === null
                ? "Not reported"
                : `order ${player.corners_and_indirect_freekicks_order}`}
            </span>
            <span>
              Direct free kicks:{" "}
              {player.direct_freekicks_order === null
                ? "Not reported"
                : `order ${player.direct_freekicks_order}`}
            </span>
          </div>
          <p className="mt-2 text-[10px] text-muted-foreground">
            Penalty news: {player.penalties_text || "No data"}; corner news:{" "}
            {player.corners_and_indirect_freekicks_text || "No data"}; direct
            free-kick news: {player.direct_freekicks_text || "No data"}.
          </p>
        </DetailBlock>

        <DetailBlock title="G · Price / ownership">
          <div className="space-y-1 text-[11px]">
            <p>
              Current price: {price(player)}; change this gameweek:{" "}
              {player.cost_change_event >= 0 ? "+" : ""}£
              {(player.cost_change_event / 10).toFixed(1)}m; change this season:{" "}
              {player.cost_change_start >= 0 ? "+" : ""}£
              {(player.cost_change_start / 10).toFixed(1)}m.
            </p>
            <p>
              Transfers this GW: {player.transfers_in_event.toLocaleString()} in
              vs. {player.transfers_out_event.toLocaleString()} out; net{" "}
              {(
                player.transfers_in_event - player.transfers_out_event
              ).toLocaleString()}
              .
            </p>
            <p>
              Ownership: {player.selected_by_percent}%; cost-change projection
              progress:{" "}
              {priceProgress === null
                ? "No data"
                : `${priceProgress.toFixed(1)}%`}
              .
            </p>
          </div>
        </DetailBlock>

        <DetailBlock title="H · Value">
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <span>
              Season points per £m:{" "}
              {formatNumber(report.value.pointsPerMillion)}
            </span>
            <span>
              Expected GW points per £m:{" "}
              {formatNumber(report.value.expectedPointsPerMillion)}
            </span>
          </div>
        </DetailBlock>

        <DetailBlock title="I · Position-specific indicators">
          {report.position === "GKP" || report.position === "DEF" ? (
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <span>
                Recent clean-sheet rate:{" "}
                {report.positionStats.cleanSheetRate === null
                  ? "No data"
                  : `${(report.positionStats.cleanSheetRate * 100).toFixed(0)}%`}
              </span>
              <span>
                Saves per appearance:{" "}
                {formatNumber(report.positionStats.savesPerAppearance)}
              </span>
              <span>
                Goals conceded per appearance:{" "}
                {formatNumber(report.positionStats.goalsConcededPerAppearance)}
              </span>
              <span>
                Goals + assists per appearance:{" "}
                {formatNumber(report.positionStats.attackingReturns)}
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <span>
                Goals + assists per appearance:{" "}
                {formatNumber(report.positionStats.attackingReturns)}
              </span>
              <span>
                xGI per appearance: {formatNumber(report.recent5.xGI, 2)}
              </span>
              <span>
                Shots per appearance: {formatNumber(report.recent5.shots)}
              </span>
              <span>
                Shots in box per appearance:{" "}
                {formatNumber(report.positionStats.shotsInBox)}
              </span>
            </div>
          )}
        </DetailBlock>

        <DetailBlock title="Previous-season totals (not opponent-level)">
          {report.pastSeasons.length === 0 ? (
            <p className="text-[11px] text-muted-foreground">No data.</p>
          ) : (
            <div className="space-y-1 text-[10px]">
              {report.pastSeasons.slice(0, 3).map((season) => (
                <PastSeasonSummary key={season.season_name} season={season} />
              ))}
            </div>
          )}
        </DetailBlock>
      </div>
    </details>
  );
}

export function PlayerDetails({
  data,
  reports,
}: {
  data: BestPlayerDashboardData;
  reports: PlayerAnalysis[];
}) {
  return (
    <SectionCard
      title="Per-player deep analysis"
      description="Open a player for the requested form, scoring, opponent, availability, fixture, set-piece, price, value, and position-specific details."
    >
      {reports.length === 0 ? (
        <p className="rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground">
          No player detail summaries are available.
        </p>
      ) : (
        <div className="space-y-2">
          {reports.map((report) => (
            <PlayerDetail key={report.player.id} report={report} data={data} />
          ))}
        </div>
      )}
    </SectionCard>
  );
}
