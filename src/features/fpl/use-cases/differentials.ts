import {
  getBootstrap,
  getClassicLeague,
  getElementSummary,
  getEntryEvent,
  getEntryHistory,
  getFixtures,
  getLive,
} from "@/features/fpl/api/client";
import { isApiError } from "@/features/fpl/api/errors";
import type {
  ClassicLeagueEntry,
  Element,
  ElementSummary,
  ElementSummaryFixture,
  ElementType,
  EntryEvent,
  EntryHistoryEvent,
  EntryEventPick,
  Event,
  Fixture,
  FplTeam,
  LiveElement,
  LiveElementExplain,
  LiveElementStats,
  TeamPlayer,
} from "@/utils/type";

const LEAGUE_ID = 133651;
const EXPECTED_MANAGER_COUNT = 18;
const MAX_PICK_RETRIES = 3;
const MAX_SUMMARY_RETRIES = 3;
const PICK_RETRY_BASE_DELAY_MS = 1000;
const SUMMARY_RETRY_BASE_DELAY_MS = 200;
const GROUP_B_SIZE = 10;

type PositionKey = "GKP" | "DEF" | "MID" | "FWD" | "UNK";
type Trend = "Rising" | "Falling" | "Stable" | "Not available from API";
type RegressionSignal =
  | "Likely to regress"
  | "Likely to bounce back"
  | "No regression signal"
  | "No xG data"
  | "Not applicable";
type PointSourceFlag = "Spike" | "Steady" | "Not available from API";
type RotationRisk = "Low" | "Moderate" | "High" | "Limited data";

export interface FixtureSummary {
  gameweekId: number | null;
  opponent: string | null;
  venue: "H" | "A" | null;
  difficulty: number | null;
  opponentDefenceRank: number | null;
}

export interface PointSourceTotals {
  goals: number | null;
  assists: number | null;
  cleanSheets: number | null;
  bonus: number | null;
  saves: number | null;
  appearance: number | null;
}

export interface DifferentialPlayerAnalysis {
  playerId: number;
  playerCode: number | null;
  teamId: number | null;
  name: string | null;
  team: string | null;
  position: string | null;
  price: number | null;
  gameweekPoints: Array<number | null>;
  minutesByGameweek: Array<number | null>;
  last3Total: number | null;
  last3Average: number | null;
  last3PlayedMatches: number | null;
  seasonAverage: number | null;
  trend: Trend;
  starts: number | null;
  subAppearances: number | null;
  scheduledMatches: number | null;
  startRate: number | null;
  rotationRisk: RotationRisk;
  consistency: {
    fivePlus: number | null;
    twoOrFewer: number | null;
    sample: number | null;
    unit: "matches" | "gameweeks" | "Not available from API";
  };
  pointSources: PointSourceTotals;
  pointSourceFlag: PointSourceFlag;
  spikeShare: number | null;
  xGPerGame: number | null;
  xAPerGame: number | null;
  xGIPerGame: number | null;
  threatPerGame: number | null;
  regression: RegressionSignal;
  availability: {
    status: string | null;
    chanceOfPlaying: number | null;
    news: string | null;
  };
  nextThreeFixtures: FixtureSummary[];
  averageFixtureDifficulty: number | null;
  fixtureDifficultySample: number;
  prediction: {
    floor: number | null;
    likely: number | null;
    ceiling: number | null;
    baseline: number | null;
    last6Average: number | null;
    last6Used: number | null;
    last6Source: string;
    sameOpponentNote: string | null;
  };
}

export interface MyDifferential extends DifferentialPlayerAnalysis {
  leagueOwners: number;
  starterBench: "Starter" | "Bench" | "Not available from API";
  verdict: "KEEP" | "WATCH" | "SELL";
  reason: string;
}

export interface DifferentialOwner {
  owner: string | null;
  ownerId: number;
}

export interface BestDifferential extends DifferentialPlayerAnalysis {
  rank: number;
  ownedBy: DifferentialOwner[];
  score: number | null;
  labels: string[];
  reason: string;
}

export interface DifferentialReport {
  manager: {
    player_name: string | null;
    entry_name: string | null;
    league_entry_rank: number | null;
    entry_event_history_total_points: number | null;
    entry_event_history_points: number | null;
    value: number | null;
  };
  currentSquad: TeamPlayer[] | null;
  managerHistory: EntryHistoryEvent[];
  dataTimestamp: string;
  gameweekIds: number[];
  latestGameweekId: number;
  nextGameweekId: number | null;
  maxOtherManagers: number;
  managerCount: number;
  successfulManagerCount: number;
  skippedManagers: string[];
  viewedManagerPicksAvailable: boolean;
  myDifferentials: MyDifferential[];
  bestDifferentials: BestDifferential[];
}

interface GameweekSnapshot {
  gameweekId: number;
  liveElement: LiveElement | null;
  points: number | null;
  minutes: number | null;
  starts: number | null;
}

interface MatchSample {
  gameweekId: number;
  fixtureId: number | null;
  points: number | null;
  minutes: number | null;
}

