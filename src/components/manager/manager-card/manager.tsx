import { ManagerCaptaincy } from "@/components/manager/manager-card/manager-captaincy";
import { ManagerOverview } from "@/components/manager/manager-card/manager-overview";
import { ManagerSquad } from "@/components/manager/manager-card/manager-squad";
import { ManagerSquadHeading } from "@/components/manager/manager-card/manager-squad-heading";
import { Card } from "@/components/ui/card";
import type { Team } from "@/utils/type";
import Link from "next/link";

export default function Manager({ team }: { team: Team }) {
  const { manager, players } = team;

  return (
    <Card
      role="article"
      aria-label={`${manager.entry_name} manager squad`}
      className="relative mx-auto w-full max-w-sm gap-0 overflow-hidden rounded-[32px] border-border px-[12px] pb-6 py-[12px] font-sans text-card-foreground"
    >
      <Link
        href={`/manager/${manager.entry}`}
        className="block rounded-[20px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
      >
        <ManagerOverview manager={manager} players={players} />
      </Link>
      <ManagerCaptaincy players={players} />
      <ManagerSquadHeading event={manager.event} players={players} />
      <ManagerSquad players={players} />
    </Card>
  );
}
