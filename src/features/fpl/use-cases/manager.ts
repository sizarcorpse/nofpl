import {
  getBootstrap,
  getClassicLeague,
  getEntryEvent,
} from "@/features/fpl/api/client";
import type {
  ClassicLeagueEntry,
  EntryEvent,
  Event,
  LeagueEntry,
  LeagueEntryEventHistory,
} from "@/utils/type";

export async function getCurrentEventUseCase(): Promise<Event> {
  const bootstrap = await getBootstrap();

  if (!bootstrap) {
    throw new Error("Bootstrap data is undefined");
  }

  const currentEvent = bootstrap.events.find((event) => event.is_current);

  if (!currentEvent) {
    throw new Error("No current event found");
  }

  return currentEvent;
}

export async function getLeagueManagersUseCase({
  leagueId,
  page,
  newEntries,
  phase,
}: {
  leagueId: number;
  page: number;
  newEntries: number;
  phase: number;
}): Promise<ClassicLeagueEntry[]> {
  const league = await getClassicLeague({ leagueId, page, newEntries, phase });
  return league.standings.results;
}

export async function getManagersEventDataUseCase({
  eventId,
  managers,
}: {
  eventId: number;
  managers: LeagueEntry[];
}): Promise<{
  managers: LeagueEntryEventHistory[];
  entryEvents: EntryEvent[];
}> {
  const entryEvents = await Promise.all(
    managers.map((manager) => getEntryEvent({ entryId: manager.entry, eventId }))
  );

  const managersWithEventHistory = managers.map((manager, index) => {
    const entryEvent = entryEvents[index];

    if (!entryEvent) {
      throw new Error(`Missing event data for manager ${manager.entry}`);
    }

    const history = entryEvent.entry_history;

    return {
      ...manager,
      ...history,
      league_entry_rank: manager.rank,
      league_entry_rank_sort: manager.rank_sort,
      entry_event_history_rank: history.rank,
      entry_event_history_rank_sort: history.rank_sort,
      entry_event_history_points: history.points,
      entry_event_history_total_points: history.total_points,
    };
  });

  return {
    managers: managersWithEventHistory,
    entryEvents,
  };
}
