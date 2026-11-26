import { UniquePlayerDetailLabel } from "@/components/player/unique-player/unique-player-detail-label";
import { UniquePlayerFixtureCard } from "@/components/player/unique-player/unique-player-fixture-card";
import { UniquePlayerHistory } from "@/components/player/unique-player/unique-player-history";
import {
  getFixtureDifficultyVariant,
  getOpponentTeamId,
} from "@/components/player/unique-player/unique-player-utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { TEAMS } from "@/utils/data";
import type {
  ElementSummaryFixture,
  ElementSummaryUpcomingFixture,
} from "@/utils/type";
import { UniquePlayerTeamCrest } from "./unique-player-team-crest";

export function UniquePlayerFixture({
  fixtures,
  history,
  compact = false,
}: {
  fixtures?: ElementSummaryUpcomingFixture[];
  history?: ElementSummaryFixture[];
  compact?: boolean;
}) {
  const previewFixtures = (fixtures ?? []).slice(0, 5);

  return (
    <>
      {compact && history !== undefined && (
        <UniquePlayerHistory history={history} compact />
      )}
      <section className="min-w-0">
        <div className="mb-[9px] flex items-end justify-between gap-2 px-[2px]">
          <UniquePlayerDetailLabel
            title={
              compact
                ? "Mini fixtures"
                : `Next ${previewFixtures.length} fixtures`
            }
            subtitle="Coming up"
          />
          <span className="max-w-[115px] text-right text-[8px] leading-[1.45] text-muted-foreground">
            {compact
              ? `Next ${previewFixtures.length} · FDR`
              : "Fixture difficulty rated 1 to 5"}
          </span>
        </div>

        {previewFixtures.length > 0 ? (
          compact ? (
            <div
              role="region"
              aria-label="Upcoming five fixtures; scroll horizontally"
              tabIndex={0}
              className="flex gap-[7px] overflow-x-auto px-px focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {previewFixtures.map((fixture) => {
                const opponentId = fixture.is_home
                  ? fixture.team_a
                  : fixture.team_h;
                const opponent = TEAMS[opponentId];

                return (
                  <Card
                    key={fixture.id}
                    className="min-h-[73px] min-w-[61px] flex-none flex-col items-center justify-center gap-1 rounded-[12px] border border-border px-1 py-[7px] text-center shadow-none"
                  >
                    <span className="text-[7px] font-bold text-muted-foreground">
                      GW {fixture.event || "—"}
                    </span>
                    <span
                      aria-hidden="true"
                      className="grid size-6 place-items-center rounded-[7px] text-[8px] font-extrabold text-muted-foreground"
                    >
                      {/* {opponent?.short_name ?? "TBC"} */}
                      <UniquePlayerTeamCrest
                        teamId={getOpponentTeamId(fixture)}
                        size={22}
                      />
                    </span>
                    <strong className="text-[8px] font-extrabold tracking-[0.04em]">
                      {fixture.is_home ? "HOME" : "AWAY"}
                    </strong>
                    {/* <Badge
                    variant={getFixtureDifficultyVariant(fixture.difficulty)}
                    className="rounded-full px-1 py-0 text-[7px] leading-3"
                  >
                    FDR {fixture.difficulty}
                  </Badge> */}
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="grid gap-[7px]">
              {previewFixtures.map((fixture) => (
                <UniquePlayerFixtureCard key={fixture.id} fixture={fixture} />
              ))}
            </div>
          )
        ) : (
          <Card className="gap-0 rounded-[14px] border border-border p-3 text-[8px] text-muted-foreground shadow-none">
            No upcoming fixtures are available.
          </Card>
        )}

        {!compact && history !== undefined && (
          <div className="mt-[18px]">
            <UniquePlayerHistory history={history} />
          </div>
        )}
      </section>
    </>
  );
}
