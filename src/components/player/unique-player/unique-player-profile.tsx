import { UniquePlayerTeamCrest } from "@/components/player/unique-player/unique-player-team-crest";
import {
  formatFixtureDate,
  getOpponentTeamId,
} from "@/components/player/unique-player/unique-player-utils";
import { Badge } from "@/components/ui/badge";
import { ELEMENT_TYPE, TEAMS } from "@/utils/data";
import type {
  ElementSummaryUpcomingFixture,
  UniquePlayer as UniquePlayerData,
} from "@/utils/type";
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

  return (
    <section
      aria-labelledby={`player-name-${player.id}`}
      className="grid min-h-[146px] grid-cols-[96px_minmax(0,1fr)_66px] items-center gap-[9px] overflow-hidden rounded-[20px] border border-border bg-muted/40 pb-[11px] pl-2 pr-[11px] pt-[10px]"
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

      <div
        aria-label={
          nextFixture
            ? `Next match: ${opponent?.name ?? "Unknown club"}, ${nextFixture.is_home ? "home" : "away"}, gameweek ${nextFixture.event}`
            : "No upcoming fixture"
        }
        className="z-10 flex min-w-0 flex-col items-end gap-[6px] text-right"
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
              <span className="truncate">{opponent?.short_name ?? "TBC"}</span>
            </div>
            <small className="text-[8px] leading-[1.3] text-muted-foreground">
              {nextFixture.is_home ? "Home" : "Away"} · GW{nextFixture.event}
              <br />
              {formatFixtureDate(nextFixture.kickoff_time, true)}
            </small>
          </>
        ) : (
          <>
            <Badge variant="outline" className="px-[6px] py-1 text-[8px]">
              TBC
            </Badge>
            <small className="text-[8px] leading-[1.3] text-muted-foreground">
              No upcoming fixture
            </small>
          </>
        )}
      </div>
    </section>
  );
}
