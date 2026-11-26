import { ELEMENT_TYPE, TEAMS } from "@/utils/data";
import type {
  ElementSummaryUpcomingFixture,
  UniquePlayer as UniquePlayerData,
} from "@/utils/type";
import { Award, Crown, Tag, TrendingUp, Users } from "lucide-react";
import Image from "next/image";

type Player = UniquePlayerData["player"];

function getOpponentTeamId(fixture: ElementSummaryUpcomingFixture): number {
  return fixture.is_home ? fixture.team_a : fixture.team_h;
}

function PlayerMetric({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof Tag;
  value: string;
  label: string;
}) {
  return (
    <div className="flex min-w-0 flex-col rounded-2xl bg-fpl-chip-background px-2 py-2 text-fpl-chip-foreground">
      {/* <Icon
        aria-hidden="true"
        className="mb-1.5 size-3.5 text-fpl-lime"
        strokeWidth={2}
      /> */}
      <span className="truncate text-[17px] font-bold leading-5">{value}</span>
      <span className="mt-0.5 truncate text-[8px] font-semibold tracking-[0.11em] text-fpl-chip-muted">
        {label}
      </span>
    </div>
  );
}

export function UniquePlayerOverview({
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
  const nextFixtureLabel = nextFixture
    ? `NEXT · ${opponent?.short_name ?? "TBC"} (${nextFixture.is_home ? "H" : "A"}) · GW${nextFixture.event}`
    : "NO UPCOMING FIXTURE";

  const metrics = [
    {
      icon: Tag,
      value: `£${(player.now_cost / 10).toFixed(1)}`,
      label: "PRICE",
    },
    { icon: TrendingUp, value: player.form, label: "FORM" },
    { icon: Award, value: player.total_points.toString(), label: "TOTAL" },
    {
      icon: Users,
      value: `${player.selected_by_percent}%`,
      label: "OWNED",
    },
    {
      icon: Crown,
      value: player.captain_count.toString(),
      label: "CAPTAIN",
    },
  ];

  return (
    <section className="rounded-2xl bg-fpl-lime p-4 text-fpl-hero-foreground">
      <div className="grid grid-cols-[minmax(0,1fr)_104px] items-stretch gap-3">
        <div className="min-w-0 self-center">
          <p className="truncate text-[10px] font-bold uppercase tracking-[0.16em]">
            {ELEMENT_TYPE[player.element_type] ?? "Player"}
            {" · "}
            {team?.name ?? "Unknown club"}
          </p>
          <p className="mt-4 truncate text-base font-medium leading-6">
            {player.first_name}
          </p>
          <h2 className="truncate text-2xl font-bold uppercase leading-[0.95] tracking-[-0.035em]">
            {player.second_name}
          </h2>
          <p className="mt-3 inline-flex max-w-full items-center rounded-full bg-fpl-chip-background px-3 py-1.5 text-[10px] font-bold text-fpl-lime">
            <span className="truncate">{nextFixtureLabel}</span>
          </p>
        </div>

        <div className="relative h-33 w-26 overflow-hidden rounded-[18px]">
          <Image
            src={`https://resources.premierleague.com/premierleague25/photos/players/110x140/${player.code}.png`}
            alt={`${player.first_name} ${player.second_name}`}
            width={104}
            height={132}
            unoptimized
            className="h-full w-full object-cover object-top"
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-5 gap-1.5">
        {metrics.map((metric) => (
          <PlayerMetric key={metric.label} {...metric} />
        ))}
      </div>
    </section>
  );
}
