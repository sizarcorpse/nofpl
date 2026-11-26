import {
  ManagerSquadSection,
  type ManagerSquadSectionData,
} from "@/components/manager/manager-card/manager-squad-section";
import { Accordion } from "@/components/ui/accordion";
import { Card } from "@/components/ui/card";
import type { TeamPlayer } from "@/utils/type";

function getSquadSections(players: TeamPlayer[]): ManagerSquadSectionData[] {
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
    ...positionGroups.map(
      (group): ManagerSquadSectionData => ({
        value: group.value,
        title: group.title,
        players: starters.filter(
          (player) => player.element_type === group.elementType,
        ),
      }),
    ),
    {
      value: "bench",
      title: "Bench",
      players: bench,
      showPosition: true,
    },
  ];
}

export function ManagerSquad({ players }: { players: TeamPlayer[] }) {
  const sections = getSquadSections(players);

  return (
    <Card className="overflow-hidden gap-0 rounded-[18px] border-border bg-card p-0">
      <Accordion type="multiple" defaultValue={["forwards"]} className="w-full">
        {sections.map((section) => (
          <ManagerSquadSection key={section.value} section={section} />
        ))}
      </Accordion>
    </Card>
  );
}
