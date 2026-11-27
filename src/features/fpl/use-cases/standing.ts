import { getClassicLeague } from "@/features/fpl/api/client";
import type { ClassicLeagueStandings } from "@/utils/type";

export async function getLeagueStandingsUseCase({
  leagueId,
  page,
  phase,
}: {
  leagueId: number;
  page: number;
  phase: number;
}): Promise<ClassicLeagueStandings> {
  const league = await getClassicLeague({
    leagueId,
    page,
    newEntries: 1,
    phase,
  });

  return league.standings;
}
