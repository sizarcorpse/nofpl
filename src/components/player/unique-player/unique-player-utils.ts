import type { ElementSummaryUpcomingFixture } from "@/utils/type";

export type FixtureBadgeVariant = "default" | "secondary" | "destructive";

export function getOpponentTeamId(
  fixture: ElementSummaryUpcomingFixture,
): number {
  return fixture.is_home ? fixture.team_a : fixture.team_h;
}

export function formatFixtureDate(
  kickoffTime: string,
  includeWeekday = false,
): string {
  const kickoff = new Date(kickoffTime);

  if (Number.isNaN(kickoff.getTime())) {
    return "Date TBC";
  }

  const options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  };

  if (includeWeekday) {
    options.weekday = "short";
  }

  return new Intl.DateTimeFormat("en-GB", options).format(kickoff);
}

export function getFixtureDifficultyVariant(
  difficulty: number,
): FixtureBadgeVariant {
  if (difficulty <= 2) {
    return "default";
  }

  if (difficulty === 3) {
    return "secondary";
  }

  return "destructive";
}

export function getFixtureDifficultyLabel(difficulty: number): string {
  if (difficulty <= 2) {
    return "EASY";
  }

  if (difficulty === 3) {
    return "MEDIUM";
  }

  return "HARD";
}
