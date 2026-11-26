import ManagerGrid from "@/components/manager/manager-grid";
import {
  getCurrentEventUseCase,
  getLeagueManagersUseCase,
} from "@/features/fpl/use-cases/manager";
import { getTeamUseCase } from "@/features/fpl/use-cases/team";

export default async function TeamsPage(props: PageProps<"/">) {
  const { id: currentEventId } = await getCurrentEventUseCase();

  const managers = await getLeagueManagersUseCase({
    leagueId: Number(133651),
    page: 1,
    newEntries: 1,
    phase: 1,
  });

  const teams = await getTeamUseCase({
    eventId: currentEventId,
    managers: managers,
  });

  return <ManagerGrid teams={teams} />;
}
