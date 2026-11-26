"use client";

import { ManagerCaptaincy } from "@/components/manager/manager-card/manager-captaincy";
import { ManagerOverview } from "@/components/manager/manager-card/manager-overview";
import { ManagerSquad } from "@/components/manager/manager-card/manager-squad";
import { Card } from "@/components/ui/card";
import type { Team } from "@/utils/type";

export default function Manager({ team }: { team: Team }) {
  const { manager, players } = team;

  return (
    <Card
      className="relative w-full gap-4 rounded-[28px] border-fpl-line bg-fpl-card p-5 text-fpl-ink"
      style={{
        boxShadow:
          "0 1px 0 var(--fpl-line), 0 24px 60px -30px var(--fpl-shadow)",
      }}
    >
      <ManagerOverview manager={manager} players={players} />
      <ManagerCaptaincy players={players} />
      <ManagerSquad players={players} />
    </Card>
  );
}
