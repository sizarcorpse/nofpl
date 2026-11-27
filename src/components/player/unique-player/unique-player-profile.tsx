import { UniquePlayerTeamCrest } from "@/components/player/unique-player/unique-player-team-crest";
import {
  getOpponentTeamId,
} from "@/components/player/unique-player/unique-player-utils";
import { Badge } from "@/components/ui/badge";
import { ELEMENT_TYPE, TEAMS } from "@/utils/data";
import type {
  ElementSummaryUpcomingFixture,
  UniquePlayer as UniquePlayerData,
} from "@/utils/type";
import { CircleHelp, Minus, TrendingDown, TrendingUp } from "lucide-react";
import Image from "next/image";

type Player = UniquePlayerData["player"];

const POSITION_ABBREVIATIONS: Record<number, string> = {
  1: "GK",
  2: "DEF",
  3: "MID",
  4: "FWD",
};

export function UniquePlayerProfile({
  player,
  fixtures,
}: {
  player: Player;
  fixtures: ElementSummaryUpcomingFixture[];
}) {
  const team = TEAMS[player.team];
  const nextFixture = fixtures[0];
  const opponent = nextFixture
    ? TEAMS[getOpponentTeamId(nextFixture)]
    : undefined;
  const playerName = `${player.first_name} ${player.second_name}`;
  const offsetZeroProjection = player.price_change_projections.find(
    (projection) => projection.offset === 0,
  );
  const projectedProgress = Number(offsetZeroProjection?.projected_percent);
  const marketProgress =
    offsetZeroProjection && Number.isFinite(projectedProgress)
      ? projectedProgress
      : undefined;
  const marketProgressLabel =
    marketProgress === undefined ? "—" : marketProgress.toFixed(1);
  const gameweekPriceChange = player.cost_change_event;
  const trend =
    marketProgress === undefined
      ? "Unavailable"
      : marketProgress > 0
        ? "Rising"
        : marketProgress < 0
          ? "Falling"
          : "Stable";
  const TrendIcon =
    marketProgress === undefined
      ? CircleHelp
      : marketProgress > 0
        ? TrendingUp
        : marketProgress < 0
          ? TrendingDown
          : Minus;
  const trendClassName =
    marketProgress === undefined
      ? "text-muted-foreground"
      : marketProgress > 0
        ? "text-primary"
        : marketProgress < 0
          ? "text-destructive"
          : "text-muted-foreground";
  const gameweekPriceChangeLabel =
    gameweekPriceChange === 0
      ? undefined
      : `GW ${gameweekPriceChange > 0 ? "RAISED" : "FALLEN"} ${gameweekPriceChange > 0 ? "+" : ""}${gameweekPriceChange}`;

  return (
    <section
      aria-labelledby={`player-name-${player.id}`}
      className="grid min-h-[146px] grid-cols-[96px_minmax(0,1fr)_84px] items-center gap-[9px] overflow-hidden rounded-[20px] border border-border bg-muted/40 pb-[11px] pl-2 pr-[11px] pt-[10px]"
      style={{ background: team.gradient }}
    >
      <div className="relative -mb-[11px] h-[125px] w-[96px] self-end overflow-hidden rounded-t-[15px]">
        <Image
          src={`https://resources.premierleague.com/premierleague25/photos/players/110x140/${player.code}.png`}
          alt={playerName}
          width={110}
          height={140}
          unoptimized
          sizes="96px"
          className="h-full w-full object-cover object-top"
        />
      </div>

      <div className="z-10 min-w-0 self-center">
        <div className="mb-[7px] flex items-center gap-[5px] text-[9px] font-semibold tracking-[0.08em] text-muted-foreground">
          <Badge
            variant="outline"
            className="h-auto rounded-[5px] border-primary/30 bg-primary/10 px-[5px] py-[3px] text-[8px] font-extrabold tracking-[0.06em] text-primary"
          >
            {POSITION_ABBREVIATIONS[player.element_type] ?? "—"}
          </Badge>
          <span className="truncate">
            {ELEMENT_TYPE[player.element_type] ?? "Player"}
          </span>
        </div>
        <h1
          id={`player-name-${player.id}`}
          className="truncate text-[18px] font-bold leading-[1.08] tracking-[-0.055em]"
        >
          {playerName}
        </h1>
        <p className="mt-[7px] flex items-center gap-[5px] text-[9px] font-semibold tracking-[0.025em] text-muted-foreground">
          <UniquePlayerTeamCrest teamId={player.team} size={24} />
          <span className="truncate">{team?.name ?? "Unknown club"}</span>
        </p>
      </div>

      <div className="z-10 flex min-w-0 flex-col items-end gap-[9px] text-right">
        <div
          aria-label={
            nextFixture
              ? `Next match: ${opponent?.name ?? "Unknown club"}`
              : "No upcoming fixture"
          }
          className="flex min-w-0 flex-col items-end gap-[6px]"
        >
          <span className="text-[8px] font-extrabold tracking-[0.12em] text-muted-foreground">
            NEXT MATCH
          </span>
          {nextFixture ? (
            <>
              <div className="inline-flex max-w-full items-center gap-[5px] rounded-[8px] border border-border bg-background/70 px-[6px] py-1 text-[10px] font-extrabold tracking-[0.04em]">
                <UniquePlayerTeamCrest
                  teamId={getOpponentTeamId(nextFixture)}
                  size={20}
                />
                <span className="truncate">
                  {opponent?.short_name ?? "TBC"}
                </span>
              </div>
            </>
          ) : (
            <>
              <Badge variant="outline" className="px-[6px] py-1 text-[8px]">
                TBC
              </Badge>
              <span className="text-[8px] leading-[1.3] text-muted-foreground">
                No upcoming fixture
              </span>
            </>
          )}
        </div>

        <div
          aria-label={`Market: offset zero projected progress ${marketProgressLabel} percent, ${trend.toLowerCase()}${gameweekPriceChangeLabel ? `; ${gameweekPriceChangeLabel}` : ""}`}
          className="flex min-w-0 flex-col items-end gap-[3px]"
        >
          <span className="text-[8px] font-extrabold tracking-[0.12em] text-muted-foreground">
            MARKET
          </span>
          <strong className="text-[10px] font-extrabold leading-none tracking-[-0.025em] tabular-nums">
            {marketProgress === undefined
              ? "CURRENT —"
              : `CURRENT ${marketProgressLabel}%`}
          </strong>
          <span
            title={`Currently ${trend.toLowerCase()}`}
            className={`inline-flex items-center gap-[3px] text-[8px] font-bold tabular-nums ${trendClassName}`}
          >
            {trend.toUpperCase()}
            <TrendIcon aria-hidden="true" className="size-3" />
          </span>
          {gameweekPriceChangeLabel && (
            <span
              className={`text-[7px] font-extrabold leading-none tabular-nums ${
                gameweekPriceChange > 0
                  ? "text-primary"
                  : "text-destructive"
              }`}
            >
              {gameweekPriceChangeLabel}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
