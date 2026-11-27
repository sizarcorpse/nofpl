import {
  getBootstrap,
  getElementSummary,
} from "@/features/fpl/api/client";
import { isApiError } from "@/features/fpl/api/errors";
import type {
  Element,
  ElementSummary,
  ElementSummaryFixture,
  ElementSummaryPastSeason,
  ElementSummaryUpcomingFixture,
  ElementType,
  Event,
  FplTeam,
} from "@/utils/type";

const SHORTLIST_SIZE = 40;
const POSITION_REQUIREMENTS: Record<PositionKey, number> = {
  GKP: 3,
  DEF: 12,
  MID: 12,
  FWD: 8,
  UNK: 0,
};
const MAX_429_RETRIES = 3;
const RETRY_BASE_DELAY_MS = 1000;

export type PositionKey = "GKP" | "DEF" | "MID" | "FWD" | "UNK";
export type FormTrend = "Rising" | "Falling" | "Stable" | "No data";
export type RegressionFlag =
  | "High points / low xGI"
  | "Low points / high xGI"
  | "No flag"
  | "No data";

export interface FormWindow {
  games: number;
  points: number | null;
  minutes: number | null;
  goals: number | null;
  assists: number | null;
  cleanSheets: number | null;
  saves: number | null;
  bonus: number | null;
  bps: number | null;
  xG: number | null;
  xA: number | null;
  xGI: number | null;
  shots: number | null;
  shotsInBox: number | null;
  threat: number | null;
  creativity: number | null;
  goalsConceded: number | null;
}

export interface FixtureReport {
  id: number;
  event: number | null;
  kickoffTime: string;
  opponentId: number;
  opponentName: string;
  isHome: boolean;
  difficulty: number | null;
  opponentStrength: number | null;
  opponentAttackStrength: number | null;
  opponentDefenceStrength: number | null;
}

export interface OpponentMatch {
  round: number;
  points: number;
  goals: number;
  assists: number;
  cleanSheets: number;
  wasHome: boolean;
}

export interface OpponentHistory {
  opponentId: number;
  opponentName: string;
  matches: OpponentMatch[];
  averagePoints: number | null;
}

export interface PlayerAnalysis {
  player: Element;
  position: PositionKey;
  recent3: FormWindow;
  recent5: FormWindow;
  trend: FormTrend;
  seasonAverage: number | null;
  fixtureRun: FixtureReport[];
  nextFixtures: FixtureReport[];
  fixtureDataAvailable: boolean;
  opponentHistory: OpponentHistory[];
  homeAway: {
    homeGames: number;
    homeAverage: number | null;
    awayGames: number;
    awayAverage: number | null;
    nextVenue: "Home" | "Away" | "Home + Away" | "No fixture";
  };
  pointSources: {
    total: number;
    goals: number;
    assists: number;
    cleanSheets: number;
    bonus: number;
    saves: number;
    appearances: number;
    other: number;
  };
  consistency: {
    games: number;
    fivePlus: number;
    blanks: number;
  };
  availability: {
    status: string;
    chanceOfPlaying: number | null;
    news: string | null;
    seasonStarts: number | null;
    seasonSubAppearances: number | null;
    recentStarts: number | null;
    recentStartSample: number;
    recentFixtureSample: number;
    startProbability: number | null;
    earlySubstitutions: number | null;
    rotationRisk: "Low" | "Moderate" | "High" | "Limited data";
    chanceAndStartFactor: number;
  };
  projection: {
    floor: number | null;
    likely: number | null;
    ceiling: number | null;
    rawLikely: number | null;
    perMatchBaseline: number | null;
    fixtureFactorSum: number;
    volatility: number | null;
    xgiExpectedPointsPerMatch: number | null;
    regression: RegressionFlag;
    regressionNote: string | null;
  };
  value: {
    pointsPerMillion: number | null;
    expectedPointsPerMillion: number | null;
  };
  positionStats: {
    cleanSheetRate: number | null;
    savesPerAppearance: number | null;
    goalsConcededPerAppearance: number | null;
    attackingReturns: number | null;
    shotsInBox: number | null;
  };
  pastSeasons: ElementSummaryPastSeason[];
}

export interface SummaryFailure {
  player: Element;
  attempts: number;
  statusCode: number | null;
  message: string;
}

