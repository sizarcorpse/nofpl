import { UniquePlayerDetailLabel } from "@/components/player/unique-player/unique-player-detail-label";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/libs/shadcn/utils";
import { TEAMS } from "@/utils/data";
import type { ElementSummaryUpcomingFixture } from "@/utils/type";

const DIFFICULTY_CLASSES: Record<number, string> = {
  1: "bg-fpl-difficulty-1 text-fpl-surface-foreground",
  2: "bg-fpl-difficulty-2 text-fpl-surface-foreground",
  3: "bg-fpl-difficulty-3 text-fpl-hero-foreground",
  4: "bg-fpl-difficulty-4 text-fpl-surface-foreground",
  5: "bg-fpl-difficulty-5 text-fpl-surface-foreground",
};

function FixtureDifficulty({
  fixture,
  compact = false,
}: {
  fixture: ElementSummaryUpcomingFixture;
  compact?: boolean;
}) {
  const difficultyClass =
    DIFFICULTY_CLASSES[fixture.difficulty] ?? DIFFICULTY_CLASSES[3];

  return (
    <span
      className={cn(
        "flex shrink-0 flex-col items-center justify-center rounded-[11px]",
        difficultyClass,
        compact ? "min-w-0 flex-1 py-1" : "size-10.5",
      )}
    >
      <span className="text-[17px] font-bold leading-5">
        {fixture.difficulty}
      </span>
      {compact && (
        <span className="text-[10px] font-semibold leading-3">
          {fixture.is_home ? "H" : "A"}
        </span>
      )}
    </span>
  );
}

function formatFixtureDate(kickoffTime: string): string {
  const kickoff = new Date(kickoffTime);

  if (Number.isNaN(kickoff.getTime())) {
    return "Date TBC";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(kickoff);
}

function FixtureRow({ fixture }: { fixture: ElementSummaryUpcomingFixture }) {
  const opponentId = fixture.is_home ? fixture.team_a : fixture.team_h;
  const opponent = TEAMS[opponentId];

  return (
    <div className="grid grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-3 border-t border-fpl-line py-2">
      <FixtureDifficulty fixture={fixture} />
      <div className="min-w-0">
        <p className="truncate text-[15px] font-semibold text-fpl-ink">
          {opponent?.name ?? "Unknown club"}
        </p>
        <p className="mt-0.5 text-xs text-fpl-muted">
          {fixture.is_home ? "Home" : "Away"}
        </p>
      </div>
      <div className="text-right">
        <p className="text-[13px] font-bold text-fpl-ink">
          GW{fixture.event || "—"}
        </p>
        <p className="mt-0.5 text-xs text-fpl-muted">
          {formatFixtureDate(fixture.kickoff_time)}
        </p>
      </div>
    </div>
  );
}

export function UniquePlayerFixture({
  fixtures,
}: {
  fixtures: ElementSummaryUpcomingFixture[];
}) {
  const previewFixtures = fixtures.slice(0, 5);

  return (
    <AccordionItem
      value="fixtures"
      className="border-0 border-t border-fpl-line"
    >
      <AccordionTrigger className="gap-3 px-0 py-4 hover:no-underline">
        <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,0.85fr)_minmax(0,1.8fr)] items-center gap-3">
          <UniquePlayerDetailLabel
            title="Fixtures"
            subtitle={`Next ${previewFixtures.length}`}
          />
          <span className="flex min-w-0 gap-1.5">
            {previewFixtures.map((fixture) => (
              <FixtureDifficulty key={fixture.id} fixture={fixture} compact />
            ))}
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="px-0 pb-4">
        {fixtures.length ? (
          <div>
            {fixtures.slice(0, 5).map((fixture) => (
              <FixtureRow key={fixture.id} fixture={fixture} />
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-fpl-tile p-3 text-sm text-fpl-muted">
            No upcoming fixtures are available.
          </p>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}
