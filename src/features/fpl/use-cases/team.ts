import { getManagersEventDataUseCase } from "@/features/fpl/use-cases/manager";
import { getElementsUseCase } from "@/features/fpl/use-cases/player";
import type { LeagueEntry, Team, TeamPlayer } from "@/utils/type";

export async function getTeamUseCase({
  eventId,
  managers,
}: {
  eventId: number;
  managers: LeagueEntry[];
}): Promise<Team[]> {
  const { managers: managersWithHistory, entryEvents } =
    await getManagersEventDataUseCase({ eventId, managers });

  const playerIds = Array.from(
    new Set(
      entryEvents.flatMap((entryEvent) =>
        entryEvent.picks.map((pick) => pick.element)
      )
    )
  );
  const elements = await getElementsUseCase({ elementIds: playerIds });
  const elementsById = new Map(elements.map((element) => [element.id, element]));

  return managersWithHistory.map((manager, index) => {
    const entryEvent = entryEvents[index];

    if (!entryEvent) {
      throw new Error(`Missing event picks for manager ${manager.entry}`);
    }

    const players = entryEvent.picks.map((pick): TeamPlayer => {
      const element = elementsById.get(pick.element);

      if (!element) {
        throw new Error(`Player with ID ${pick.element} not found`);
      }

      return {
        ...element,
        pick: {
          is_captain: pick.is_captain,
          is_vice_captain: pick.is_vice_captain,
          multiplier: pick.multiplier,
          position: pick.position,
        },
      };
    });

    return {
      manager,
      players,
    };
  });
}
