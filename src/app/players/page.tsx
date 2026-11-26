import UniquePlayerEmpty from "@/components/player/unique-player-empty";
import UniquePlayerGrid from "@/components/player/unique-player-grid";
import {
  getCurrentEventUseCase,
  getLeagueManagersUseCase,
} from "@/features/fpl/use-cases/manager";
import { getUniquePlayersUseCase } from "@/features/fpl/use-cases/player";
import { searchParamsCache } from "@/utils/parser";

export default async function PlayersPage(props: PageProps<"/players">) {
  const params = await searchParamsCache.parse(props.searchParams);

  const { id: currentEventId } = await getCurrentEventUseCase();

  const managers = await getLeagueManagersUseCase({
    leagueId: Number(133651),
    page: 1,
    newEntries: 1,
    phase: 1,
  });

  const players = await getUniquePlayersUseCase({
    eventId: currentEventId,
    managers: managers,
    historyCount: "all",
    fixturesCount: 5,
    params,
  });

  if (players.length === 0) {
    return <UniquePlayerEmpty />;
  }

  return (
    <div
      id="players"
      className="w-full grid grid-cols-1 justify-items-center pt-32 lg:pt-20 "
    >
      <UniquePlayerGrid players={players} />
    </div>
  );
}
