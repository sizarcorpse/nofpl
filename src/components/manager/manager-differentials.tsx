import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  BestDifferential,
  DifferentialOwner,
  DifferentialPlayerAnalysis,
  DifferentialReport,
  FixtureSummary,
  MyDifferential,
  PointSourceTotals,
} from "@/features/fpl/use-cases/differentials";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

const UNAVAILABLE = "N/A";

function shortenUnavailable(value: string): string {
  return value.replace(/not available from API/gi, UNAVAILABLE);
}

interface DetailItem {
  label: string;
  value: ReactNode;
}

function formatText(value: string | null): string {
  return value === null ? UNAVAILABLE : shortenUnavailable(value);
}

function formatValue(value: number | null, digits = 1): string {
  return value === null ? UNAVAILABLE : value.toFixed(digits);
}

function formatPoints(value: number | null): string {
  return value === null ? UNAVAILABLE : String(value);
}

function formatPrice(value: number | null): string {
  return value === null ? UNAVAILABLE : `£${value.toFixed(1)}m`;
}

function formatLast3Average(player: DifferentialPlayerAnalysis): string {
  if (player.last3Average === null || player.last3PlayedMatches === null) {
    return UNAVAILABLE;
  }

  const unit =
    player.consistency.unit === "Not available from API"
      ? "played samples"
      : player.consistency.unit;

  return `${player.last3Average.toFixed(1)} over ${player.last3PlayedMatches} ${unit}`;
}

interface MetricGridItem {
  label: string;
  value: ReactNode;
}

