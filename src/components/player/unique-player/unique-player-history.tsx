import { UniquePlayerDetailLabel } from "@/components/player/unique-player/unique-player-detail-label";
import { UniquePlayerTeamCrest } from "@/components/player/unique-player/unique-player-team-crest";
import { Card } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/libs/shadcn/utils";
import { TEAMS } from "@/utils/data";
import type { ElementSummaryFixture } from "@/utils/type";

export function UniquePlayerHistory({
  history,
  compact = false,
}: {
  history: ElementSummaryFixture[];
  compact?: boolean;
}) {
  const maxPoints = Math.max(
    0,
    ...history.map((fixture) => fixture.total_points),
  );
  const totals = history.reduce(
    (result, fixture) => ({
      points: result.points + fixture.total_points,
      goals: result.goals + fixture.goals_scored,
      assists: result.assists + fixture.assists,
      bonus: result.bonus + fixture.bonus,
      bps: result.bps + fixture.bps,
      cleanSheets: result.cleanSheets + fixture.clean_sheets,
      defensiveContribution:
        result.defensiveContribution + fixture.defensive_contribution,
    }),
    {
      points: 0,
      goals: 0,
      assists: 0,
      bonus: 0,
      bps: 0,
      cleanSheets: 0,
      defensiveContribution: 0,
    },
  );
  const title = history.length
    ? `Last ${history.length} ${history.length === 1 ? "match" : "matches"}`
    : "Match history";
  const columns = [
    "GW",
    "Opponent",
    "Pts",
    "G",
    "A",
    "Bonus",
    "BPS",
    "CS",
    "Def con",
  ];

  return (
    <section className="min-w-0">
      <div className="mb-[9px] flex items-end justify-between gap-2 px-[2px]">
        <UniquePlayerDetailLabel title={title} subtitle="Recent performance" />
        <span className="max-w-[115px] text-right text-[8px] leading-[1.45] text-muted-foreground">
          {compact ? (
            "Swipe for all stats"
          ) : (
            <>
              G · A · Bonus · BPS
              <br />
              Clean sheets · Def con
            </>
          )}
        </span>
      </div>

      {history.length > 0 ? (
        <Card className="gap-0 overflow-hidden rounded-[14px] border border-border p-0 shadow-none">
          <ScrollArea
            role="region"
            aria-label={
              compact
                ? "Overview table of recent matches; scroll horizontally for all columns"
                : "Full player match history; scroll in both directions for all columns"
            }
            tabIndex={0}
            className={cn(
              "w-full overflow-hidden focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
              !compact && "h-[260px]",
            )}
          >
            <table className="w-full min-w-[565px] border-collapse tabular-nums">
              <caption className="sr-only">
                Recent player match statistics
              </caption>
              <thead>
                <tr>
                  {columns.map((column, index) => (
                    <th
                      key={column}
                      scope="col"
                      className={cn(
                        "border-b border-border px-[7px] py-[9px] text-[8px] font-extrabold uppercase tracking-[0.07em] text-muted-foreground",
                        index < 2 ? "text-left" : "text-center",
                      )}
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.map((fixture, index) => {
                  const opponent = TEAMS[fixture.opponent_team];
                  const isBest =
                    maxPoints > 0 && fixture.total_points === maxPoints;
                  const isLast = index === history.length - 1;
                  const borderClass = isLast ? "border-b-0" : "border-b";

                  return (
                    <tr key={fixture.fixture}>
                      <td
                        title={fixture.was_home ? "Home" : "Away"}
                        className={cn(
                          borderClass,
                          "border-border/80 px-[7px] py-[9px] text-left text-[10px] font-semibold text-muted-foreground",
                          !fixture.was_home &&
                            "underline decoration-dotted underline-offset-2",
                        )}
                      >
                        {String(fixture.round).padStart(2, "0")}
                      </td>
                      <td
                        className={cn(
                          borderClass,
                          "border-border/80 px-[7px] py-[9px] text-left text-[10px] font-semibold",
                        )}
                      >
                        <span className="inline-flex items-center gap-[5px] whitespace-nowrap">
                          <UniquePlayerTeamCrest
                            teamId={fixture.opponent_team}
                            size={20}
                          />
                          {opponent?.name ?? "Unknown club"} (
                          {fixture.was_home ? "H" : "A"})
                        </span>
                      </td>
                      <td
                        className={cn(
                          borderClass,
                          "border-border/80 px-[7px] py-[9px] text-center text-[10px] font-bold",
                          isBest
                            ? "text-primary"
                            : fixture.total_points < 0
                              ? "text-destructive"
                              : "text-foreground",
                        )}
                      >
                        {fixture.total_points}
                      </td>
                      {[
                        fixture.goals_scored,
                        fixture.assists,
                        fixture.bonus,
                        fixture.bps,
                        fixture.clean_sheets,
                        fixture.defensive_contribution,
                      ].map((value, valueIndex) => (
                        <td
                          key={`${fixture.fixture}-${valueIndex}`}
                          className={cn(
                            borderClass,
                            "border-border/80 px-[7px] py-[9px] text-center text-[10px] font-semibold text-muted-foreground",
                          )}
                        >
                          {value}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-border">
                  <td
                    colSpan={2}
                    className="px-[7px] py-[9px] text-left text-[8px] font-extrabold"
                  >
                    Total
                  </td>
                  <td className="px-[7px] py-[9px] text-center text-[8px] font-extrabold">
                    {totals.points}
                  </td>
                  <td className="px-[7px] py-[9px] text-center text-[8px] font-bold">
                    {totals.goals}
                  </td>
                  <td className="px-[7px] py-[9px] text-center text-[8px] font-bold">
                    {totals.assists}
                  </td>
                  <td className="px-[7px] py-[9px] text-center text-[8px] font-bold">
                    {totals.bonus}
                  </td>
                  <td className="px-[7px] py-[9px] text-center text-[8px] font-bold">
                    {totals.bps}
                  </td>
                  <td className="px-[7px] py-[9px] text-center text-[8px] font-bold">
                    {totals.cleanSheets}
                  </td>
                  <td className="px-[7px] py-[9px] text-center text-[8px] font-bold">
                    {totals.defensiveContribution}
                  </td>
                </tr>
              </tfoot>
            </table>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </Card>
      ) : (
        <Card className="gap-0 rounded-[14px] border border-border p-3 text-[10px] text-muted-foreground shadow-none">
          No completed matches to show.
        </Card>
      )}

      {!compact && history.length > 0 && (
        <p className="mt-[7px] px-[2px] text-right text-[10px] text-muted-foreground">
          Swipe horizontally to see all match metrics.
        </p>
      )}
    </section>
  );
}
