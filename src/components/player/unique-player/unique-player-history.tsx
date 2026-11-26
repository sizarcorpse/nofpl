import { UniquePlayerDetailLabel } from "@/components/player/unique-player/unique-player-detail-label";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/libs/shadcn/utils";
import { TEAMS } from "@/utils/data";
import type { ElementSummaryFixture } from "@/utils/type";

function MatchLogChart({ history }: { history: ElementSummaryFixture[] }) {
  if (!history.length) {
    return (
      <span className="flex h-19.5 items-center justify-center text-xs text-fpl-muted">
        —
      </span>
    );
  }

  const chronologicalHistory = [...history].reverse();
  const maxMagnitude = Math.max(
    1,
    ...chronologicalHistory.map((fixture) => Math.abs(fixture.total_points)),
  );
  const maxPoints = Math.max(
    ...chronologicalHistory.map((fixture) => fixture.total_points),
  );

  return (
    <span className="flex h-19.5 min-w-0 items-end gap-1.5">
      {chronologicalHistory.map((fixture) => {
        const isBest = maxPoints > 0 && fixture.total_points === maxPoints;
        const barHeight = Math.max(
          8,
          Math.round((Math.abs(fixture.total_points) / maxMagnitude) * 34),
        );

        return (
          <span
            key={fixture.fixture}
            className="flex min-w-0 flex-1 flex-col items-center justify-end gap-0.5"
          >
            <span className="text-xs font-bold leading-4 text-fpl-ink">
              {fixture.total_points}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "w-full rounded-md",
                fixture.total_points < 0
                  ? "bg-fpl-negative"
                  : isBest
                    ? "border border-fpl-bar bg-fpl-lime"
                    : "bg-fpl-bar",
              )}
              style={{ height: `${barHeight}px` }}
            />
            <span className="text-[10px] font-semibold leading-3 text-fpl-muted">
              {fixture.round}
            </span>
          </span>
        );
      })}
    </span>
  );
}

function MatchLogTable({ history }: { history: ElementSummaryFixture[] }) {
  const totals = history.reduce(
    (result, fixture) => ({
      minutes: result.minutes + fixture.minutes,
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
      minutes: 0,
      points: 0,
      goals: 0,
      assists: 0,
      bonus: 0,
      bps: 0,
      cleanSheets: 0,
      defensiveContribution: 0,
    },
  );
  const maxPoints = Math.max(
    0,
    ...history.map((fixture) => fixture.total_points),
  );
  const columns = ["GW", "OPP", "PTS", "G", "A", "BON", "BPS", "CS", "DC"];

  return (
    <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <table className="w-full  border-collapse">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="pb-2 text-right text-[9px] font-semibold tracking-[0.08em] text-fpl-muted"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {history.map((fixture) => {
            const opponent = TEAMS[fixture.opponent_team];
            const isBest = maxPoints > 0 && fixture.total_points === maxPoints;

            return (
              <tr key={fixture.fixture}>
                <td
                  className={cn(
                    "h-8.5 border-t border-fpl-line text-right text-[13px] text-fpl-muted",
                    !fixture.was_home && "underline",
                  )}
                  title={fixture.was_home ? "Home" : "Away"}
                >
                  {fixture.round}
                </td>
                <td className="border-t border-fpl-line text-right text-[13px] text-fpl-muted">
                  {opponent?.short_name ?? "—"}
                </td>
                <td
                  className={cn(
                    "border-t border-fpl-line px-1 text-right text-[13px] font-bold text-fpl-ink",
                    isBest && "rounded-md bg-fpl-lime text-fpl-hero-foreground",
                    !isBest && fixture.total_points < 0 && "text-fpl-negative",
                  )}
                >
                  {fixture.total_points}
                </td>
                <td className="border-t border-fpl-line text-right text-[13px] text-fpl-muted">
                  {fixture.goals_scored}
                </td>
                <td className="border-t border-fpl-line text-right text-[13px] text-fpl-muted">
                  {fixture.assists}
                </td>
                <td className="border-t border-fpl-line text-right text-[13px] text-fpl-muted">
                  {fixture.bonus}
                </td>
                <td className="border-t border-fpl-line text-right text-[13px] text-fpl-muted">
                  {fixture.bps}
                </td>
                <td className="border-t border-fpl-line text-right text-[13px] text-fpl-muted">
                  {fixture.clean_sheets}
                </td>
                <td className="border-t border-fpl-line text-right text-[13px] text-fpl-muted">
                  {fixture.defensive_contribution}
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <td
              colSpan={2}
              className="border-t-2 border-fpl-ink"
              aria-label="Totals"
            />
            <td className="border-t-2 border-fpl-ink text-right text-[13px] font-bold text-fpl-ink">
              {totals.points}
            </td>
            <td className="border-t-2 border-fpl-ink text-right text-[13px] font-bold text-fpl-ink">
              {totals.goals}
            </td>
            <td className="border-t-2 border-fpl-ink text-right text-[13px] font-bold text-fpl-ink">
              {totals.assists}
            </td>
            <td className="border-t-2 border-fpl-ink text-right text-[13px] font-bold text-fpl-ink">
              {totals.bonus}
            </td>
            <td className="border-t-2 border-fpl-ink text-right text-[13px] font-bold text-fpl-ink">
              {totals.bps}
            </td>
            <td className="border-t-2 border-fpl-ink text-right text-[13px] font-bold text-fpl-ink">
              {totals.cleanSheets}
            </td>
            <td className="border-t-2 border-fpl-ink text-right text-[13px] font-bold text-fpl-ink">
              {totals.defensiveContribution}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export function UniquePlayerHistory({
  history,
}: {
  history: ElementSummaryFixture[];
}) {
  const totalPoints = history.reduce(
    (total, fixture) => total + fixture.total_points,
    0,
  );
  const historyLabel = history.length
    ? `Last ${history.length} · ${totalPoints} pts`
    : "No match history yet";

  return (
    <AccordionItem
      value="match-log"
      className="border-0 border-t border-fpl-line"
    >
      <AccordionTrigger className="gap-3 px-0 py-4 hover:no-underline">
        <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,0.85fr)_minmax(0,1.8fr)] items-center gap-3">
          <UniquePlayerDetailLabel title="Match log" subtitle={historyLabel} />
          <MatchLogChart history={history} />
        </span>
      </AccordionTrigger>
      <AccordionContent className="px-0 pb-4">
        {history.length ? (
          <MatchLogTable history={history} />
        ) : (
          <p className="rounded-xl bg-fpl-tile p-3 text-sm text-fpl-muted">
            No completed matches to show.
          </p>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}