function MetricGrid({
  ariaLabel,
  items,
}: {
  ariaLabel: string;
  items: MetricGridItem[];
}) {
  return (
    <dl aria-label={ariaLabel} className="grid grid-cols-3 gap-y-2">
      {items.map((item, index) => (
        <div
          key={item.label}
          className={`flex min-w-0 flex-col items-center gap-1 px-1 ${
            (index + 1) % 3 === 0 || index === items.length - 1
              ? ""
              : "border-r border-border"
          }`}
        >
          <dt className="max-w-full truncate text-center text-[8px] uppercase font-bold tracking-[0.06em] text-muted-foreground">
            {item.label}
          </dt>
          <dd className="min-w-0 max-w-full break-words text-center text-[10px] font-bold leading-3 tabular-nums">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function formatPointSources(sources: PointSourceTotals): ReactNode {
  return (
    <MetricGrid
      ariaLabel="Point sources (points)"
      items={[
        { label: "Goals", value: formatValue(sources.goals, 0) },
        { label: "Assists", value: formatValue(sources.assists, 0) },
        {
          label: "Clean sheets",
          value: formatValue(sources.cleanSheets, 0),
        },
        { label: "Bonus", value: formatValue(sources.bonus, 0) },
        { label: "Saves", value: formatValue(sources.saves, 0) },
        { label: "Appearance", value: formatValue(sources.appearance, 0) },
      ]}
    />
  );
}

function formatPointSourceFlag(player: DifferentialPlayerAnalysis): string {
  if (player.pointSourceFlag !== "Spike" || player.spikeShare === null) {
    return shortenUnavailable(player.pointSourceFlag);
  }

  return `Spike: ${(player.spikeShare * 100).toFixed(0)}% from one event`;
}

function formatConsistency(player: DifferentialPlayerAnalysis): ReactNode {
  return (
    <MetricGrid
      ariaLabel="Consistency"
      items={[
        {
          label: "5+ points",
          value: formatValue(player.consistency.fivePlus, 0),
        },
        {
          label: "2 or fewer",
          value: formatValue(player.consistency.twoOrFewer, 0),
        },
        {
          label: "Sample",
          value:
            player.consistency.sample === null
              ? UNAVAILABLE
              : `${player.consistency.sample} ${shortenUnavailable(player.consistency.unit)}`,
        },
      ]}
    />
  );
}

function formatStartsAndRotation(
  player: DifferentialPlayerAnalysis,
): ReactNode {
  const rotation =
    player.rotationRisk === "Moderate"
      ? "Mid"
      : player.rotationRisk === "Limited data"
        ? UNAVAILABLE
        : player.rotationRisk;

  return (
    <MetricGrid
      ariaLabel="Starts, substitutions, and rotation"
      items={[
        {
          label: "Starts",
          value:
            player.starts === null || player.scheduledMatches === null
              ? UNAVAILABLE
              : `${player.starts}/${player.scheduledMatches}`,
        },
        {
          label: "Subs",
          value: formatValue(player.subAppearances, 0),
        },
        { label: "Rotation", value: rotation },
      ]}
    />
  );
}

function formatUnderlying(player: DifferentialPlayerAnalysis): ReactNode {
  const hasUnderlyingData = !(
    player.xGPerGame === null &&
    player.xAPerGame === null &&
    player.xGIPerGame === null &&
    player.threatPerGame === null
  );
  const regression =
    !hasUnderlyingData && player.regression === "Not applicable"
      ? "No attacking xG signal for this position"
      : !hasUnderlyingData
        ? "no xG data"
        : shortenUnavailable(player.regression);

  return (
    <MetricGrid
      ariaLabel="Underlying data and regression"
      items={[
        { label: "xG / game", value: formatValue(player.xGPerGame, 2) },
        { label: "xA / game", value: formatValue(player.xAPerGame, 2) },
        { label: "xGI / game", value: formatValue(player.xGIPerGame, 2) },
        { label: "Threat / game", value: formatValue(player.threatPerGame) },
        { label: "Regression", value: regression },
      ]}
    />
  );
}

function formatFixture(fixture: FixtureSummary): string {
  const venue = fixture.venue ?? UNAVAILABLE;
  const opponent = fixture.opponent ?? UNAVAILABLE;
  const difficulty =
    fixture.difficulty === null ? UNAVAILABLE : String(fixture.difficulty);
  const defenceRank =
    fixture.opponentDefenceRank === null
      ? ""
      : ` · defence strength rank ${fixture.opponentDefenceRank}`;

  return `GW ${fixture.gameweekId ?? UNAVAILABLE}: ${opponent} (${venue}, FDR ${difficulty}${defenceRank})`;
}

function formatFixtureRun(player: DifferentialPlayerAnalysis): ReactNode {
  if (player.nextThreeFixtures.length === 0) {
    return UNAVAILABLE;
  }

  return (
    <div className="space-y-1">
      {player.nextThreeFixtures.map((fixture, index) => (
        <div key={`${fixture.gameweekId}-${index}`}>
          {formatFixture(fixture)}
        </div>
      ))}
      <div className="font-semibold">
        Average difficulty:{" "}
        {player.averageFixtureDifficulty === null
          ? UNAVAILABLE
          : `${player.averageFixtureDifficulty.toFixed(1)} (${player.fixtureDifficultySample}/${player.nextThreeFixtures.length} known)`}
      </div>
      {player.nextThreeFixtures.length < 3 && (
        <div className="text-muted-foreground">
          Only {player.nextThreeFixtures.length} upcoming fixtures available
          from API.
        </div>
      )}
    </div>
  );
}

function formatPrediction(player: DifferentialPlayerAnalysis): ReactNode {
  return (
    <MetricGrid
      ariaLabel="Prediction"
      items={[
        { label: "Floor", value: formatValue(player.prediction.floor) },
        { label: "Likely", value: formatValue(player.prediction.likely) },
        { label: "Ceiling", value: formatValue(player.prediction.ceiling) },
      ]}
    />
  );
}

function formatOwners(owners: DifferentialOwner[]): ReactNode {
  if (owners.length === 0) {
    return "None";
  }

  return (
    <span>
      {owners.map(({ owner, ownerId }, index) => (
        <span key={ownerId}>
          {index > 0 && ", "}
          {owner ? (
            <Link
              href={`/manager/${ownerId}`}
              className="text-primary underline-offset-2 hover:underline"
            >
              {shortenUnavailable(owner)}
            </Link>
          ) : (
            UNAVAILABLE
          )}
        </span>
      ))}
    </span>
  );
}

function GameweekStatGrid({
  gameweekIds,
  values,
  unit,
}: {
  gameweekIds: number[];
  values: Array<number | null>;
  unit: "pts" | "min";
}) {
  return (
    <MetricGrid
      ariaLabel={unit === "min" ? "Minutes by gameweek" : "Points by gameweek"}
      items={gameweekIds.map((gameweekId, index) => {
        const value = values[index] ?? null;

        return {
          label: `GW ${gameweekId}`,
          value:
            value === null
              ? UNAVAILABLE
              : unit === "min"
                ? `${value} min`
                : value,
        };
      })}
    />
  );
}

function TrendIndicator({ player }: { player: DifferentialPlayerAnalysis }) {
  const Icon =
    player.trend === "Rising"
      ? TrendingUp
      : player.trend === "Falling"
        ? TrendingDown
        : Minus;
  const color =
    player.trend === "Rising"
      ? "text-emerald-600 dark:text-emerald-400"
      : player.trend === "Falling"
        ? "text-destructive"
        : "text-muted-foreground";

  return (
    <span
      aria-label={`Trend: ${player.trend}`}
      className={`inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-semibold ${color}`}
      title={`Trend: ${player.trend}`}
    >
      <Icon aria-hidden="true" className="size-4" />
      {shortenUnavailable(player.trend)}
    </span>
  );
}

function DetailGrid({ items }: { items: DetailItem[] }) {
  return (
    <dl className="divide-y divide-border/70 rounded-lg border border-border/70">
      {items.map((item) => (
        <div
          key={item.label}
          className="grid grid-cols-1 items-start gap-3 px-3 py-2.5 xl:grid-cols-2"
        >
          <dt className="min-w-0 text-[9px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
            {item.label}
          </dt>
          <dd className="min-w-0 break-words text-[11px] font-medium leading-relaxed text-card-foreground">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function PlayerTrigger({
  player,
  rank,
  badges = [],
}: {
  player: DifferentialPlayerAnalysis;
  rank?: number;
  badges?: string[];
}) {
  return (
    <div className="grid w-full min-w-0 grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-2 pr-1 text-left sm:grid-cols-[40px_minmax(0,1fr)_auto] sm:gap-3">
      {player.playerCode === null ? (
        <span
          aria-label="Player image: N/A"
          className="grid size-9 place-items-center rounded-full bg-muted text-xs text-muted-foreground"
        >
          ?
        </span>
      ) : (
        <span className="relative block  shrink-0 overflow-hidden ">
          <Image
            src={`https://resources.premierleague.com/premierleague25/photos/players/110x140/${player.playerCode}.png`}
            alt={formatText(player.name)}
            width={46}
            height={56}
            unoptimized
            className="size-full object-contain object-top"
          />
        </span>
      )}

      <span className="flex min-w-0 flex-col gap-1">
        <span className="flex min-w-0 items-center gap-2">
          {rank !== undefined && (
            <span className="shrink-0 text-[10px] font-bold text-muted-foreground">
              #{rank}
            </span>
          )}
          <span className="truncate text-[11px] font-bold text-card-foreground">
            {formatText(player.name)}
          </span>
        </span>
        <span className="truncate text-[10px] font-medium text-muted-foreground">
          {formatText(player.position)} · {formatText(player.team)}
        </span>
        {badges.length > 0 && (
          <span className="flex flex-wrap gap-1">
            {badges.map((badge) => (
              <Badge
                key={badge}
                variant={
                  badge === "Avoid" || badge === "SELL"
                    ? "destructive"
                    : badge === "WATCH"
                      ? "secondary"
                      : "outline"
                }
                className="px-1.5 py-0 text-[8px]"
              >
                {badge}
              </Badge>
            ))}
          </span>
        )}
      </span>

      <span className="flex min-w-20 flex-col items-end gap-1 text-right">
        <span className="flex flex-col items-end gap-0.5">
          <span className="text-[8px] font-bold uppercase tracking-wide text-muted-foreground">
            Last-3 total
          </span>
          <span className="text-xs font-extrabold tabular-nums text-card-foreground">
            {formatPoints(player.last3Total)}
          </span>
        </span>
        <TrendIndicator player={player} />
      </span>
    </div>
  );
}

function StatusNote({ data }: { data: DifferentialReport }) {
  if (data.skippedManagers.length === 0) {
    return null;
  }

  return (
    <p
      role="status"
      className="rounded-lg border border-border bg-muted/50 px-4 py-3 text-xs text-muted-foreground"
    >
      Skipped picks for{" "}
      {data.skippedManagers.map(shortenUnavailable).join(", ")} after 3 retries
      on HTTP 429. League ownership counts are known for{" "}
      {data.successfulManagerCount} of {data.managerCount} managers.
    </p>
  );
}

function getAvailabilityDetails(player: DifferentialPlayerAnalysis): string {
  const chance =
    player.availability.chanceOfPlaying === null
      ? `Chance of playing: ${UNAVAILABLE}`
      : `Chance of playing: ${player.availability.chanceOfPlaying}%`;
  const status = `Status: ${player.availability.status ?? UNAVAILABLE}`;
  const news = `News: ${player.availability.news ?? UNAVAILABLE}`;

  return `${chance}; ${status}; ${news}`;
}

function getMyPlayerDetails(
  player: MyDifferential,
  gameweekIds: number[],
): DetailItem[] {
  return [
    { label: "League owners", value: String(player.leagueOwners) },
    {
      label: "Starter / bench",
      value: shortenUnavailable(player.starterBench),
    },
    { label: "Price", value: formatPrice(player.price) },
    {
      label: "Gameweek points",
      value: (
        <GameweekStatGrid
          gameweekIds={gameweekIds}
          values={player.gameweekPoints}
          unit="pts"
        />
      ),
    },
    { label: "Last-3 total", value: formatPoints(player.last3Total) },
    { label: "Last-3 average", value: formatLast3Average(player) },
    { label: "Trend", value: <TrendIndicator player={player} /> },
    {
      label: "Minutes by gameweek",
      value: (
        <GameweekStatGrid
          gameweekIds={gameweekIds}
          values={player.minutesByGameweek}
          unit="min"
        />
      ),
    },
    {
      label: "Starts / subs / rotation",
      value: formatStartsAndRotation(player),
    },
    { label: "Consistency", value: formatConsistency(player) },
    { label: "Point-source flag", value: formatPointSourceFlag(player) },
    {
      label: "Point sources (points)",
      value: formatPointSources(player.pointSources),
    },
    {
      label: "Underlying / regression",
      value: formatUnderlying(player),
    },
    { label: "Availability", value: getAvailabilityDetails(player) },
    {
      label: "Next 3 fixtures / average difficulty",
      value: formatFixtureRun(player),
    },
    { label: "Prediction", value: formatPrediction(player) },
    {
      label: "Verdict",
      value: (
        <Badge
          variant={
            player.verdict === "SELL"
              ? "destructive"
              : player.verdict === "WATCH"
                ? "secondary"
                : "outline"
          }
        >
          {player.verdict}
        </Badge>
      ),
    },
    { label: "Reason", value: shortenUnavailable(player.reason) },
  ];
}

function getBestPlayerDetails(
  player: BestDifferential,
  gameweekIds: number[],
): DetailItem[] {
  return [
    { label: "Rank", value: `#${player.rank}` },
    {
      label: "Weighted score",
      value: player.score === null ? UNAVAILABLE : player.score.toFixed(2),
    },
    { label: "Price", value: formatPrice(player.price) },
    { label: "Owned by", value: formatOwners(player.ownedBy) },
    {
      label: "Gameweek points",
      value: (
        <GameweekStatGrid
          gameweekIds={gameweekIds}
          values={player.gameweekPoints}
          unit="pts"
        />
      ),
    },
    { label: "Last-3 total", value: formatPoints(player.last3Total) },
    { label: "Last-3 average", value: formatLast3Average(player) },
    { label: "Trend", value: <TrendIndicator player={player} /> },
    {
      label: "Minutes by gameweek",
      value: (
        <GameweekStatGrid
          gameweekIds={gameweekIds}
          values={player.minutesByGameweek}
          unit="min"
        />
      ),
    },
    {
      label: "Starts / subs / rotation",
      value: formatStartsAndRotation(player),
    },
    { label: "Consistency", value: formatConsistency(player) },
    { label: "Point-source flag", value: formatPointSourceFlag(player) },
    {
      label: "Point sources (points)",
      value: formatPointSources(player.pointSources),
    },
    {
      label: "Underlying / regression",
      value: formatUnderlying(player),
    },
    { label: "Availability", value: getAvailabilityDetails(player) },
    {
      label: "Next 3 fixtures / average difficulty",
      value: formatFixtureRun(player),
    },
    { label: "Prediction", value: formatPrediction(player) },
    {
      label: "Labels",
      value: player.labels.length ? player.labels.join(", ") : UNAVAILABLE,
    },
    { label: "Reason", value: shortenUnavailable(player.reason) },
  ];
}

function MyDifferentialItem({
  player,
  gameweekIds,
}: {
  player: MyDifferential;
  gameweekIds: number[];
}) {
  return (
    <AccordionItem
      value={`group-a-${player.playerId}`}
      className="border-0 border-t border-border/70 first:border-t-0"
    >
      <AccordionTrigger className="rounded-none px-3 py-3 hover:no-underline">
        <PlayerTrigger player={player} badges={[player.verdict]} />
      </AccordionTrigger>
      <AccordionContent className="px-3 pb-3">
        <DetailGrid items={getMyPlayerDetails(player, gameweekIds)} />
      </AccordionContent>
    </AccordionItem>
  );
}

function BestDifferentialItem({
  player,
  gameweekIds,
}: {
  player: BestDifferential;
  gameweekIds: number[];
}) {
  return (
    <AccordionItem
      value={`group-b-${player.playerId}`}
      className="border-0 border-t border-border/70 first:border-t-0"
    >
      <AccordionTrigger className="rounded-none px-3 py-3 hover:no-underline">
        <PlayerTrigger
          player={player}
          rank={player.rank}
          badges={player.labels}
        />
      </AccordionTrigger>
      <AccordionContent className="px-3 pb-3">
        <DetailGrid items={getBestPlayerDetails(player, gameweekIds)} />
      </AccordionContent>
    </AccordionItem>
  );
}

export function ManagerDifferentials({ data }: { data: DifferentialReport }) {
  const hasSkippedManagers = data.skippedManagers.length > 0;
  const groupAEmptyMessage = data.viewedManagerPicksAvailable
    ? "No owned players meet the ownership threshold."
    : "Viewed manager picks are unavailable after HTTP 429 retries.";
  const groupBEmptyMessage = data.viewedManagerPicksAvailable
    ? "No players meet the ownership and availability criteria."
    : "Viewed manager picks are unavailable after HTTP 429 retries.";

  return (
    <div className="min-w-0 space-y-4 ">
      <h2 className="px-1 text-xs font-extrabold uppercase tracking-[0.12em] text-muted-foreground">
        Differentials
      </h2>

      {hasSkippedManagers && <StatusNote data={data} />}

      <Card className="w-full gap-0 rounded-[20px] border-border/70 bg-card">
        <CardHeader className="px-4 pb-3 pt-0">
          <CardTitle className="text-sm font-bold tracking-tight">
            My Differentials
          </CardTitle>
          {/* <CardDescription className="text-xs">
            Owned by the viewed manager and at most {data.maxOtherManagers}{" "}
            other league managers.
          </CardDescription> */}
        </CardHeader>
        <CardContent className="px-3 pb-3 pt-0">
          {data.viewedManagerPicksAvailable &&
          data.myDifferentials.length > 0 ? (
            <Accordion type="multiple" className="w-full">
              {data.myDifferentials.map((player) => (
                <MyDifferentialItem
                  key={player.playerId}
                  player={player}
                  gameweekIds={data.gameweekIds}
                />
              ))}
            </Accordion>
          ) : (
            <p className="rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground">
              {groupAEmptyMessage}
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="w-full gap-0 rounded-[20px] border-border/70 bg-card">
        <CardHeader className="px-4 pb-3 pt-0">
          <CardTitle className="text-sm font-bold tracking-tight">
            Rival Differentials
          </CardTitle>
          {/* <CardDescription className="text-xs">
            Top 10 by weighted 0–1 score: predicted points 35%, last-3 average
            25%, fixture run 15%, minutes security 15%, underlying safety 10%.
            Missing score inputs are excluded and remaining weights rescaled.
          </CardDescription> */}
        </CardHeader>
        <CardContent className="px-3 pb-3 pt-0">
          {data.viewedManagerPicksAvailable &&
          data.bestDifferentials.length > 0 ? (
            <Accordion type="multiple" className="w-full">
              {data.bestDifferentials.map((player) => (
                <BestDifferentialItem
                  key={player.playerId}
                  player={player}
                  gameweekIds={data.gameweekIds}
                />
              ))}
            </Accordion>
          ) : (
            <p className="rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground">
              {groupBEmptyMessage}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
