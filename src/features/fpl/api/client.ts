import { unstable_cache as cache } from "@/libs/next/unstable-cache";
import type {
  Bootstrap,
  ClassicLeague,
  ElementSummary,
  EntryEvent,
  Live,
} from "@/utils/type";
import { createCacheKey } from "@/utils/utils";
import { revalidateTag } from "next/cache";
import { FPL_API_BASE_URL } from "./endpoints";
import { createApiError, isApiError } from "./errors";

const CACHE_REVALIDATE_SECONDS = 60 * 60 * 2;
const BOOTSTRAP_REVALIDATE_SECONDS = 60 * 15;
const REFRESH_CACHE_TAG = "refresh-on-demand";
const ELEMENT_SUMMARY_MIN_INTERVAL_MS = 1000;
const USER_AGENT = "Mozilla/5.0 (compatible; FPL-Players/1.0)";

let elementSummaryRequestQueue: Promise<void> = Promise.resolve();
let lastElementSummaryRequestAt = 0;

type FplRequestOptions = {
  path: string;
  cacheKey: string;
  cacheTags: string[];
  context: string;
  logMessage: string;
  revalidateSeconds?: number;
};

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function enqueueElementSummaryRequest<T>(
  request: () => Promise<T>
): Promise<T> {
  const queuedRequest = elementSummaryRequestQueue.then(async () => {
    if (lastElementSummaryRequestAt > 0) {
      await delay(ELEMENT_SUMMARY_MIN_INTERVAL_MS);
    }

    try {
      return await request();
    } finally {
      lastElementSummaryRequestAt = Date.now();
    }
  });

  elementSummaryRequestQueue = queuedRequest.then(
    () => undefined,
    () => undefined
  );

  return queuedRequest;
}

async function requestFplApi<T>({
  path,
  cacheKey,
  cacheTags,
  context,
  logMessage,
  revalidateSeconds = CACHE_REVALIDATE_SECONDS,
}: FplRequestOptions): Promise<T> {
  try {
    return await cache(
      async () => {
        const request = () =>
          fetch(`${FPL_API_BASE_URL}/${path}`, {
            headers: { "User-Agent": USER_AGENT },
          });
        const response = path.startsWith("element-summary/")
          ? await enqueueElementSummaryRequest(request)
          : await request();

        if (!response.ok) {
          throw createApiError(
            new Error(response.statusText),
            context,
            response.status
          );
        }

        console.debug(logMessage);
        return (await response.json()) as T;
      },
      [cacheKey],
      {
        revalidate: revalidateSeconds,
        tags: [...cacheTags, REFRESH_CACHE_TAG],
      }
    )();
  } catch (error) {
    if (isApiError(error)) {
      throw error;
    }

    throw createApiError(error, context);
  }
}

export function getBootstrap(): Promise<Bootstrap> {
  return requestFplApi({
    path: "bootstrap-static/",
    cacheKey: JSON.stringify(["bootstrap", BOOTSTRAP_REVALIDATE_SECONDS]),
    cacheTags: [createCacheKey("bootstrap")],
    context: "Failed to fetch bootstrap data",
    logMessage: "[🦠 getBootstrap]",
    revalidateSeconds: BOOTSTRAP_REVALIDATE_SECONDS,
  });
}

export function getLive({ eventId }: { eventId: number }): Promise<Live> {
  return requestFplApi({
    path: `event/${eventId}/live/`,
    cacheKey: JSON.stringify(["live", eventId]),
    cacheTags: [createCacheKey("live", eventId.toString())],
    context: `Failed to fetch live data for event ${eventId}`,
    logMessage: `[🚀 getLive] Event ID: ${eventId}`,
  });
}

export function getEntryEvent({
  entryId,
  eventId,
}: {
  entryId: number;
  eventId: number;
}): Promise<EntryEvent> {
  return requestFplApi({
    path: `entry/${entryId}/event/${eventId}/picks/`,
    cacheKey: JSON.stringify(["entryPicks", entryId, eventId]),
    cacheTags: [
      createCacheKey(
        "picks",
        entryId.toString(),
        "event",
        eventId.toString()
      ),
    ],
    context: `Failed to fetch entry picks for entry ${entryId}, event ${eventId}`,
    logMessage: `[🎯 getEntryEvent] Entry ID: ${entryId}, Event ID: ${eventId}`,
  });
}

export function getClassicLeague({
  leagueId,
  page,
  newEntries,
  phase,
}: {
  leagueId: number;
  page: number;
  newEntries: number;
  phase: number;
}): Promise<ClassicLeague> {
  const searchParams = new URLSearchParams({
    page_new_entries: newEntries.toString(),
    page_standings: page.toString(),
    phase: phase.toString(),
  });

  return requestFplApi({
    path: `leagues-classic/${leagueId}/standings/?${searchParams.toString()}`,
    cacheKey: JSON.stringify({
      "classic-league": { leagueId, page, newEntries, phase },
    }),
    cacheTags: [
      createCacheKey(
        "league",
        leagueId.toString(),
        page.toString(),
        phase.toString()
      ),
    ],
    context: `Failed to fetch classic league ${leagueId}`,
    logMessage: `[📊 getClassicLeague] League ID: ${leagueId}, Page: ${page}, New Entries: ${newEntries}, Phase: ${phase}`,
  });
}

export function getElementSummary({
  elementId,
}: {
  elementId: number;
}): Promise<ElementSummary> {
  return requestFplApi({
    path: `element-summary/${elementId}/`,
    cacheKey: JSON.stringify({ "element-summary": elementId }),
    cacheTags: [
      createCacheKey("element-summary", elementId.toString()),
    ],
    context: `Failed to fetch element summary for player ${elementId}`,
    logMessage: `[📋 getElementSummary] Element ID: ${elementId}`,
  });
}

export async function refreshCacheTag(): Promise<void> {
  try {
    revalidateTag(REFRESH_CACHE_TAG, "max");
    console.debug(`Revalidated tag: ${REFRESH_CACHE_TAG}`);
  } catch (error) {
    throw new Error(
      `Failed to revalidate tag ${REFRESH_CACHE_TAG}: ${error}`
    );
  }
}
