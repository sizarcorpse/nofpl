import { UniquePlayerTeamCrest } from "@/components/player/unique-player/unique-player-team-crest";
import {
  formatFixtureDate,
  getFixtureDifficultyLabel,
  getFixtureDifficultyVariant,
  getOpponentTeamId,
} from "@/components/player/unique-player/unique-player-utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/libs/shadcn/utils";
import { TEAMS } from "@/utils/data";
import type { ElementSummaryUpcomingFixture } from "@/utils/type";

export function UniquePlayerFixtureCard({
  fixture,
}: {
  fixture: ElementSummaryUpcomingFixture;
}) {
  const opponentId = getOpponentTeamId(fixture);
  const opponent = TEAMS[opponentId];
  const difficultyVariant = getFixtureDifficultyVariant(fixture.difficulty);
  const difficultyLabel = getFixtureDifficultyLabel(fixture.difficulty);
  const difficultyDotClass =
    difficultyVariant === "default"
      ? "bg-primary"
      : difficultyVariant === "secondary"
        ? "bg-muted-foreground"
        : "bg-destructive";

  return (
    <Card
      role="group"
      aria-label={`Gameweek ${fixture.event}, ${fixture.is_home ? "home" : "away"} against ${opponent?.name ?? "Unknown club"}, fixture difficulty ${fixture.difficulty}, ${difficultyLabel.toLowerCase()}`}
      className="grid min-h-[64px] grid-cols-[38px_minmax(0,1fr)_auto] items-center gap-[9px] rounded-[15px] border border-border px-[11px] py-[10px] shadow-none"
    >
      <span className="flex flex-col gap-[2px] text-[8px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
        GW
        <strong className="text-[10px] tracking-normal text-foreground">
          {fixture.event || "—"}
        </strong>
      </span>

      <span className="flex min-w-0 items-center gap-2">
        <UniquePlayerTeamCrest teamId={opponentId} size={25} />
        <span className="flex min-w-0 flex-col gap-[3px]">
          <strong className="truncate text-[10px] font-semibold">
            {opponent?.name ?? "Unknown club"}
          </strong>
          <span className="truncate text-[8px] text-muted-foreground">
            {fixture.is_home ? "Home" : "Away"}
            <span aria-hidden="true"> · </span>
            {formatFixtureDate(fixture.kickoff_time)}
          </span>
        </span>
      </span>

      <span className="flex min-w-[50px] flex-col items-end gap-1">
        {/* <Badge
          variant={difficultyVariant}
          className="min-w-[45px] rounded-full px-[7px] py-[6px] text-[10px] font-extrabold tabular-nums"
        >
          FDR {fixture.difficulty}
        </Badge> */}
        <span aria-hidden="true" className="flex gap-[2px]">
          {Array.from({ length: 5 }, (_, index) => (
            <span
              key={index}
              className={cn(
                "size-1 rounded-full",
                index < fixture.difficulty ? difficultyDotClass : "bg-border",
              )}
            />
          ))}
        </span>
        <strong className="text-[8px] font-bold">{difficultyLabel}</strong>
      </span>
    </Card>
  );
}
