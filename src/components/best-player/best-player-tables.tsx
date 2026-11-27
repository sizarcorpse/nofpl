import {
  formatNumber,
  likelyReason,
  nextFixtureLabel,
  playerName,
  positionName,
  price,
  SectionCard,
  TableFrame,
  teamName,
  TrendBadge,
} from "@/components/best-player/best-player-shared";
import type {
  BestPlayerDashboardData,
  PlayerAnalysis,
} from "@/features/fpl/use-cases/best-player";

export function ShortlistTable({
  data,
  reportsById,
}: {
  data: BestPlayerDashboardData;
  reportsById: Map<number, PlayerAnalysis>;
}) {
  return (
    <SectionCard
      title="40-player shortlist"
      description="Weighted normalized score: form 40%, total points 30%, selected ownership 15%, and ep_next 15%. Position minimums are applied before filling the remaining places."
    >
      <TableFrame>
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="bg-muted/70 text-[10px] uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">Player</th>
              <th className="px-3 py-2">Team</th>
              <th className="px-3 py-2">Pos</th>
              <th className="px-3 py-2">Price</th>
              <th className="px-3 py-2">Form</th>
              <th className="px-3 py-2">Points</th>
              <th className="px-3 py-2">Selected</th>
              <th className="px-3 py-2">Score / 1</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.shortlist.map(({ player, score }, index) => {
              const report = reportsById.get(player.id);

              return (
                <tr key={player.id} className="hover:bg-muted/30">
                  <td className="px-3 py-2 tabular-nums text-muted-foreground">
                    {index + 1}
                  </td>
                  <td className="px-3 py-2 font-semibold">
                    {playerName(player)}
                    {report?.projection.regression ===
                      "High points / low xGI" && (
                      <span className="ml-1 text-destructive">†</span>
                    )}
                  </td>
                  <td className="px-3 py-2">{teamName(player, data)}</td>
                  <td className="px-3 py-2">{positionName(player, data)}</td>
                  <td className="px-3 py-2 tabular-nums">{price(player)}</td>
                  <td className="px-3 py-2 tabular-nums">
                    {player.form || "—"}
                  </td>
                  <td className="px-3 py-2 tabular-nums">
                    {player.total_points}
                  </td>
                  <td className="px-3 py-2 tabular-nums">
                    {player.selected_by_percent}%
                  </td>
                  <td className="px-3 py-2 font-semibold tabular-nums">
                    {score.toFixed(3)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableFrame>
    </SectionCard>
  );
}

export function ProjectionTable({
  data,
  reportsById,
}: {
  data: BestPlayerDashboardData;
  reportsById: Map<number, PlayerAnalysis>;
}) {
  return (
    <SectionCard
      title="Recent form and next-gameweek projection"
      description="Recent windows use only fixtures with minutes greater than zero. Projection bands are heuristic, not official ep_next."
    >
      <TableFrame>
        <table className="w-full min-w-[880px] text-left text-xs">
          <thead className="bg-muted/70 text-[10px] uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-2">Player</th>
              <th className="px-3 py-2">Last 3 avg</th>
              <th className="px-3 py-2">Last 5 avg</th>
              <th className="px-3 py-2">Trend</th>
              <th className="px-3 py-2">Next GW fixture(s)</th>
              <th className="px-3 py-2">Floor / likely / ceiling</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.shortlist.map(({ player }) => {
              const report = reportsById.get(player.id);

              return (
                <tr key={player.id} className="align-top hover:bg-muted/30">
                  <td className="px-3 py-2 font-semibold">
                    {playerName(player)}
                    <span className="ml-1 text-muted-foreground">
                      {positionName(player, data)}
                    </span>
                  </td>
                  <td className="px-3 py-2 tabular-nums">
                    {report
                      ? `${formatNumber(report.recent3.points)} (${report.recent3.games})`
                      : "—"}
                  </td>
                  <td className="px-3 py-2 tabular-nums">
                    {report
                      ? `${formatNumber(report.recent5.points)} (${report.recent5.games})`
                      : "—"}
                  </td>
                  <td className="px-3 py-2">
                    {report ? <TrendBadge trend={report.trend} /> : "Skipped"}
                  </td>
                  <td className="max-w-[280px] px-3 py-2">
                    {nextFixtureLabel(report)}
                  </td>
                  <td className="px-3 py-2 font-semibold tabular-nums">
                    {report
                      ? `${formatNumber(report.projection.floor)} / ${formatNumber(report.projection.likely)} / ${formatNumber(report.projection.ceiling)}`
                      : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableFrame>
      <p className="mt-2 text-[10px] text-muted-foreground">
        Trend compares last-three average points with last-five average points:
        at least 20% higher/lower is Rising/Falling. Parentheses show the sample
        size.
      </p>
    </SectionCard>
  );
}

export function RecommendationTable({
  title,
  reports,
  data,
  emptyMessage,
}: {
  title: string;
  reports: PlayerAnalysis[];
  data: BestPlayerDashboardData;
  emptyMessage?: string;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-border p-3">
      <h3 className="mb-2 text-xs font-bold">{title}</h3>
      {reports.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          {emptyMessage ?? "No players meet the available-data criteria."}
        </p>
      ) : (
        <TableFrame>
          <table className="w-full min-w-[580px] text-left text-[11px]">
            <thead className="bg-muted/70 text-[9px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-2 py-2">#</th>
                <th className="px-2 py-2">Player</th>
                <th className="px-2 py-2">Price</th>
                <th className="px-2 py-2">Likely</th>
                <th className="px-2 py-2">Reason (API stats)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {reports.map((report, index) => (
                <tr key={report.player.id} className="align-top">
                  <td className="px-2 py-2 tabular-nums text-muted-foreground">
                    {index + 1}
                  </td>
                  <td className="px-2 py-2 font-semibold">
                    {playerName(report.player)}
                    <span className="ml-1 text-muted-foreground">
                      {positionName(report.player, data) + " · "}
                      {teamName(report.player, data)}
                    </span>
                  </td>
                  <td className="px-2 py-2 tabular-nums">
                    {price(report.player)}
                  </td>
                  <td className="px-2 py-2 font-bold tabular-nums">
                    {formatNumber(report.projection.likely)}
                  </td>
                  <td className="max-w-[390px] px-2 py-2 text-muted-foreground">
                    {likelyReason(report)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableFrame>
      )}
    </div>
  );
}
