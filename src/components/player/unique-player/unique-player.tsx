"use client";

import { UniquePlayerDetails } from "@/components/player/unique-player/unique-player-details";
import { UniquePlayerOverview } from "@/components/player/unique-player/unique-player-overview";
import { UniquePlayerProfile } from "@/components/player/unique-player/unique-player-profile";
import { Card, CardContent } from "@/components/ui/card";
import { TEAMS } from "@/utils/data";
import type { UniquePlayer as UniquePlayerData } from "@/utils/type";

export default function UniquePlayer({
  player: playerData,
}: {
  player: UniquePlayerData;
}) {
  const {
    player,
    associated,
    dropped,
    live,
    summary: { history, fixtures },
  } = playerData;
  const fullHistory = history;
  const recentHistory = fullHistory.slice(0, 5);
  const upcomingFixtures = fixtures.slice(0, 5);
  const gameweek = recentHistory[0]?.round ?? upcomingFixtures[0]?.event;

  return (
    <Card className="mx-auto w-full max-w-sm gap-0 rounded-[1.15rem] border border-border bg-card px-3 py-3 text-card-foreground shadow-sm">
      <CardContent className="flex flex-col gap-0 p-0">
        <UniquePlayerProfile player={player} fixtures={upcomingFixtures} />
        <UniquePlayerOverview player={player} />
        <UniquePlayerDetails
          associated={associated}
          dropped={dropped}
          fullHistory={fullHistory}
          gameweek={gameweek}
          live={live}
          recentHistory={recentHistory}
          fixtures={upcomingFixtures}
          teamId={player.team}
        />
      </CardContent>
    </Card>
  );
}