export interface ScoredPlayer {
  player: Element;
  score: number;
}

export interface PositionCoverage {
  required: number;
  selected: number;
}

export interface BestPlayerDashboardData {
  generatedAt: string;
  nextEvent: Event | null;
  teams: FplTeam[];
  elementTypes: ElementType[];
  priceWatchPlayers: Element[];
  eligibleCount: number;
  shortlist: ScoredPlayer[];
  reports: PlayerAnalysis[];
  failures: SummaryFailure[];
  positionCoverage: Record<PositionKey, PositionCoverage>;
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

function average(values: Array<number | null>): number | null {
  const validValues = values.filter(
    (value): value is number => value !== null && Number.isFinite(value)
  );

  if (validValues.length === 0) {
    return null;
  }

  return validValues.reduce((sum, value) => sum + value, 0) / validValues.length;
}

function sum(values: Array<number | null>): number {
  return values.reduce((total, value) => total + (value ?? 0), 0);
}

function getPositionKey(
  elementTypeId: number,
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

function normalizeMetric(
  players: Element[],
  getValue: (player: Element) => number | null
): Map<number, number> {
  const values = players
    .map((player) => getValue(player))
    .filter((value): value is number => value !== null);
  const min = values.length > 0 ? Math.min(...values) : 0;
  const max = values.length > 0 ? Math.max(...values) : 0;

  return new Map<number, number>(
    players.map((player): [number, number] => {
      const value = getValue(player);
      if (value === null) {
        return [player.id, 0];
      }

      return [
        player.id,
        max === min ? 0.5 : (value - min) / (max - min),
      ];
    })
  );
}

function scoreAndSelectPlayers(
  players: Element[],
  elementTypes: ElementType[]
): { shortlist: ScoredPlayer[]; coverage: Record<PositionKey, PositionCoverage> } {
  const eligiblePlayers = players.filter((player) => {
    const status = player.status?.toLowerCase();
    const chance = toNumber(player.chance_of_playing_next_round);

    return (
      status !== "u" &&
      status !== "n" &&
      status !== "s" &&
      (chance === null || chance > 25)
    );
  });

  const normalizedForm = normalizeMetric(eligiblePlayers, (player) =>
    toNumber(player.form)
  );
  const normalizedPoints = normalizeMetric(eligiblePlayers, (player) =>
    toNumber(player.total_points)
  );
  const normalizedOwnership = normalizeMetric(eligiblePlayers, (player) =>
    toNumber(player.selected_by_percent)
  );
  const normalizedExpected = normalizeMetric(eligiblePlayers, (player) =>
    toNumber(player.ep_next)
  );

  const scoredPlayers = eligiblePlayers
    .map((player) => ({
      player,
      score:
        (normalizedForm.get(player.id) ?? 0) * 0.4 +
        (normalizedPoints.get(player.id) ?? 0) * 0.3 +
        (normalizedOwnership.get(player.id) ?? 0) * 0.15 +
        (normalizedExpected.get(player.id) ?? 0) * 0.15,
    }))
    .sort(
      (left, right) =>
        right.score - left.score ||
        right.player.total_points - left.player.total_points ||
        left.player.id - right.player.id
    );

  const selected: ScoredPlayer[] = [];
  const selectedIds = new Set<number>();

  for (const position of ["GKP", "DEF", "MID", "FWD"] as const) {
    const required = POSITION_REQUIREMENTS[position];
    const positionPlayers = scoredPlayers.filter(
      ({ player }) => getPositionKey(player.element_type, elementTypes) === position
    );

    for (const candidate of positionPlayers.slice(0, required)) {
      selected.push(candidate);
      selectedIds.add(candidate.player.id);
    }
  }

  for (const candidate of scoredPlayers) {
    if (selected.length >= SHORTLIST_SIZE) {
      break;
    }
    if (!selectedIds.has(candidate.player.id)) {
      selected.push(candidate);
      selectedIds.add(candidate.player.id);
    }
  }

  selected.sort(
    (left, right) =>
      right.score - left.score ||
      right.player.total_points - left.player.total_points ||
      left.player.id - right.player.id
  );

  const coverage = {} as Record<PositionKey, PositionCoverage>;
  for (const position of ["GKP", "DEF", "MID", "FWD", "UNK"] as const) {
    coverage[position] = {
      required: POSITION_REQUIREMENTS[position],
      selected: selected.filter(
        ({ player }) =>
          getPositionKey(player.element_type, elementTypes) === position
      ).length,
    };
  }

  return {
    shortlist: selected.slice(0, SHORTLIST_SIZE),
    coverage,
  };
}

function sortByKickoff<T extends { kickoff_time: string }>(
  fixtures: T[]
): T[] {
  return [...fixtures].sort((left, right) => {
    const leftTime = Date.parse(left.kickoff_time);
    const rightTime = Date.parse(right.kickoff_time);

    if (Number.isFinite(leftTime) && Number.isFinite(rightTime)) {
      return leftTime - rightTime;
    }

    return left.kickoff_time.localeCompare(right.kickoff_time);
  });
}

function formWindow(matches: ElementSummaryFixture[]): FormWindow {
  const averageField = (
    selector: (match: ElementSummaryFixture) => unknown
  ) => average(matches.map((match) => toNumber(selector(match))));
  const xGI = average(
    matches.map((match) => {
      const returnedXgi = toNumber(match.expected_goal_involvements);
      if (returnedXgi !== null) {
        return returnedXgi;
      }

      const xG = toNumber(match.expected_goals);
      const xA = toNumber(match.expected_assists);
      return xG !== null && xA !== null ? xG + xA : null;
    })
  );

  return {
    games: matches.length,
    points: averageField((match) => match.total_points),
    minutes: averageField((match) => match.minutes),
    goals: averageField((match) => match.goals_scored),
    assists: averageField((match) => match.assists),
    cleanSheets: averageField((match) => match.clean_sheets),
    saves: averageField((match) => match.saves),
    bonus: averageField((match) => match.bonus),
    bps: averageField((match) => match.bps),
    xG: averageField((match) => match.expected_goals),
    xA: averageField((match) => match.expected_assists),
    xGI,
    shots: averageField((match) => match.shots),
    shotsInBox: averageField((match) => match.shots_in_box),
    threat: averageField((match) => match.threat),
    creativity: averageField((match) => match.creativity),
    goalsConceded: averageField((match) => match.goals_conceded),
  };
}

function getTrend(recent3: FormWindow, recent5: FormWindow): FormTrend {
  if (recent3.points === null || recent5.points === null) {
    return "No data";
  }

  const difference = recent3.points - recent5.points;
  if (recent5.points === 0) {
    if (difference > 0) {
      return "Rising";
    }
    if (difference < 0) {
      return "Falling";
    }
    return "Stable";
  }

  const threshold = Math.abs(recent5.points) * 0.2;
  if (difference >= threshold) {
    return "Rising";
  }
  if (difference <= -threshold) {
    return "Falling";
  }

  return "Stable";
}

function getAveragePoints(matches: ElementSummaryFixture[]): number | null {
  return average(matches.map((match) => toNumber(match.total_points)));
}

function getPointSources(
  matches: ElementSummaryFixture[],
  position: PositionKey
): PlayerAnalysis["pointSources"] {
  const goalPoints: Record<PositionKey, number> = {
    GKP: 10,
    DEF: 6,
    MID: 5,
    FWD: 4,
    UNK: 0,
  };
  const cleanSheetPoints: Record<PositionKey, number> = {
    GKP: 4,
    DEF: 4,
    MID: 1,
    FWD: 0,
    UNK: 0,
  };
  const goals = sum(
    matches.map(
      (match) => (toNumber(match.goals_scored) ?? 0) * goalPoints[position]
    )
  );
  const assists = sum(
    matches.map((match) => (toNumber(match.assists) ?? 0) * 3)
  );
  const cleanSheets = sum(
    matches.map(
      (match) =>
        (toNumber(match.clean_sheets) ?? 0) * cleanSheetPoints[position]
    )
  );
  const bonus = sum(matches.map((match) => toNumber(match.bonus)));
  const saves =
    position === "GKP"
      ? sum(
          matches.map((match) =>
            Math.floor((toNumber(match.saves) ?? 0) / 3)
          )
        )
      : 0;
  const appearances = sum(
    matches.map((match) => {
      const minutes = toNumber(match.minutes) ?? 0;
      return minutes >= 60 ? 2 : minutes > 0 ? 1 : 0;
    })
  );
  const total = sum(matches.map((match) => toNumber(match.total_points)));

  return {
    total,
    goals,
    assists,
    cleanSheets,
    bonus,
    saves,
    appearances,
    other: total - goals - assists - cleanSheets - bonus - saves - appearances,
  };
}

function makeFixtureReport(
  fixture: ElementSummaryUpcomingFixture,
  teamsById: Map<number, FplTeam>
): FixtureReport {
  const opponentId = fixture.is_home ? fixture.team_a : fixture.team_h;
  const opponent = teamsById.get(opponentId);
  const opponentVenue = fixture.is_home ? "away" : "home";

  return {
    id: fixture.id,
    event: fixture.event,
    kickoffTime: fixture.kickoff_time,
    opponentId,
    opponentName: opponent?.short_name ?? opponent?.name ?? `Team ${opponentId}`,
    isHome: fixture.is_home,
    difficulty: toNumber(fixture.difficulty),
    opponentStrength: toNumber(opponent?.strength),
    opponentAttackStrength: toNumber(
      opponentVenue === "home"
        ? opponent?.strength_attack_home
        : opponent?.strength_attack_away
    ),
    opponentDefenceStrength: toNumber(
      opponentVenue === "home"
        ? opponent?.strength_defence_home
        : opponent?.strength_defence_away
    ),
  };
}

function getOpponentHistory(
  nextFixtures: FixtureReport[],
  history: ElementSummaryFixture[],
  teamsById: Map<number, FplTeam>
): OpponentHistory[] {
  const opponentIds = Array.from(
    new Set(nextFixtures.map((fixture) => fixture.opponentId))
  );

  return opponentIds.map((opponentId) => {
    const matches = history
      .filter(
        (match) => match.opponent_team === opponentId && match.minutes > 0
      )
      .map((match) => ({
        round: match.round,
        points: match.total_points,
        goals: match.goals_scored,
        assists: match.assists,
        cleanSheets: match.clean_sheets,
        wasHome: match.was_home,
      }));

    return {
      opponentId,
      opponentName:
        teamsById.get(opponentId)?.short_name ??
        teamsById.get(opponentId)?.name ??
        `Team ${opponentId}`,
      averagePoints: average(matches.map((match) => match.points)),
      matches,
    };
  });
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

function getXgiExpectedPoints(
  recent5: FormWindow,
  position: PositionKey,
  recentMatches: ElementSummaryFixture[]
): number | null {
  if (recent5.xG === null || recent5.xA === null || recentMatches.length === 0) {
    return null;
  }

  const goalPoints: Record<PositionKey, number> = {
    GKP: 10,
    DEF: 6,
    MID: 5,
    FWD: 4,
    UNK: 0,
  };
  const cleanSheetPoints: Record<PositionKey, number> = {
    GKP: 4,
    DEF: 4,
    MID: 1,
    FWD: 0,
    UNK: 0,
  };
  const appearancePoints = average(
    recentMatches.map((match) => {
      const minutes = toNumber(match.minutes) ?? 0;
      return minutes >= 60 ? 2 : minutes > 0 ? 1 : 0;
    })
  );
  const cleanSheetContribution =
    recent5.cleanSheets === null
      ? null
      : recent5.cleanSheets * cleanSheetPoints[position];
  const savesContribution =
    position === "GKP" && recent5.saves !== null
      ? recent5.saves / 3
      : 0;

  if (appearancePoints === null || cleanSheetContribution === null) {
    return null;
  }

  return (
    appearancePoints +
    recent5.xG * goalPoints[position] +
    recent5.xA * 3 +
    cleanSheetContribution +
    savesContribution
  );
}

function getRegressionFlag(
  position: PositionKey,
  recent5: FormWindow,
  xgiExpectedPointsPerMatch: number | null
): { flag: RegressionFlag; note: string | null } {
  if (
    position === "GKP" ||
    recent5.games < 3 ||
    recent5.points === null ||
    recent5.xGI === null ||
    recent5.threat === null ||
    xgiExpectedPointsPerMatch === null
  ) {
    return { flag: "No data", note: null };
  }

  if (
    recent5.points >= xgiExpectedPointsPerMatch + 2 &&
    recent5.xGI <= 0.3 &&
    recent5.threat <= 20
  ) {
    return {
      flag: "High points / low xGI",
      note: `Last-five points ${recent5.points.toFixed(1)}/game exceed the xGI-based estimate ${xgiExpectedPointsPerMatch.toFixed(1)}; xGI ${recent5.xGI.toFixed(2)} and threat ${recent5.threat.toFixed(1)} per game.`,
    };
  }

  if (
    recent5.points <= xgiExpectedPointsPerMatch - 2 &&
    recent5.xGI >= 0.5
  ) {
    return {
      flag: "Low points / high xGI",
      note: `Last-five points ${recent5.points.toFixed(1)}/game trail the xGI-based estimate ${xgiExpectedPointsPerMatch.toFixed(1)}; xGI is ${recent5.xGI.toFixed(2)} per game.`,
    };
  }

  return { flag: "No flag", note: null };
}

function buildPlayerAnalysis(
  player: Element,
  summary: ElementSummary,
  nextEvent: Event,
  elementTypes: ElementType[],
  teamsById: Map<number, FplTeam>
): PlayerAnalysis {
  const position = getPositionKey(player.element_type, elementTypes);
  const history = sortByKickoff(summary.history ?? []);
  const playedHistory = history.filter((match) => match.minutes > 0);
  const recentFiveMatches = playedHistory.slice(-5);
  const recentThreeMatches = recentFiveMatches.slice(-3);
  const recent3 = formWindow(recentThreeMatches);
  const recent5 = formWindow(recentFiveMatches);
  const seasonAverage =
    toNumber(player.points_per_game) ??
    getAveragePoints(playedHistory);
  const fixturesDataAvailable = Array.isArray(summary.fixtures);
  const fixtureRun = sortByKickoff(summary.fixtures ?? [])
    .slice(0, 5)
    .map((fixture) => makeFixtureReport(fixture, teamsById));
  const nextFixtures = sortByKickoff(summary.fixtures ?? [])
    .filter((fixture) => fixture.event === nextEvent.id)
    .map((fixture) => makeFixtureReport(fixture, teamsById));
  const opponentHistory = getOpponentHistory(
    nextFixtures,
    history,
    teamsById
  );
  const h2hByOpponent = new Map<number, OpponentHistory>(
    opponentHistory.map(
      (opponent): [number, OpponentHistory] => [
        opponent.opponentId,
        opponent,
      ]
    )
  );
  const homeMatches = playedHistory.filter((match) => match.was_home);
  const awayMatches = playedHistory.filter((match) => !match.was_home);
  const hasHomeNextFixture = nextFixtures.some((fixture) => fixture.isHome);
  const hasAwayNextFixture = nextFixtures.some((fixture) => !fixture.isHome);
  const homeAway = {
    homeGames: homeMatches.length,
    homeAverage: getAveragePoints(homeMatches),
    awayGames: awayMatches.length,
    awayAverage: getAveragePoints(awayMatches),
    nextVenue:
      nextFixtures.length === 0
        ? ("No fixture" as const)
        : hasHomeNextFixture && hasAwayNextFixture
          ? ("Home + Away" as const)
          : hasHomeNextFixture
          ? ("Home" as const)
          : ("Away" as const),
  };
  const pointSources = getPointSources(recentFiveMatches, position);
  const recentFiveSchedule = history.slice(-5);
  const knownRecentStarts = recentFiveSchedule.filter(
    (match) => toNumber(match.starts) !== null
  );
  const recentStarts = knownRecentStarts.reduce(
    (total, match) => total + (toNumber(match.starts) ?? 0),
    0
  );
  const startProbability =
    knownRecentStarts.length > 0
      ? recentStarts / knownRecentStarts.length
      : null;
  const appearances = playedHistory;
  const knownSeasonStarts = appearances.filter(
    (match) => toNumber(match.starts) !== null
  );
  const seasonStarts =
    knownSeasonStarts.length > 0
      ? knownSeasonStarts.reduce(
          (total, match) => total + (toNumber(match.starts) ?? 0),
          0
        )
      : null;
  const seasonSubAppearances =
    knownSeasonStarts.length > 0
      ? knownSeasonStarts.filter((match) => toNumber(match.starts) === 0).length
      : null;
  const earlySubstitutions =
    knownRecentStarts.length > 0
      ? recentFiveSchedule.filter(
          (match) =>
            toNumber(match.starts) === 1 &&
            (toNumber(match.minutes) ?? 0) < 60
        ).length
      : null;
  const rotationRisk =
    startProbability === null || knownRecentStarts.length < 3
      ? "Limited data"
      : startProbability < 0.5
        ? "High"
        : startProbability < 0.8
          ? "Moderate"
          : "Low";
  const chanceOfPlaying = toNumber(player.chance_of_playing_next_round);
  const chanceFactor = chanceOfPlaying === null ? 1 : chanceOfPlaying / 100;
  const chanceAndStartFactor =
    chanceFactor * (startProbability === null ? 1 : startProbability);
  const availability: PlayerAnalysis["availability"] = {
    status: player.status ?? "not reported",
    chanceOfPlaying,
    news: player.news?.trim() ? player.news : null,
    seasonStarts,
    seasonSubAppearances,
    recentStarts:
      knownRecentStarts.length > 0 ? recentStarts : null,
    recentStartSample: knownRecentStarts.length,
    recentFixtureSample: recentFiveSchedule.length,
    startProbability,
    earlySubstitutions,
    rotationRisk,
    chanceAndStartFactor,
  };
  const perMatchBaseline =
    recent3.points !== null &&
    recent5.points !== null &&
    seasonAverage !== null
      ? 0.5 * recent3.points + 0.3 * recent5.points + 0.2 * seasonAverage
      : null;
  const xgiExpectedPointsPerMatch = getXgiExpectedPoints(
    recent5,
    position,
    recentFiveMatches
  );
  const regression = getRegressionFlag(
    position,
    recent5,
    xgiExpectedPointsPerMatch
  );
  const fixtureAdjustments = nextFixtures.map((fixture) => {
    const difficultyMultiplier =
      fixture.difficulty !== null && fixture.difficulty <= 2
        ? 1.1
        : fixture.difficulty !== null && fixture.difficulty >= 4
          ? 0.9
          : 1;
    const venueMultiplier = fixture.isHome ? 1.05 : 0.95;
    const opponent = h2hByOpponent.get(fixture.opponentId);
    const opponentMultiplier =
      opponent &&
      opponent.matches.length >= 2 &&
      opponent.averagePoints !== null &&
      seasonAverage !== null
        ? opponent.averagePoints > seasonAverage
          ? 1.05
          : opponent.averagePoints < seasonAverage
            ? 0.95
            : 1
        : 1;

    return difficultyMultiplier * venueMultiplier * opponentMultiplier;
  });
  const fixtureFactorSum = fixtureAdjustments.reduce(
    (total, factor) => total + factor,
    0
  );
  const rawLikely =
    perMatchBaseline === null
      ? null
      : perMatchBaseline * fixtureFactorSum * chanceAndStartFactor;
  let likely = !fixturesDataAvailable
    ? null
    : nextFixtures.length === 0
      ? 0
      : rawLikely;
  if (
    likely !== null &&
    regression.flag !== "No flag" &&
    regression.flag !== "No data" &&
    xgiExpectedPointsPerMatch !== null
  ) {
    const xgiExpectedForGameweek =
      xgiExpectedPointsPerMatch *
      fixtureFactorSum *
      chanceAndStartFactor;
    likely = (likely + xgiExpectedForGameweek) / 2;
  }
  const volatility = getStandardDeviation(
    recentFiveMatches
      .map((match) => toNumber(match.total_points))
      .filter((value): value is number => value !== null)
  );
  const volatilityBand =
    volatility === null || likely === null || nextFixtures.length === 0
      ? null
      : volatility *
        Math.sqrt(nextFixtures.length) *
        (fixtureFactorSum / nextFixtures.length) *
        chanceAndStartFactor;
  const floor =
    likely === null
      ? null
      : nextFixtures.length === 0
        ? 0
        : volatilityBand === null
          ? null
          : likely - volatilityBand;
  const ceiling =
    likely === null
      ? null
      : nextFixtures.length === 0
        ? 0
        : volatilityBand === null
          ? null
          : likely + volatilityBand;
  const currentPrice = player.now_cost / 10;
  const recentCleanSheetRate =
    recentFiveMatches.length > 0
      ? recentFiveMatches.filter((match) => match.clean_sheets > 0).length /
        recentFiveMatches.length
      : null;
  const attackingReturns =
    recent5.goals === null || recent5.assists === null
      ? null
      : recent5.goals + recent5.assists;

  return {
    player,
    position,
    recent3,
    recent5,
    trend: getTrend(recent3, recent5),
    seasonAverage,
    fixtureRun,
    nextFixtures,
    fixtureDataAvailable: fixturesDataAvailable,
    opponentHistory,
    homeAway,
    pointSources,
    consistency: {
      games: recentFiveMatches.length,
      fivePlus: recentFiveMatches.filter((match) => match.total_points >= 5)
        .length,
      blanks: recentFiveMatches.filter((match) => match.total_points <= 2)
        .length,
    },
    availability,
    projection: {
      floor,
      likely,
      ceiling,
      rawLikely,
      perMatchBaseline,
      fixtureFactorSum,
      volatility,
      xgiExpectedPointsPerMatch,
      regression: regression.flag,
      regressionNote: regression.note,
    },
    value: {
      pointsPerMillion:
        currentPrice > 0 ? player.total_points / currentPrice : null,
      expectedPointsPerMillion:
        currentPrice > 0 && likely !== null ? likely / currentPrice : null,
    },
    positionStats: {
      cleanSheetRate: recentCleanSheetRate,
      savesPerAppearance: recent5.saves,
      goalsConcededPerAppearance: recent5.goalsConceded,
      attackingReturns,
      shotsInBox: recent5.shotsInBox,
    },
    pastSeasons: summary.history_past ?? [],
  };
}

function getErrorDetails(error: unknown): {
  message: string;
  statusCode: number | null;
} {
  if (isApiError(error)) {
    return {
      message: error.message,
      statusCode: error.statusCode ?? null,
    };
  }

  return {
    message: error instanceof Error ? error.message : String(error),
    statusCode: null,
  };
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function fetchPlayerSummary(
  player: Element
): Promise<{ summary: ElementSummary | null; failure: SummaryFailure | null }> {
  for (let attempt = 0; attempt <= MAX_429_RETRIES; attempt += 1) {
    try {
      return {
        summary: await getElementSummary({ elementId: player.id }),
        failure: null,
      };
    } catch (error) {
      const details = getErrorDetails(error);
      const hasRetriesLeft = attempt < MAX_429_RETRIES;

      if (details.statusCode === 429 && hasRetriesLeft) {
        await wait(RETRY_BASE_DELAY_MS * 2 ** attempt);
        continue;
      }

      return {
        summary: null,
        failure: {
          player,
          attempts: attempt + 1,
          statusCode: details.statusCode,
          message: details.message,
        },
      };
    }
  }

  throw new Error(`Player summary retry loop ended unexpectedly for ${player.id}`);
}

export async function getBestPlayerDashboardDataUseCase(): Promise<BestPlayerDashboardData> {
  const bootstrap = await getBootstrap();

  if (!bootstrap || !Array.isArray(bootstrap.elements)) {
    throw new Error("Bootstrap data does not contain player elements");
  }

  const teams = bootstrap.teams ?? [];
  const elementTypes = bootstrap.element_types ?? [];
  const nextEvent = bootstrap.events?.find((event) => event.is_next) ?? null;
  const teamsById = new Map<number, FplTeam>(
    teams.map((team): [number, FplTeam] => [team.id, team])
  );
  const { shortlist, coverage } = scoreAndSelectPlayers(
    bootstrap.elements,
    elementTypes
  );
  const reports: PlayerAnalysis[] = [];
  const failures: SummaryFailure[] = [];

  if (nextEvent) {
    for (const { player } of shortlist) {
      const result = await fetchPlayerSummary(player);

      if (result.failure) {
        failures.push(result.failure);
        continue;
      }
      if (!result.summary) {
        throw new Error(`Missing player summary for player ${player.id}`);
      }

      reports.push(
        buildPlayerAnalysis(
          player,
          result.summary,
          nextEvent,
          elementTypes,
          teamsById
        )
      );
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    nextEvent,
    teams,
    elementTypes,
    priceWatchPlayers: bootstrap.elements,
    eligibleCount: bootstrap.elements.filter((player) => {
      const status = player.status?.toLowerCase();
      const chance = toNumber(player.chance_of_playing_next_round);

      return (
        status !== "u" &&
        status !== "n" &&
        status !== "s" &&
        (chance === null || chance > 25)
      );
    }).length,
    shortlist,
    reports,
    failures,
    positionCoverage: coverage,
  };
}