interface WorkingPlayer extends DifferentialPlayerAnalysis {
  element: Element | null;
  positionKey: PositionKey;
  nextGameweekFixtures: Fixture[];
  matchSamples: MatchSample[];
  volatility: number | null;
  xgiExpectedPointsPerGame: number | null;
  underlyingSafety: number | null;
  minutesSecurity: number | null;
  score: number | null;
  summaryRequested: boolean;
  summaryFailure: string | null;
  h2hFactors: Map<number, number>;
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function toNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function getText(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
}

function sumComplete(values: Array<number | null>): number | null {
  if (values.length === 0 || values.some((value) => value === null)) {
    return null;
  }

  return values.reduce<number>((total, value) => total + (value ?? 0), 0);
}

function average(values: number[]): number | null {
  if (values.length === 0) {
    return null;
  }

  return values.reduce((total, value) => total + value, 0) / values.length;
}

function getPositionKey(
  elementTypeId: number | undefined,
  elementTypes: ElementType[]
): PositionKey {
  const elementType = elementTypes.find(({ id }) => id === elementTypeId);
  const label =
    `${elementType?.singular_name_short ?? ""} ${elementType?.singular_name ?? ""}`.toUpperCase();

  if (label.includes("GKP") || label.includes("GOALKEEPER")) {
    return "GKP";
  }
  if (label.includes("DEF")) {
    return "DEF";
  }
  if (label.includes("MID")) {
    return "MID";
  }
  if (label.includes("FWD") || label.includes("FORWARD")) {
    return "FWD";
  }

  return "UNK";
}

function getPositionName(
  elementTypeId: number | undefined,
  elementTypes: ElementType[]
): string | null {
  return getText(
    elementTypes.find(({ id }) => id === elementTypeId)?.singular_name
  );
}

function getLatestFinishedOrLiveEvent(
  events: Event[],
  fixtures: Fixture[]
): Event {
  const startedEventIds = new Set<number>();

  for (const fixture of fixtures) {
    if (fixture.event !== null && fixture.started) {
      startedEventIds.add(fixture.event);
    }
  }

  const latestEvent = events
    .filter(
      (event) => event.finished || (event.is_current && startedEventIds.has(event.id))
    )
    .reduce<Event | undefined>(
      (latest, event) => (!latest || event.id > latest.id ? event : latest),
      undefined
    );

  if (!latestEvent) {
    throw new Error("No finished or live gameweek was found in FPL data.");
  }

  return latestEvent;
}

function getLastThreeEvents(events: Event[], latestEvent: Event): Event[] {
  return events
    .filter(
      (event) =>
        event.id <= latestEvent.id &&
        (event.finished || event.id === latestEvent.id)
    )
    .sort((left, right) => left.id - right.id)
    .slice(-3);
}

function getNextEvent(events: Event[], latestEvent: Event): Event | null {
  return (
    events.find((event) => event.is_next && event.id > latestEvent.id) ??
    events
      .filter((event) => event.id > latestEvent.id)
      .sort((left, right) => left.id - right.id)[0] ??
    null
  );
}

async function getEntryEventWithRetry({
  entryId,
  eventId,
}: {
  entryId: number;
  eventId: number;
}): Promise<EntryEvent | null> {
  let retries = 0;

  while (true) {
    try {
      return await getEntryEvent({ entryId, eventId });
    } catch (error) {
      if (!isApiError(error) || error.statusCode !== 429) {
        throw error;
      }

      if (retries >= MAX_PICK_RETRIES) {
        return null;
      }

      await delay(PICK_RETRY_BASE_DELAY_MS * 2 ** retries);
      retries += 1;
    }
  }
}

async function getElementSummaryWithRetry(
  elementId: number
): Promise<{ summary: ElementSummary | null; failure: string | null }> {
  let retries = 0;

  while (true) {
    try {
      return {
        summary: await getElementSummary({ elementId }),
        failure: null,
      };
    } catch (error) {
      if (
        isApiError(error) &&
        error.statusCode === 429 &&
        retries < MAX_SUMMARY_RETRIES
      ) {
        await delay(SUMMARY_RETRY_BASE_DELAY_MS * 2 ** retries);
        retries += 1;
        continue;
      }

      return {
        summary: null,
        failure: isApiError(error)
          ? error.message
          : error instanceof Error
            ? error.message
            : String(error),
      };
    }
  }
}

function getManagerName(manager: ClassicLeagueEntry): string {
  return getText(manager.player_name) ?? "Not available from API";
}

function getLatestFixturesForTeam({
  teamId,
  fixtures,
  nextGameweekId,
}: {
  teamId: number | null;
  fixtures: Fixture[];
  nextGameweekId: number | null;
}): Fixture[] {
  if (teamId === null || nextGameweekId === null) {
    return [];
  }

  return fixtures
    .filter(
      (fixture) =>
        fixture.event !== null &&
        fixture.event >= nextGameweekId &&
        !fixture.finished &&
        (fixture.team_h === teamId || fixture.team_a === teamId)
    )
    .sort((left, right) => {
      const eventDifference = (left.event ?? 0) - (right.event ?? 0);
      if (eventDifference !== 0) {
        return eventDifference;
      }

      const leftKickoff = Date.parse(left.kickoff_time ?? "");
      const rightKickoff = Date.parse(right.kickoff_time ?? "");
      if (Number.isFinite(leftKickoff) && Number.isFinite(rightKickoff)) {
        return leftKickoff - rightKickoff;
      }

      return left.id - right.id;
    })
    .slice(0, 3);
}

function getFixtureCountForTeamEvent(
  teamId: number | null,
  eventId: number,
  fixtures: Fixture[]
): number {
  if (teamId === null) {
    return 0;
  }

  return fixtures.filter(
    (fixture) =>
      fixture.event === eventId &&
      (fixture.finished || fixture.started) &&
      (fixture.team_h === teamId || fixture.team_a === teamId)
  ).length;
}

function getDefenceRank(
  opponent: FplTeam | undefined,
  isHome: boolean,
  teams: FplTeam[]
): number | null {
  if (!opponent) {
    return null;
  }

  const strength = toNumber(
    isHome ? opponent.strength_defence_away : opponent.strength_defence_home
  );

  if (strength === null) {
    return null;
  }

  const strengths = teams
    .map((team) =>
      toNumber(
        isHome ? team.strength_defence_away : team.strength_defence_home
      )
    )
    .filter((value): value is number => value !== null);

  return 1 + strengths.filter((value) => value < strength).length;
}

function makeFixtureSummary(
  fixture: Fixture,
  teamId: number,
  teamsById: Map<number, FplTeam>,
  teams: FplTeam[]
): FixtureSummary {
  const isHome = fixture.team_h === teamId;
  const opponentId = isHome ? fixture.team_a : fixture.team_h;
  const opponent = teamsById.get(opponentId);

  return {
    gameweekId: fixture.event,
    opponent: getText(opponent?.short_name) ?? getText(opponent?.name),
    venue: isHome ? "H" : "A",
    difficulty: toNumber(
      isHome ? fixture.team_h_difficulty : fixture.team_a_difficulty
    ),
    opponentDefenceRank: getDefenceRank(opponent, isHome, teams),
  };
}

function hasCompleteMatchExplain(
  snapshots: GameweekSnapshot[],
  teamId: number | null,
  fixtures: Fixture[]
): boolean {
  if (teamId === null) {
    return false;
  }

  return snapshots.every((snapshot) => {
    const scheduledFixtures = getFixtureCountForTeamEvent(
      teamId,
      snapshot.gameweekId,
      fixtures
    );

    if (scheduledFixtures === 0) {
      return true;
    }

    const explain = snapshot.liveElement?.explain;
    return (
      Array.isArray(explain) &&
      explain.length >= scheduledFixtures &&
      explain.every((match) => Array.isArray(match.stats))
    );
  });
}

function sumExplainPoints(
  explains: LiveElementExplain[],
  identifier: string
): number | null {
  let total = 0;

  for (const explain of explains) {
    if (!Array.isArray(explain.stats)) {
      return null;
    }

    for (const stat of explain.stats) {
      if (stat.identifier !== identifier) {
        continue;
      }

      const points = toNumber(stat.points);
      if (points === null) {
        return null;
      }
      total += points;
    }
  }

  return total;
}

function getPointSources({
  snapshots,
  matchExplainAvailable,
  position,
  teamId,
  fixtures,
}: {
  snapshots: GameweekSnapshot[];
  matchExplainAvailable: boolean;
  position: PositionKey;
  teamId: number | null;
  fixtures: Fixture[];
}): PointSourceTotals {
  const explains = snapshots.flatMap(
    (snapshot) => snapshot.liveElement?.explain ?? []
  );

  if (matchExplainAvailable) {
    return {
      goals: sumExplainPoints(explains, "goals_scored"),
      assists: sumExplainPoints(explains, "assists"),
      cleanSheets: sumExplainPoints(explains, "clean_sheets"),
      bonus: sumExplainPoints(explains, "bonus"),
      saves: position === "GKP" ? sumExplainPoints(explains, "saves") : 0,
      appearance: sumExplainPoints(explains, "minutes"),
    };
  }

  const stats = snapshots.map((snapshot) => snapshot.liveElement?.stats ?? null);
  const goals = sumComplete(
    stats.map((item) => (item ? toNumber(item.goals_scored) : null))
  );
  const assists = sumComplete(
    stats.map((item) => (item ? toNumber(item.assists) : null))
  );
  const cleanSheets = sumComplete(
    stats.map((item) => (item ? toNumber(item.clean_sheets) : null))
  );
  const bonus = sumComplete(
    stats.map((item) => (item ? toNumber(item.bonus) : null))
  );
  const saves = sumComplete(
    stats.map((item) => (item ? toNumber(item.saves) : null))
  );
  const minutes = stats.map((item) =>
    item ? toNumber(item.minutes) : null
  );
  const hasDoubleGameweek = snapshots.some(
    (snapshot) =>
      getFixtureCountForTeamEvent(
        teamId,
        snapshot.gameweekId,
        fixtures
      ) > 1
  );

  const goalPointsByPosition: Record<PositionKey, number | null> = {
    GKP: 10,
    DEF: 6,
    MID: 5,
    FWD: 4,
    UNK: null,
  };
  const cleanSheetPointsByPosition: Record<PositionKey, number | null> = {
    GKP: 4,
    DEF: 4,
    MID: 1,
    FWD: 0,
    UNK: null,
  };

  return {
    goals:
      goals === null || goalPointsByPosition[position] === null
        ? null
        : goals * (goalPointsByPosition[position] ?? 0),
    assists: assists === null ? null : assists * 3,
    cleanSheets:
      cleanSheets === null ||
      cleanSheetPointsByPosition[position] === null
        ? null
        : cleanSheets * (cleanSheetPointsByPosition[position] ?? 0),
    bonus,
    saves:
      position !== "GKP"
        ? 0
        : saves === null || hasDoubleGameweek
          ? null
          : sumComplete(
              stats.map((item) =>
                item ? Math.floor((toNumber(item.saves) ?? 0) / 3) : null
              )
            ),
    appearance:
      hasDoubleGameweek
        ? null
        : sumComplete(
            minutes.map((value) =>
              value === null ? null : value >= 60 ? 2 : value > 0 ? 1 : 0
            )
          ),
  };
}

function getStandardDeviation(values: number[]): number | null {
  if (values.length < 2) {
    return null;
  }

  const mean = values.reduce((total, value) => total + value, 0) / values.length;
  const variance =
    values.reduce((total, value) => total + (value - mean) ** 2, 0) /
    values.length;

  return Math.sqrt(variance);
}

function getTrend(
  recentAverage: number | null,
  seasonAverage: number | null
): Trend {
  if (recentAverage === null || seasonAverage === null) {
    return "Not available from API";
  }

  if (seasonAverage === 0) {
    return recentAverage > 0 ? "Rising" : "Stable";
  }

  const difference = recentAverage - seasonAverage;
  const threshold = Math.abs(seasonAverage) * 0.2;

  if (difference >= threshold) {
    return "Rising";
  }
  if (difference <= -threshold) {
    return "Falling";
  }

  return "Stable";
}

function getRegressionSignal({
  position,
  games,
  pointsPerGame,
  xgiPerGame,
  threatPerGame,
  xgiExpectedPointsPerGame,
}: {
  position: PositionKey;
  games: number | null;
  pointsPerGame: number | null;
  xgiPerGame: number | null;
  threatPerGame: number | null;
  xgiExpectedPointsPerGame: number | null;
}): RegressionSignal {
  if (position === "GKP") {
    return "Not applicable";
  }

  if (
    games === null ||
    games < 3 ||
    pointsPerGame === null ||
    xgiPerGame === null ||
    threatPerGame === null ||
    xgiExpectedPointsPerGame === null
  ) {
    return "No xG data";
  }

  if (
    pointsPerGame >= xgiExpectedPointsPerGame + 2 &&
    xgiPerGame <= 0.3 &&
    threatPerGame <= 20
  ) {
    return "Likely to regress";
  }

  if (
    pointsPerGame <= xgiExpectedPointsPerGame - 2 &&
    xgiPerGame >= 0.5
  ) {
    return "Likely to bounce back";
  }

  return "No regression signal";
}

function getSpike({
  weeklyPoints,
  matchSamples,
  matchExplainAvailable,
}: {
  weeklyPoints: Array<number | null>;
  matchSamples: MatchSample[];
  matchExplainAvailable: boolean;
}): { flag: PointSourceFlag; share: number | null } {
  const values = matchExplainAvailable
    ? matchSamples.map((sample) => sample.points)
    : weeklyPoints;

  if (values.length === 0 || values.some((value) => value === null)) {
    return { flag: "Not available from API", share: null };
  }

  const points = values.filter(
    (value): value is number => value !== null
  );
  if (points.length !== values.length) {
    return { flag: "Not available from API", share: null };
  }
  const total = points.reduce((sum, value) => sum + value, 0);

  if (total <= 0) {
    return { flag: "Steady", share: 0 };
  }

  const share = Math.max(...points) / total;
  return {
    flag: share > 0.6 ? "Spike" : "Steady",
    share,
  };
}

function getLiveMetricPerMatch(
  snapshots: GameweekSnapshot[],
  select: (stats: LiveElementStats) => unknown,
  matchCount: number
): number | null {
  if (matchCount <= 0) {
    return null;
  }

  const total = sumComplete(
    snapshots.map((snapshot) =>
      snapshot.liveElement ? toNumber(select(snapshot.liveElement.stats)) : null
    )
  );

  return total === null ? null : total / matchCount;
}

function getXgiExpectedPointsPerGame({
  position,
  xGPerGame,
  xAPerGame,
  pointSources,
  matchCount,
}: {
  position: PositionKey;
  xGPerGame: number | null;
  xAPerGame: number | null;
  pointSources: PointSourceTotals;
  matchCount: number | null;
}): number | null {
  const goalPointsByPosition: Record<PositionKey, number | null> = {
    GKP: 10,
    DEF: 6,
    MID: 5,
    FWD: 4,
    UNK: null,
  };

  if (
    position === "GKP" ||
    goalPointsByPosition[position] === null ||
    xGPerGame === null ||
    xAPerGame === null ||
    matchCount === null ||
    matchCount <= 0 ||
    pointSources.appearance === null ||
    pointSources.cleanSheets === null ||
    pointSources.saves === null
  ) {
    return null;
  }

  return (
    pointSources.appearance / matchCount +
    xGPerGame * (goalPointsByPosition[position] ?? 0) +
    xAPerGame * 3 +
    pointSources.cleanSheets / matchCount +
    pointSources.saves / matchCount
  );
}

function getFixtureAverages(fixtures: FixtureSummary[]): {
  averageDifficulty: number | null;
  sample: number;
} {
  const difficulties = fixtures
    .map((fixture) => fixture.difficulty)
    .filter((value): value is number => value !== null);

  return {
    averageDifficulty: average(difficulties),
    sample: difficulties.length,
  };
}

function buildPlayerAnalysis({
  playerId,
  element,
  gameweeks,
  liveByEventId,
  fixtures,
  nextEvent,
  teams,
  elementTypes,
}: {
  playerId: number;
  element: Element | null;
  gameweeks: Event[];
  liveByEventId: Map<number, Map<number, LiveElement>>;
  fixtures: Fixture[];
  nextEvent: Event | null;
  teams: FplTeam[];
  elementTypes: ElementType[];
}): WorkingPlayer {
  const teamId = toNumber(element?.team);
  const positionKey = getPositionKey(element?.element_type, elementTypes);
  const snapshots = gameweeks.map((event): GameweekSnapshot => {
    const liveElement = liveByEventId.get(event.id)?.get(playerId) ?? null;

    return {
      gameweekId: event.id,
      liveElement,
      points: toNumber(liveElement?.stats?.total_points),
      minutes: toNumber(liveElement?.stats?.minutes),
      starts: toNumber(liveElement?.stats?.starts),
    };
  });
  const matchExplainAvailable = hasCompleteMatchExplain(
    snapshots,
    teamId,
    fixtures
  );
  const matchSamples = matchExplainAvailable
    ? snapshots.flatMap((snapshot): MatchSample[] =>
        (snapshot.liveElement?.explain ?? []).map((explain) => {
          const pointValues = explain.stats.map((stat) => toNumber(stat.points));
          const points =
            pointValues.length === 0 ? 0 : sumComplete(pointValues);
          const minutes = toNumber(
            explain.stats.find((stat) => stat.identifier === "minutes")?.value
          );

          return {
            gameweekId: snapshot.gameweekId,
            fixtureId: toNumber(explain.fixture),
            points,
            minutes,
          };
        })
      )
    : snapshots
        .filter(
          (snapshot) => snapshot.points !== null || snapshot.minutes !== null
        )
        .map((snapshot) => ({
          gameweekId: snapshot.gameweekId,
          fixtureId: null,
          points: snapshot.points,
          minutes: snapshot.minutes,
        }));
  const playedSamples = matchSamples.filter(
    (sample) => sample.minutes !== null && sample.minutes > 0
  );
  const knownPlayedSamples = playedSamples.filter(
    (sample) => sample.points !== null
  );
  const last3Average =
    knownPlayedSamples.length > 0 &&
    knownPlayedSamples.length === playedSamples.length
      ? average(knownPlayedSamples.map((sample) => sample.points as number))
      : null;
  const gameweekPoints = snapshots.map((snapshot) => snapshot.points);
  const minutesByGameweek = snapshots.map((snapshot) => snapshot.minutes);
  const last3Total = sumComplete(gameweekPoints);
  const scheduledMatches =
    teamId === null
      ? null
      : snapshots.reduce(
          (total, snapshot) =>
            total +
            getFixtureCountForTeamEvent(teamId, snapshot.gameweekId, fixtures),
          0
        );
  const starts = sumComplete(snapshots.map((snapshot) => snapshot.starts));
  const startRate =
    scheduledMatches !== null && scheduledMatches > 0 && starts !== null
      ? starts / scheduledMatches
      : null;
  const canCountSubAppearances =
    matchExplainAvailable ||
    snapshots.every(
      (snapshot) =>
        getFixtureCountForTeamEvent(
          teamId,
          snapshot.gameweekId,
          fixtures
        ) <= 1
    );
  const playedSampleCount = matchExplainAvailable
    ? playedSamples.length
    : snapshots.filter(
        (snapshot) => snapshot.minutes !== null && snapshot.minutes > 0
      ).length;
  const subAppearances =
    starts !== null &&
    canCountSubAppearances &&
    knownPlayedSamples.length === playedSamples.length
      ? Math.max(0, playedSampleCount - starts)
      : null;
  const pointSources = getPointSources({
    snapshots,
    matchExplainAvailable,
    position: positionKey,
    teamId,
    fixtures,
  });
  const consistencySamples = matchExplainAvailable
    ? playedSamples
    : snapshots
        .filter(
          (snapshot) => snapshot.minutes !== null && snapshot.minutes > 0
        )
        .map((snapshot) => ({
          gameweekId: snapshot.gameweekId,
          fixtureId: null,
          points: snapshot.points,
          minutes: snapshot.minutes,
        }));
  const consistencyIsComplete = matchExplainAvailable
    ? consistencySamples.every((sample) => sample.points !== null)
    : snapshots.every(
        (snapshot) =>
          snapshot.points !== null && snapshot.minutes !== null
      );
  const consistency = consistencyIsComplete
    ? {
        fivePlus: consistencySamples.filter(
          (sample) => (sample.points ?? 0) >= 5
        ).length,
        twoOrFewer: consistencySamples.filter(
          (sample) => (sample.points ?? 0) <= 2
        ).length,
        sample: consistencySamples.length,
        unit: matchExplainAvailable ? ("matches" as const) : ("gameweeks" as const),
      }
    : {
        fivePlus: null,
        twoOrFewer: null,
        sample: null,
        unit: "Not available from API" as const,
      };
  const spike = getSpike({
    weeklyPoints: gameweekPoints,
    matchSamples,
    matchExplainAvailable,
  });
  const seasonAverage = toNumber(element?.points_per_game);
  const xGPerGame = getLiveMetricPerMatch(
    snapshots,
    (stats) => stats.expected_goals,
    knownPlayedSamples.length
  );
  const xAPerGame = getLiveMetricPerMatch(
    snapshots,
    (stats) => stats.expected_assists,
    knownPlayedSamples.length
  );
  const xgiPerGame =
    getLiveMetricPerMatch(
      snapshots,
      (stats) => stats.expected_goal_involvements,
      knownPlayedSamples.length
    ) ??
    (xGPerGame !== null && xAPerGame !== null
      ? xGPerGame + xAPerGame
      : null);
  const threatPerGame = getLiveMetricPerMatch(
    snapshots,
    (stats) => stats.threat,
    knownPlayedSamples.length
  );
  const xgiExpectedPointsPerGame = getXgiExpectedPointsPerGame({
    position: positionKey,
    xGPerGame,
    xAPerGame,
    pointSources,
    matchCount: knownPlayedSamples.length,
  });
  const regression = getRegressionSignal({
    position: positionKey,
    games: knownPlayedSamples.length,
    pointsPerGame: last3Average,
    xgiPerGame,
    threatPerGame,
    xgiExpectedPointsPerGame,
  });
  const trend = getTrend(last3Average, seasonAverage);
  const status = getText(element?.status);
  const chanceOfPlaying = toNumber(element?.chance_of_playing_next_round);
  const news = getText(element?.news);
  const latestFixtures = getLatestFixturesForTeam({
    teamId,
    fixtures,
    nextGameweekId: nextEvent?.id ?? null,
  });
  const nextGameweekFixtures =
    teamId === null || nextEvent === null
      ? []
      : fixtures.filter(
          (fixture) =>
            fixture.event === nextEvent.id &&
            !fixture.finished &&
            (fixture.team_h === teamId || fixture.team_a === teamId)
        );
  const fixtureSummaries =
    teamId === null
      ? []
      : latestFixtures.map((fixture) =>
          makeFixtureSummary(
            fixture,
            teamId,
            new Map(teams.map((team) => [team.id, team])),
            teams
          )
        );
  const fixtureAverage = getFixtureAverages(fixtureSummaries);
  const volatilityValues = (
    matchExplainAvailable
      ? playedSamples
      : snapshots.filter(
          (snapshot) => snapshot.minutes !== null && snapshot.minutes > 0
        )
  )
    .map((sample) => sample.points)
    .filter((value): value is number => value !== null);
  const volatility = getStandardDeviation(volatilityValues);
  const minutesSecurity =
    startRate === null
      ? null
      : startRate *
        (chanceOfPlaying === null ? 1 : chanceOfPlaying / 100);
  const goalPointsByPosition: Record<PositionKey, number | null> = {
    GKP: 10,
    DEF: 6,
    MID: 5,
    FWD: 4,
    UNK: null,
  };
  const underlyingSafety =
    positionKey === "GKP" ||
    xgiExpectedPointsPerGame === null ||
    last3Average === null ||
    goalPointsByPosition[positionKey] === null
      ? null
      : last3Average <= 0 && xgiExpectedPointsPerGame <= 0
        ? 0.5
        : Math.max(
            0,
            Math.min(
              1,
              xgiExpectedPointsPerGame /
                Math.max(last3Average, xgiExpectedPointsPerGame)
            )
          );

  const playerTeam = teams.find((team) => team.id === teamId);
  const nowCost = toNumber(element?.now_cost);
  const analysis: WorkingPlayer = {
    playerId,
    playerCode: toNumber(element?.code),
    teamId,
    name: getText(element?.web_name),
    team: getText(playerTeam?.short_name) ?? getText(playerTeam?.name),
    position: getPositionName(element?.element_type, elementTypes),
    price: nowCost === null ? null : nowCost / 10,
    gameweekPoints,
    minutesByGameweek,
    last3Total,
    last3Average,
    last3PlayedMatches: matchExplainAvailable
      ? playedSamples.length
      : snapshots.filter(
          (snapshot) => snapshot.minutes !== null && snapshot.minutes > 0
        ).length,
    seasonAverage,
    trend,
    starts,
    subAppearances,
    scheduledMatches,
    startRate,
    rotationRisk:
      startRate === null || scheduledMatches === null || scheduledMatches < 3
        ? "Limited data"
        : startRate < 0.5
          ? "High"
          : startRate < 0.8
            ? "Moderate"
            : "Low",
    consistency,
    pointSources,
    pointSourceFlag: spike.flag,
    spikeShare: spike.share,
    xGPerGame,
    xAPerGame,
    xGIPerGame: xgiPerGame,
    threatPerGame,
    regression,
    availability: {
      status,
      chanceOfPlaying,
      news,
    },
    nextThreeFixtures: fixtureSummaries,
    averageFixtureDifficulty: fixtureAverage.averageDifficulty,
    fixtureDifficultySample: fixtureAverage.sample,
    prediction: {
      floor: null,
      likely: null,
      ceiling: null,
      baseline: null,
      last6Average: null,
      last6Used: seasonAverage,
      last6Source: "Season average (element-summary not requested)",
      sameOpponentNote: null,
    },
    element,
    positionKey,
    nextGameweekFixtures,
    matchSamples,
    volatility,
    xgiExpectedPointsPerGame,
    underlyingSafety,
    minutesSecurity,
    score: null,
    summaryRequested: false,
    summaryFailure: null,
    h2hFactors: new Map<number, number>(),
  };

  return analysis;
}

function getLastSixAverage(
  history: ElementSummaryFixture[],
  latestGameweekId: number
): number | null {
  const firstGameweekId = Math.max(1, latestGameweekId - 5);
  const points = history
    .filter(
      (match) =>
        match.round >= firstGameweekId &&
        match.round <= latestGameweekId &&
        match.minutes > 0
    )
    .map((match) => toNumber(match.total_points))
    .filter((value): value is number => value !== null);

  return average(points);
}

function getSameOpponentFactors(
  player: WorkingPlayer,
  history: ElementSummaryFixture[],
  teams: FplTeam[]
): { factors: Map<number, number>; note: string } {
  const teamsById = new Map<number, FplTeam>(
    teams.map((team): [number, FplTeam] => [team.id, team])
  );
  const factors = new Map<number, number>();
  const notes = player.nextGameweekFixtures.map((fixture) => {
    const isHome = fixture.team_h === player.teamId;
    const opponentId = isHome ? fixture.team_a : fixture.team_h;
    const opponent =
      getText(teamsById.get(opponentId)?.short_name) ??
      getText(teamsById.get(opponentId)?.name) ??
      "Not available from API";
    const matches = history.filter(
      (match) => match.opponent_team === opponentId && match.minutes > 0
    );
    const averagePoints = average(
      matches
        .map((match) => toNumber(match.total_points))
        .filter((value): value is number => value !== null)
    );

    if (
      matches.length < 2 ||
      averagePoints === null ||
      player.seasonAverage === null
    ) {
      factors.set(fixture.id, 1);
      return `${opponent}: ${matches.length} prior matches; no adjustment`;
    }

    const factor =
      averagePoints > player.seasonAverage
        ? 1.05
        : averagePoints < player.seasonAverage
          ? 0.95
          : 1;
    factors.set(fixture.id, factor);

    return `${opponent}: ${averagePoints.toFixed(1)} points over ${matches.length} matches (${factor > 1 ? "+5%" : factor < 1 ? "-5%" : "no change"})`;
  });

  return {
    factors,
    note:
      notes.length > 0
        ? notes.join("; ")
        : "No next-gameweek opponent history available from API.",
  };
}

function updatePrediction(
  player: WorkingPlayer,
  nextGameweekId: number | null
): void {
  const last6Used = player.prediction.last6Average ?? player.seasonAverage;
  const last6Source =
    player.prediction.last6Average !== null
      ? "Last six matches"
      : player.summaryFailure
        ? "Season average (element-summary unavailable)"
        : player.summaryRequested
          ? "Season average (last-six data unavailable)"
          : "Season average (element-summary not requested)";
  const baseline =
    player.last3Average !== null &&
    last6Used !== null &&
    player.seasonAverage !== null
      ? 0.5 * player.last3Average +
        0.3 * last6Used +
        0.2 * player.seasonAverage
      : null;

  player.prediction.last6Used = last6Used;
  player.prediction.last6Source = last6Source;
  player.prediction.baseline = baseline;

  if (nextGameweekId === null || player.teamId === null) {
    player.prediction.floor = null;
    player.prediction.likely = null;
    player.prediction.ceiling = null;
    return;
  }

  if (player.nextGameweekFixtures.length === 0) {
    player.prediction.floor = 0;
    player.prediction.likely = 0;
    player.prediction.ceiling = 0;
    return;
  }

  if (baseline === null) {
    player.prediction.floor = null;
    player.prediction.likely = null;
    player.prediction.ceiling = null;
    return;
  }

  const fixtureFactors = player.nextGameweekFixtures.map((fixture) => {
    const difficulty = toNumber(
      fixture.team_h === player.teamId
        ? fixture.team_h_difficulty
        : fixture.team_a_difficulty
    );
    const difficultyFactor =
      difficulty !== null && difficulty <= 2
        ? 1.1
        : difficulty !== null && difficulty >= 4
          ? 0.9
          : 1;
    const venueFactor = fixture.team_h === player.teamId ? 1.05 : 0.95;
    const opponentFactor = player.h2hFactors.get(fixture.id) ?? 1;

    return difficultyFactor * venueFactor * opponentFactor;
  });
  const fixtureFactorSum = fixtureFactors.reduce(
    (total, factor) => total + factor,
    0
  );
  const chanceFactor =
    player.availability.chanceOfPlaying === null
      ? 1
      : player.availability.chanceOfPlaying / 100;
  const startFactor = player.startRate === null ? 1 : player.startRate;
  const minutesFactor = chanceFactor * startFactor;
  let likely = baseline * fixtureFactorSum * minutesFactor;

  if (
    player.regression === "Likely to regress" &&
    player.xgiExpectedPointsPerGame !== null
  ) {
    const xgiExpected =
      player.xgiExpectedPointsPerGame * fixtureFactorSum * minutesFactor;
    likely = (likely + xgiExpected) / 2;
  }

  const volatilityBand =
    player.volatility === null
      ? null
      : player.volatility *
        Math.sqrt(player.nextGameweekFixtures.length) *
        (fixtureFactorSum / player.nextGameweekFixtures.length) *
        minutesFactor;

  player.prediction.floor =
    volatilityBand === null ? null : likely - volatilityBand;
  player.prediction.likely = likely;
  player.prediction.ceiling =
    volatilityBand === null ? null : likely + volatilityBand;
}

function compareDescending(
  left: number | null,
  right: number | null
): number {
  if (left === null) {
    return right === null ? 0 : 1;
  }
  if (right === null) {
    return -1;
  }
  return right - left;
}

function normalizeMetric(
  players: WorkingPlayer[],
  select: (player: WorkingPlayer) => number | null,
  lowerIsBetter = false
): Map<number, number | null> {
  const values = players
    .map(select)
    .filter((value): value is number => value !== null);
  const min = values.length > 0 ? Math.min(...values) : null;
  const max = values.length > 0 ? Math.max(...values) : null;

  return new Map(
    players.map((player): [number, number | null] => {
      const value = select(player);
      if (value === null || min === null || max === null) {
        return [player.playerId, null];
      }
      if (max === min) {
        return [player.playerId, 0.5];
      }

      return [
        player.playerId,
        lowerIsBetter
          ? (max - value) / (max - min)
          : (value - min) / (max - min),
      ];
    })
  );
}

function scoreCandidates(players: WorkingPlayer[]): void {
  const normalizedPredicted = normalizeMetric(
    players,
    (player) => player.prediction.likely
  );
  const normalizedRecent = normalizeMetric(
    players,
    (player) => player.last3Average
  );
  const normalizedFixtures = normalizeMetric(
    players,
    (player) => player.averageFixtureDifficulty,
    true
  );
  const normalizedMinutes = normalizeMetric(
    players,
    (player) => player.minutesSecurity
  );
  const normalizedUnderlying = normalizeMetric(
    players,
    (player) => player.underlyingSafety
  );
  const metrics = [
    { values: normalizedPredicted, weight: 0.35 },
    { values: normalizedRecent, weight: 0.25 },
    { values: normalizedFixtures, weight: 0.15 },
    { values: normalizedMinutes, weight: 0.15 },
    { values: normalizedUnderlying, weight: 0.1 },
  ];

  for (const player of players) {
    let weightedScore = 0;
    let availableWeight = 0;

    for (const metric of metrics) {
      const value = metric.values.get(player.playerId) ?? null;
      if (value === null) {
        continue;
      }
      weightedScore += value * metric.weight;
      availableWeight += metric.weight;
    }

    player.score =
      availableWeight > 0 ? weightedScore / availableWeight : null;
  }
}

function getPlayerNameForOwner(
  managerId: number,
  managersById: Map<number, ClassicLeagueEntry>
): string | null {
  const manager = managersById.get(managerId);
  return manager ? getText(manager.player_name) : null;
}

function formatMetric(value: number | null, digits = 1): string {
  return value === null ? "Not available from API" : value.toFixed(digits);
}

function formatFixture(fixture: FixtureSummary | undefined): string {
  if (!fixture) {
    return "next fixture not available from API";
  }

  const opponent = fixture.opponent ?? "Not available from API";
  const venue = fixture.venue ?? "Not available from API";
  const difficulty =
    fixture.difficulty === null
      ? "difficulty not available from API"
      : `difficulty ${fixture.difficulty}`;
  const defenceRank =
    fixture.opponentDefenceRank === null
      ? ""
      : `, opponent defence strength rank ${fixture.opponentDefenceRank}`;

  return `GW ${fixture.gameweekId ?? "Not available from API"} ${opponent} (${venue}, ${difficulty}${defenceRank})`;
}

function getPointSourceReason(player: DifferentialPlayerAnalysis): string {
  if (player.pointSourceFlag === "Not available from API") {
    return "point-source flag not available from API";
  }

  if (player.pointSourceFlag === "Steady") {
    return "no single recent fixture supplied more than 60% of points";
  }

  return player.spikeShare === null
    ? "one-off spike"
    : `one fixture supplied ${(player.spikeShare * 100).toFixed(0)}% of recent points`;
}

function getUnderlyingReason(player: DifferentialPlayerAnalysis): string {
  if (player.xGIPerGame === null) {
    return "no xG data";
  }

  return `xGI ${player.xGIPerGame.toFixed(2)}/match, threat ${formatMetric(player.threatPerGame)}/match (${player.regression})`;
}

function getPredictionReason(player: DifferentialPlayerAnalysis): string {
  return `predicted floor/likely/ceiling ${formatMetric(player.prediction.floor)}/${formatMetric(player.prediction.likely)}/${formatMetric(player.prediction.ceiling)}; ${player.prediction.last6Source}`;
}

function getVerdict(player: WorkingPlayer): "KEEP" | "WATCH" | "SELL" {
  const status = player.availability.status?.toLowerCase();
  const chance = player.availability.chanceOfPlaying;

  if (
    status === "u" ||
    status === "n" ||
    status === "s" ||
    (chance !== null && chance <= 25) ||
    (player.startRate !== null &&
      player.startRate < 1 / 3 &&
      player.trend === "Falling")
  ) {
    return "SELL";
  }

  if (
    player.pointSourceFlag === "Spike" ||
    player.trend === "Falling" ||
    player.regression === "Likely to regress" ||
    player.rotationRisk === "High" ||
    (chance !== null && chance <= 50) ||
    player.trend === "Not available from API"
  ) {
    return "WATCH";
  }

  return "KEEP";
}

function makeMyDifferentialReason(
  player: WorkingPlayer,
  latestFixture: FixtureSummary | undefined
): string {
  const startText =
    player.starts === null || player.scheduledMatches === null
      ? "starts not available from API"
      : `${player.starts}/${player.scheduledMatches} starts`;
  const subText =
    player.subAppearances === null
      ? "sub appearances not available from API"
      : `${player.subAppearances} sub appearances`;
  const statusText =
    player.availability.chanceOfPlaying === null
      ? `chance of playing not available from API; status ${player.availability.status ?? "not available from API"}`
      : `${player.availability.chanceOfPlaying}% chance of playing`;
  const newsText = player.availability.news
    ? `; API news: ${player.availability.news}`
    : "";

  return `Last-3 avg ${formatMetric(player.last3Average)} vs season ${formatMetric(player.seasonAverage)} (${player.trend}); ${startText}, ${subText}; ${getPointSourceReason(player)}; ${statusText}${newsText}; ${formatFixture(latestFixture)}; ${getPredictionReason(player)}.`;
}

function makeBestDifferentialReason(
  player: WorkingPlayer,
  latestFixture: FixtureSummary | undefined
): string {
  const matchUnit =
    player.consistency.unit === "matches" ? "matches" : "gameweeks";
  const matches = player.last3PlayedMatches;
  const starts =
    player.starts === null || player.scheduledMatches === null
      ? "starts not available from API"
      : `${player.starts}/${player.scheduledMatches} starts`;
  const subs =
    player.subAppearances === null
      ? "sub appearances not available from API"
      : `${player.subAppearances} subs`;
  const averageDifficulty =
    player.averageFixtureDifficulty === null
      ? "next-three fixture difficulty not available from API"
      : `next-three average difficulty ${player.averageFixtureDifficulty.toFixed(1)}`;
  const historyNote = player.prediction.sameOpponentNote
    ? `; ${player.prediction.sameOpponentNote}`
    : "";
  const summaryNote = player.summaryFailure
    ? `; element-summary unavailable: ${player.summaryFailure}`
    : "";
  const chanceNote =
    player.availability.chanceOfPlaying === null
      ? `chance of playing not available from API (status ${player.availability.status ?? "not available from API"})`
      : `${player.availability.chanceOfPlaying}% chance of playing`;
  const newsNote = player.availability.news
    ? `; API news: ${player.availability.news}`
    : "";

  return `Avg ${formatMetric(player.last3Average)} over ${matches ?? "Not available from API"} ${matchUnit}; ${starts}, ${subs}; ${averageDifficulty}; ${getUnderlyingReason(player)}; ${chanceNote}${newsNote}; likely ${formatMetric(player.prediction.likely)} (${player.prediction.last6Source}); ${formatFixture(latestFixture)}${historyNote}${summaryNote}.`;
}

function applyElementSummary(
  player: WorkingPlayer,
  summary: ElementSummary | null,
  failure: string | null,
  latestGameweekId: number,
  nextGameweekId: number | null,
  teams: FplTeam[]
): void {
  player.summaryRequested = true;
  player.summaryFailure = failure;

  if (!summary) {
    player.prediction.last6Average = null;
    player.prediction.sameOpponentNote =
      "Same-opponent history not available from API.";
    updatePrediction(player, nextGameweekId);
    return;
  }

  // FPL history_past contains season aggregates; per-match history has opponent IDs.
  const history = Array.isArray(summary.history) ? summary.history : [];
  player.prediction.last6Average = getLastSixAverage(
    history,
    latestGameweekId
  );

  const h2h = getSameOpponentFactors(player, history, teams);
  player.h2hFactors = h2h.factors;
  player.prediction.sameOpponentNote = h2h.note;
  updatePrediction(player, nextGameweekId);
}

function getBestTags(
  player: DifferentialPlayerAnalysis,
  rank: number
): string[] {
  const labels: string[] = [];

  if (rank <= 3) {
    labels.push("Best to buy");
  }
  if (player.pointSourceFlag === "Spike" || player.trend === "Falling") {
    labels.push("Avoid");
  }

  return labels;
}

function isExcludedFromGroupB(player: Element): boolean {
  const status = getText(player.status)?.toLowerCase();
  const chance = toNumber(player.chance_of_playing_next_round);

  return (
    status === "u" ||
    status === "n" ||
    status === "s" ||
    (chance !== null && chance <= 25)
  );
}

export async function getLeagueDifferentialsUseCase({
  entryId,
  maxOtherManagers,
}: {
  entryId: number;
  maxOtherManagers: number;
}): Promise<DifferentialReport> {
  if (
    !Number.isInteger(maxOtherManagers) ||
    maxOtherManagers < 0 ||
    maxOtherManagers > EXPECTED_MANAGER_COUNT - 1
  ) {
    throw new Error(
      `DIFF_MAX_OWNERS must be an integer from 0 to ${EXPECTED_MANAGER_COUNT - 1}.`
    );
  }

  const [bootstrap, league, fixtures] = await Promise.all([
    getBootstrap(),
    getClassicLeague({
      leagueId: LEAGUE_ID,
      page: 1,
      newEntries: 1,
      phase: 1,
    }),
    getFixtures(),
  ]);
  const managers = league.standings?.results;

  if (!Array.isArray(managers)) {
    throw new Error("FPL standings did not include manager results.");
  }
  if (managers.length !== EXPECTED_MANAGER_COUNT) {
    throw new Error(
      `FPL standings returned ${managers.length} managers; expected ${EXPECTED_MANAGER_COUNT}.`
    );
  }

  const viewedManager = managers.find((manager) => manager.entry === entryId);
  if (!viewedManager) {
    throw new Error(
      `Entry ${entryId} was not found in league ${LEAGUE_ID} standings.`
    );
  }

  const latestEvent = getLatestFinishedOrLiveEvent(bootstrap.events, fixtures);
  const gameweeks = getLastThreeEvents(bootstrap.events, latestEvent);
  const nextEvent = getNextEvent(bootstrap.events, latestEvent);
  const [livePayloads, entryHistory] = await Promise.all([
    Promise.all(gameweeks.map((event) => getLive({ eventId: event.id }))),
    getEntryHistory({ entryId }),
  ]);
  if (!Array.isArray(entryHistory.current)) {
    throw new Error("FPL entry history did not include current gameweeks.");
  }

  const liveByEventId = new Map<number, Map<number, LiveElement>>();

  gameweeks.forEach((event, index) => {
    const live = livePayloads[index];
    if (!live || !Array.isArray(live.elements)) {
      throw new Error(`FPL live data is missing for gameweek ${event.id}.`);
    }

    liveByEventId.set(
      event.id,
      new Map(
        live.elements.map(
          (player): [number, LiveElement] => [player.id, player]
        )
      )
    );
  });

  const ownerIdsByPlayerId = new Map<number, Set<number>>();
  const picksByManagerId = new Map<number, EntryEvent>();
  const skippedManagers: ClassicLeagueEntry[] = [];

  for (const manager of managers) {
    const entryEvent = await getEntryEventWithRetry({
      entryId: manager.entry,
      eventId: latestEvent.id,
    });

    if (entryEvent === null) {
      skippedManagers.push(manager);
      continue;
    }
    if (!Array.isArray(entryEvent.picks) || entryEvent.picks.length !== 15) {
      throw new Error(
        `FPL returned ${
          Array.isArray(entryEvent.picks) ? entryEvent.picks.length : 0
        } picks for manager ${manager.entry}; expected 15.`
      );
    }

    picksByManagerId.set(manager.entry, entryEvent);

    for (const pick of entryEvent.picks) {
      const playerId = toNumber(pick.element);
      if (playerId === null || !Number.isInteger(playerId) || playerId <= 0) {
        throw new Error(
          `FPL returned an invalid player ID in manager ${manager.entry}'s picks.`
        );
      }

      const owners = ownerIdsByPlayerId.get(playerId) ?? new Set<number>();
      owners.add(manager.entry);
      ownerIdsByPlayerId.set(playerId, owners);
    }
  }

  const playersById = new Map<number, Element>(
    bootstrap.elements.map(
      (player): [number, Element] => [player.id, player]
    )
  );
  const teamsById = new Map<number, FplTeam>(
    bootstrap.teams.map((team): [number, FplTeam] => [team.id, team])
  );
  const managersById = new Map<number, ClassicLeagueEntry>(
    managers.map(
      (manager): [number, ClassicLeagueEntry] => [manager.entry, manager]
    )
  );
  const analysisCache = new Map<number, WorkingPlayer>();
  const viewedEntryEvent = picksByManagerId.get(entryId);
  const viewedPicks = viewedEntryEvent?.picks;
  const latestHistory = entryHistory.current.reduce<
    EntryHistoryEvent | undefined
  >(
    (latest, event) =>
      !latest || event.event > latest.event ? event : latest,
    undefined
  );
  const managerHistoryForLatest =
    entryHistory.current.find((event) => event.event === latestEvent.id) ??
    latestHistory;
  const managerHistorySource =
    viewedEntryEvent?.entry_history ?? managerHistoryForLatest;
  const manager = {
    player_name: getText(viewedManager.player_name),
    entry_name: getText(viewedManager.entry_name),
    league_entry_rank: toNumber(viewedManager.rank),
    entry_event_history_total_points: toNumber(
      managerHistorySource?.total_points
    ),
    entry_event_history_points: toNumber(managerHistorySource?.points),
    value: toNumber(managerHistorySource?.value),
  };
  const currentSquad =
    viewedPicks?.map((pick): TeamPlayer => {
      const player = playersById.get(pick.element);
      if (!player) {
        throw new Error(
          `FPL bootstrap did not include player ${pick.element} from the viewed manager's picks.`
        );
      }

      return {
        ...player,
        pick: {
          is_captain: pick.is_captain,
          is_vice_captain: pick.is_vice_captain,
          multiplier: pick.multiplier,
          position: pick.position,
        },
      };
    }) ?? null;

  function getAnalysis(playerId: number): WorkingPlayer {
    const cached = analysisCache.get(playerId);
    if (cached) {
      return cached;
    }

    const player = buildPlayerAnalysis({
      playerId,
      element: playersById.get(playerId) ?? null,
      gameweeks,
      liveByEventId,
      fixtures,
      nextEvent,
      teams: bootstrap.teams,
      elementTypes: bootstrap.element_types,
    });
    updatePrediction(player, nextEvent?.id ?? null);
    analysisCache.set(playerId, player);
    return player;
  }

  const skippedOtherManagers = skippedManagers.filter(
    (manager) => manager.entry !== entryId
  ).length;
  const myDifferentials: MyDifferential[] = [];
  const viewedPlayerIds = new Set<number>();

  if (viewedPicks) {
    for (const pick of viewedPicks) {
      const playerId = toNumber(pick.element);
      if (playerId === null) {
        continue;
      }
      viewedPlayerIds.add(playerId);

      const owners = ownerIdsByPlayerId.get(playerId) ?? new Set<number>();
      const otherOwnerCount = Array.from(owners).filter(
        (ownerId) => ownerId !== entryId
      ).length;
      if (otherOwnerCount + skippedOtherManagers > maxOtherManagers) {
        continue;
      }

      const analysis = getAnalysis(playerId);
      const starterBench =
        Number.isInteger(pick.position) && pick.position >= 1 && pick.position <= 15
          ? pick.position <= 11
            ? "Starter"
            : "Bench"
          : "Not available from API";
      const verdict = getVerdict(analysis);
      const latestFixture = analysis.nextThreeFixtures[0];

      myDifferentials.push({
        ...analysis,
        leagueOwners: owners.size,
        starterBench,
        verdict,
        reason: makeMyDifferentialReason(analysis, latestFixture),
      });
    }
  }

  myDifferentials.sort(
    (left, right) =>
      compareDescending(left.prediction.likely, right.prediction.likely) ||
      left.playerId - right.playerId
  );

  const candidateElements = viewedPicks
    ? bootstrap.elements.filter((player) => {
        if (viewedPlayerIds.has(player.id) || isExcludedFromGroupB(player)) {
          return false;
        }

        const ownerCount = ownerIdsByPlayerId.get(player.id)?.size ?? 0;
        return ownerCount + skippedOtherManagers <= maxOtherManagers;
      })
    : [];
  const candidates = candidateElements.map((element) =>
    getAnalysis(element.id)
  );

  scoreCandidates(candidates);
  const preliminaryTopTen = [...candidates]
    .sort(
      (left, right) =>
        compareDescending(left.score, right.score) ||
        compareDescending(left.prediction.likely, right.prediction.likely) ||
        left.playerId - right.playerId
    )
    .slice(0, GROUP_B_SIZE);

  for (const candidate of preliminaryTopTen) {
    const result = await getElementSummaryWithRetry(candidate.playerId);
    applyElementSummary(
      candidate,
      result.summary,
      result.failure,
      latestEvent.id,
      nextEvent?.id ?? null,
      bootstrap.teams
    );
  }

  scoreCandidates(candidates);
  const rankedCandidates = [...preliminaryTopTen].sort(
    (left, right) =>
      compareDescending(left.score, right.score) ||
      compareDescending(left.prediction.likely, right.prediction.likely) ||
      left.playerId - right.playerId
  );
  const bestDifferentials: BestDifferential[] = rankedCandidates
    .slice(0, GROUP_B_SIZE)
    .map((player, index) => {
      const rank = index + 1;
      const owners = ownerIdsByPlayerId.get(player.playerId) ?? new Set<number>();
      const ownedBy = Array.from(owners)
        .filter((ownerId) => ownerId !== entryId)
        .sort((left, right) => left - right)
        .map((ownerId) => ({
          owner: getPlayerNameForOwner(ownerId, managersById),
          ownerId,
        }));

      return {
        ...player,
        rank,
        ownedBy,
        score: player.score,
        labels: getBestTags(player, rank),
        reason: makeBestDifferentialReason(
          player,
          player.nextThreeFixtures[0]
        ),
      };
    });

  return {
    manager,
    currentSquad,
    managerHistory: entryHistory.current,
    dataTimestamp: new Date().toISOString(),
    gameweekIds: gameweeks.map((event) => event.id),
    latestGameweekId: latestEvent.id,
    nextGameweekId: nextEvent?.id ?? null,
    maxOtherManagers,
    managerCount: managers.length,
    successfulManagerCount: managers.length - skippedManagers.length,
    skippedManagers: skippedManagers.map(getManagerName),
    viewedManagerPicksAvailable: viewedPicks !== undefined,
    myDifferentials,
    bestDifferentials,
  };
}
