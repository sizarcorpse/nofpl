import {
  ManagerPlayerAvatar,
  ManagerPlayerRow,
} from "@/components/manager/manager-card/manager-player";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ELEMENT_TYPE } from "@/utils/data";
import type { TeamPlayer } from "@/utils/type";

export const MANAGER_SQUAD_SECTION_VALUES = [
  "goalkeeper",
  "defenders",
  "midfielders",
  "forwards",
  "bench",
] as const;

type ManagerSquadSectionValue = (typeof MANAGER_SQUAD_SECTION_VALUES)[number];

interface ManagerSquadSection {
  value: ManagerSquadSectionValue;
  title: string;
  players: TeamPlayer[];
  showPosition?: boolean;
}

function getSquadSections(players: TeamPlayer[]): ManagerSquadSection[] {
  const starters = players.filter((player) => player.pick.position <= 11);
  const bench = players.filter((player) => player.pick.position > 11);
  const positionGroups = [
    {
      value: "goalkeeper",
      title: "Goalkeeper",
      elementType: 1,
    },
    {
      value: "defenders",
      title: "Defenders",
      elementType: 2,
    },
    {
      value: "midfielders",
      title: "Midfielders",
      elementType: 3,
    },
    {
      value: "forwards",
      title: "Forwards",
      elementType: 4,
    },
  ] as const;

  return [
    ...positionGroups.map((group) => ({
      value: group.value,
      title: group.title,
      players: starters.filter(
        (player) => player.element_type === group.elementType,
      ),
    })),
    {
      value: "bench",
      title: "Bench",
      players: bench,
      showPosition: true,
    },
  ];
}

function SquadSection({ section }: { section: ManagerSquadSection }) {
  const value = section.players.reduce(
    (total, player) => total + player.now_cost,
    0,
  );
  const points = section.players.reduce(
    (total, player) => total + player.total_points,
    0,
  );
  const playerCount = section.players.length;
  const playerLabel = `${playerCount} player${playerCount === 1 ? "" : "s"}`;

  return (
    <AccordionItem
      value={section.value}
      className="border-0 border-t border-fpl-line"
    >
      <AccordionTrigger className="gap-3 px-0 py-4 hover:no-underline">
        <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,0.85fr)_minmax(0,1.8fr)] items-center gap-3">
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-semibold leading-5 text-fpl-ink">
              {section.title}
            </span>
            <span className="mt-0.5 block truncate text-xs font-medium text-fpl-muted">
              {playerLabel} · £{(value / 10).toFixed(1)}
            </span>
          </span>
          <span className="flex min-w-0 items-center justify-end gap-3">
            <span className="flex shrink-0 items-center pl-3">
              {section.players.slice(0, 4).map((player, index) => (
                <ManagerPlayerAvatar
                  key={player.id}
                  player={player}
                  size="small"
                  decorative
                  className={index > 0 ? "-ml-3" : ""}
                />
              ))}
            </span>
            <span className="min-w-[42px] text-right">
              <span className="block text-xl font-bold leading-6 text-fpl-ink">
                {points}
              </span>
              <span className="block text-[9px] font-bold tracking-[0.14em] text-fpl-muted">
                PTS
              </span>
            </span>
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="px-0 pb-3">
        {section.players.length ? (
          section.players.map((player) => (
            <ManagerPlayerRow
              key={player.id}
              player={player}
              showPosition={section.showPosition}
            />
          ))
        ) : (
          <p className="py-2 text-sm text-fpl-muted">
            No players in this section.
          </p>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}

export function ManagerSquad({ players }: { players: TeamPlayer[] }) {
  const sections = getSquadSections(players);

  return (
    <Accordion type="multiple" className="w-full">
      {sections.map((section) => (
        <SquadSection key={section.value} section={section} />
      ))}
    </Accordion>
  );
}
