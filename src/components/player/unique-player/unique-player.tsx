"use client";

import { UniquePlayerDetails } from "@/components/player/unique-player/unique-player-details";
import { UniquePlayerLive } from "@/components/player/unique-player/unique-player-live";
import { UniquePlayerOverview } from "@/components/player/unique-player/unique-player-overview";
import { Card, CardContent } from "@/components/ui/card";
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
  const recentHistory = history.slice(0, 5);
  const upcomingFixtures = fixtures.slice(0, 5);
  const gameweek = recentHistory[0]?.round ?? upcomingFixtures[0]?.event;

  return (
    <Card className="relative w-full gap-4 pt-3 pb-0 border-fpl-line bg-fpl-card text-fpl-ink max-w-md">
      <CardContent className="flex flex-col px-3 gap-4 py-0">
        <UniquePlayerOverview player={player} fixtures={upcomingFixtures} />
        <UniquePlayerLive live={live} gameweek={gameweek} />
        <UniquePlayerDetails
          associated={associated}
          dropped={dropped}
          history={recentHistory}
          fixtures={upcomingFixtures}
        />
      </CardContent>
    </Card>
  );
}
