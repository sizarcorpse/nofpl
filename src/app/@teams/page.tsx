import TeamGrid from "@/components/team-grid";
import {
  getClassicLeague,
  getCurrentEventUseCase,
  getTeamUseCase,
} from "@/utils/db";

export default async function TeamsPage(props: PageProps<"/">) {
  const { id: currentEventId } = await getCurrentEventUseCase();

  const {
    standings: { results: managers },
  } = await getClassicLeague({
    leagueId: Number(133651),
    page: 1,
    newEntries: 1,
    phase: 1,
  });

  const teams = await getTeamUseCase({
    eventId: currentEventId,
    managers: managers,
  });

  return <TeamGrid teams={teams} />;
}
