"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ClassicLeagueStandings } from "@/utils/type";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  CircleHelp,
  Minus,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

type StandingsSort = "rank" | "gameweek" | "total";

const SORT_LABELS: Record<StandingsSort, string> = {
  rank: "League Rank",
  gameweek: "Gameweek Points",
  total: "Total Points",
};

function RankMovementIndicator({
  currentRank,
  previousRank,
}: {
  currentRank: number;
  previousRank: number;
}) {
  if (previousRank <= 0) {
    return (
      <span
        aria-label="No previous rank"
        title="No previous rank"
        className="inline-flex text-muted-foreground"
      >
        <CircleHelp aria-hidden="true" className="size-3.5" />
      </span>
    );
  }

  if (currentRank < previousRank) {
    return (
      <span
        aria-label={`Up ${previousRank - currentRank} places`}
        title={`Up ${previousRank - currentRank} places`}
        className="inline-flex text-primary"
      >
        <ArrowUp aria-hidden="true" className="size-3.5" />
      </span>
    );
  }

  if (currentRank > previousRank) {
    return (
      <span
        aria-label={`Down ${currentRank - previousRank} places`}
        title={`Down ${currentRank - previousRank} places`}
        className="inline-flex text-destructive"
      >
        <ArrowDown aria-hidden="true" className="size-3.5" />
      </span>
    );
  }

  return (
    <span
      aria-label="Rank unchanged"
      title="Rank unchanged"
      className="inline-flex text-muted-foreground"
    >
      <Minus aria-hidden="true" className="size-3.5" />
    </span>
  );
}

export default function Standing({
  standings,
}: {
  standings: ClassicLeagueStandings;
}) {
  const [sort, setSort] = useState<StandingsSort>("rank");
  const sortedResults = useMemo(() => {
    const results = [...standings.results];

    if (sort === "gameweek") {
      return results.sort(
        (a, b) => b.event_total - a.event_total || a.rank - b.rank,
      );
    }

    if (sort === "total") {
      return results.sort((a, b) => b.total - a.total || a.rank - b.rank);
    }

    return results.sort((a, b) => a.rank - b.rank);
  }, [sort, standings.results]);

  return (
    <section
      aria-labelledby="league-standings-title"
      className="w-full max-w-4xl"
    >
      <Card className="mx-auto w-full gap-0 rounded-[1.15rem] border border-border bg-card px-3 py-3 text-card-foreground shadow-sm">
        <CardContent className="flex flex-col gap-3 p-0">
          <header className="flex items-start justify-between gap-3 rounded-[20px] border border-border bg-muted/40 px-[14px] py-[13px]">
            <div className="min-w-0">
              <p className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-primary">
                Fantasy Premier League
              </p>
              <h2
                id="league-standings-title"
                className="mt-[5px] truncate text-[18px] font-bold leading-[1.08] tracking-[-0.055em]"
              >
                League Standings
              </h2>
              <p className="mt-[6px] text-[9px] font-semibold tracking-[0.025em] text-muted-foreground">
                League rank, gameweek points and total points
              </p>
            </div>
            <Badge
              variant="outline"
              className="shrink-0 rounded-full border-primary/30 bg-primary/10 px-[8px] py-[4px] text-[8px] font-extrabold tracking-[0.08em] text-primary"
            >
              OVERALL
            </Badge>
          </header>

          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[8px] font-bold uppercase tracking-[0.11em] text-muted-foreground">
              Sort by
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  aria-label="Sort league standings"
                  className="h-8 min-w-[152px] justify-between gap-2 rounded-[10px] px-3 text-[9px] font-semibold"
                >
                  {SORT_LABELS[sort]}
                  <ChevronDown aria-hidden="true" className="size-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-[152px]">
                <DropdownMenuItem onSelect={() => setSort("rank")}>
                  League Rank
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setSort("gameweek")}>
                  Gameweek Points
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setSort("total")}>
                  Total Points
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="overflow-hidden rounded-[16px] border border-border">
            <table className="w-full table-fixed border-collapse text-left">
              <caption className="sr-only">League standings by rank</caption>
              <thead className="bg-muted/60">
                <tr>
                  <th
                    scope="col"
                    className="w-[72px] px-2 py-[9px] text-[8px] font-extrabold uppercase tracking-[0.1em] text-muted-foreground"
                  >
                    Rank
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-[9px] text-[8px] font-extrabold uppercase tracking-[0.1em] text-muted-foreground"
                  >
                    Manager
                  </th>
                  <th
                    scope="col"
                    className="w-[54px] px-2 py-[9px] text-right text-[8px] font-extrabold uppercase tracking-[0.1em] text-muted-foreground"
                  >
                    GW
                  </th>
                  <th
                    scope="col"
                    className="w-[68px] px-2 py-[9px] text-right text-[8px] font-extrabold uppercase tracking-[0.1em] text-muted-foreground"
                  >
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedResults.map((entry) => (
                  <tr
                    key={entry.rank_sort}
                    className="border-t border-border/70 transition-colors hover:bg-muted/40"
                  >
                    <th
                      scope="row"
                      className="px-2 py-[9px] text-left font-normal"
                    >
                      <div className="flex items-center gap-[5px]">
                        <span className="flex size-7 items-center justify-center rounded-[9px] border border-primary/15 bg-muted text-[10px] font-extrabold tabular-nums text-primary">
                          {entry.rank}
                        </span>
                        <RankMovementIndicator
                          currentRank={entry.rank}
                          previousRank={entry.last_rank}
                        />
                      </div>
                    </th>
                    <td className="min-w-0 px-2 py-[9px]">
                      <Link
                        href={`/manager/${entry.entry}`}
                        className="flex min-w-0 flex-col gap-[3px] rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                      >
                        <strong className="truncate text-[10px] font-bold tracking-[-0.015em]">
                          {entry.entry_name}
                        </strong>
                        <span className="truncate text-[8px] font-semibold tracking-[0.025em] text-muted-foreground">
                          {entry.player_name}
                        </span>
                      </Link>
                    </td>
                    <td className="px-2 py-[9px] text-right text-[10px] font-bold tabular-nums text-muted-foreground">
                      {entry.event_total.toLocaleString("en-GB")}
                    </td>
                    <td className="px-2 py-[9px] text-right text-[12px] font-extrabold tracking-[-0.035em] tabular-nums">
                      {entry.total.toLocaleString("en-GB")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <nav
            aria-label="League standings pages"
            className="flex items-center justify-between px-1"
          >
            {standings.page > 1 ? (
              <Link
                href={`/?page_standings=${standings.page - 1}`}
                className="inline-flex h-8 items-center justify-center rounded-[10px] border border-border bg-background px-3 text-[9px] font-bold tracking-[0.06em] hover:bg-muted/60"
              >
                Previous
              </Link>
            ) : (
              <span className="inline-flex h-8 items-center px-3 text-[9px] font-bold tracking-[0.06em] text-muted-foreground">
                Previous
              </span>
            )}
            <span className="text-[8px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground">
              Page {standings.page}
            </span>
            {standings.has_next ? (
              <Link
                href={`/?page_standings=${standings.page + 1}`}
                className="inline-flex h-8 items-center justify-center rounded-[10px] border border-border bg-background px-3 text-[9px] font-bold tracking-[0.06em] hover:bg-muted/60"
              >
                Next
              </Link>
            ) : (
              <span className="inline-flex h-8 items-center px-3 text-[9px] font-bold tracking-[0.06em] text-muted-foreground">
                Next
              </span>
            )}
          </nav>
        </CardContent>
      </Card>
    </section>
  );
}
