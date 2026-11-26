import {
  getBootstrap,
  getElementSummary,
  getLive,
} from "@/features/fpl/api/client";
import { getManagersEventDataUseCase } from "@/features/fpl/use-cases/manager";
import type { SearchParams } from "@/utils/parser";
import type {
  Element,
  ElementSummary,
  EntryEvent,
  LeagueEntry,
  LeagueEntryEventHistory,
  LiveElement,
  UniquePlayer,
} from "@/utils/type";

const OWN_ENTRY_ID = 1666144;
type HistoryCount = number | "all";

export async function getElementSummaryUseCase({
  elementIds,
  fixturesCount,
  historyCount,
}: {
  elementIds: number[];
  fixturesCount?: number;
  historyCount?: HistoryCount;
}): Promise<ElementSummary[]> {
  const summaries = await Promise.all(
    elementIds.map((elementId) => getElementSummary({ elementId }))
  );

  return summaries.map((summary, index) => {
    const fixtures =
      fixturesCount && summary.fixtures.length > fixturesCount
        ? summary.fixtures.slice(0, fixturesCount)
        : summary.fixtures;
    const history =
      typeof historyCount === "number" &&
      historyCount > 0 &&
      summary.history.length > historyCount
        ? summary.history.slice(-historyCount)
        : summary.history;

    return {
      id: elementIds[index],
      fixtures,
      history: history.reverse(),
    };
  });
}

export async function getElementsUseCase({
  elementIds,
}: {
  elementIds: number[];
}): Promise<Element[]> {
  const bootstrap = await getBootstrap();

  if (!bootstrap) {
    throw new Error("No bootstrap data available");
  }

  if (!Array.isArray(bootstrap.elements)) {
    throw new Error("Bootstrap data does not contain player elements");
  }

  const requestedIds = new Set(elementIds);

  
  return bootstrap.elements.filter((element) => requestedIds.has(element.id));
}

export async function getLiveElementsUseCase({
  eventId,
  elementIds,
}: {
  eventId: number;
  elementIds: number[];
}): Promise<LiveElement[]> {
  const live = await getLive({ eventId });

  if (!live || !Array.isArray(live.elements)) {
    throw new Error(`Live data is unavailable for event ${eventId}`);
  }

  const requestedIds = new Set(elementIds);

  return live.elements.filter((element) => requestedIds.has(element.id));
}

type UniquePlayerData = {
  playerIds: number[];
  elements: Element[];
  liveElements: LiveElement[];
  summaries: ElementSummary[];
  managers: LeagueEntryEventHistory[];
  entryEvents: EntryEvent[];
};

function getCaptainCounts(entryEvents: EntryEvent[]): Map<number, number> {
  const captainCounts = new Map<number, number>();

  for (const entryEvent of entryEvents) {
    for (const pick of entryEvent.picks) {
      if (pick.is_captain) {
        captainCounts.set(
          pick.element,
          (captainCounts.get(pick.element) ?? 0) + 1
        );
      }
    }
  }

  return captainCounts;
}

function buildUniquePlayers({
  playerIds,
  elements,
  liveElements,
  summaries,
  managers,
  entryEvents,
}: UniquePlayerData): UniquePlayer[] {
  const elementsById = new Map(elements.map((element) => [element.id, element]));
  const liveById = new Map(
    liveElements.map((element) => [element.id, element.stats])
  );
  const summariesById = new Map(
    summaries.map((summary) => [summary.id, summary])
  );
  const captainCounts = getCaptainCounts(entryEvents);
  const managerPicks = managers.map((manager, index) => {
    const entryEvent = entryEvents[index];

    if (!entryEvent) {
      throw new Error(`Missing event picks for manager ${manager.entry}`);
    }

    return {
      manager,
      picks: new Set(entryEvent.picks.map((pick) => pick.element)),
    };
  });

  return playerIds.map((playerId) => {
    const player = elementsById.get(playerId);
    const live = liveById.get(playerId);
    const summary = summariesById.get(playerId);

    if (!player || !live || !summary) {
      throw new Error(`Player with ID ${playerId} is missing FPL data`);
    }

    const associated: LeagueEntryEventHistory[] = [];
    const dropped: LeagueEntryEventHistory[] = [];
    let isOwnPicked = false;

    for (const { manager, picks } of managerPicks) {
      if (picks.has(playerId)) {
        associated.push(manager);
        isOwnPicked ||= manager.entry === OWN_ENTRY_ID;
      } else {
        dropped.push(manager);
      }
    }

    associated.sort((a, b) => a.entry - b.entry);
    dropped.sort((a, b) => a.entry - b.entry);

    return {
      player: {
        ...player,
        is_own_picked: isOwnPicked,
        captain_count: captainCounts.get(playerId) ?? 0,
      },
      associated,
      dropped,
      live,
      summary,
    };
  });
}

function filterUniquePlayers(
  players: UniquePlayer[],
  params: SearchParams
): UniquePlayer[] {
  let result = players;

  const searchTerm = params.search?.trim().toLowerCase();

  if (searchTerm) {
    result = result.filter(({ player }) => {
      const fullName =
        `${player.first_name} ${player.second_name}`.toLowerCase();
        
      return (
        fullName.includes(searchTerm) ||
        player.web_name.toLowerCase().includes(searchTerm)
      );
    });
  }

  if (params.filter === "own-picked") {
    result = result.filter(({ player }) => player.is_own_picked);
  }

  if (params.club) {
    const clubId = Number.parseInt(params.club, 10);
    result = result.filter(({ player }) => player.team === clubId);
  }

  return result;
}

function sortUniquePlayers(
  players: UniquePlayer[],
  sort: SearchParams["sort"]
): UniquePlayer[] {
  const sortFunctions: Record<
    string,
    (a: UniquePlayer, b: UniquePlayer) => number
  > = {
    "element-type": (a, b) =>
      a.player.element_type - b.player.element_type ||
      a.player.id - b.player.id,
    "most-picked": (a, b) =>
      b.associated.length - a.associated.length || a.player.id - b.player.id,
    club: (a, b) =>
      a.player.team - b.player.team || a.player.id - b.player.id,
    "own-picked": (a, b) =>
      Number(b.player.is_own_picked) - Number(a.player.is_own_picked) ||
      a.player.id - b.player.id,
    "most-points": (a, b) =>
      b.live.total_points - a.live.total_points || a.player.id - b.player.id,
    "most-captains": (a, b) =>
      b.player.captain_count - a.player.captain_count ||
      a.player.id - b.player.id,
    default: (a, b) => a.player.id - b.player.id,
  };

  return [...players].sort(sortFunctions[sort] ?? sortFunctions.default);
}

export async function getUniquePlayersUseCase({
  eventId,
  managers,
  historyCount = 3,
  fixturesCount = 3,
  params,
}: {
  eventId: number;
  managers: LeagueEntry[];
  historyCount?: HistoryCount;
  fixturesCount?: number;
  params: SearchParams;
}): Promise<UniquePlayer[]> {
  const { managers: managersWithHistory, entryEvents } =
    await getManagersEventDataUseCase({ eventId, managers });

  const playerIds = Array.from(
    new Set(
      entryEvents.flatMap((entryEvent) =>
        entryEvent.picks.map((pick) => pick.element)
      )
    )
  ).sort((a, b) => a - b);

  const [elements, liveElements, summaries] = await Promise.all([
    getElementsUseCase({ elementIds: playerIds }),
    getLiveElementsUseCase({ eventId, elementIds: playerIds }),
    getElementSummaryUseCase({
      elementIds: playerIds,
      fixturesCount,
      historyCount,
    }),
  ]);

  const uniquePlayers = buildUniquePlayers({
    playerIds,
    elements,
    liveElements,
    summaries,
    managers: managersWithHistory,
    entryEvents,
  });

  return sortUniquePlayers(filterUniquePlayers(uniquePlayers, params), params.sort);
}
