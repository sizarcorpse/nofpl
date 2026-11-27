"use client";

import {
  EmptyPriceChangeList,
  getPriceChangeListHeight,
  PRICE_CHANGE_LIST_MAX_HEIGHT,
  PriceChangePlayerRow,
  PriceChangeProgressMetric,
} from "@/components/price-change/price-change-ui";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { PriceChangePlayer } from "@/utils/type";
import { ArrowDown, TrendingDown } from "lucide-react";
import { getProjectedPriceChange } from "@/utils/price-change";
import { useMemo } from "react";

type FallingPlayer = {
  player: PriceChangePlayer;
  currentProgress: number;
  projectedProgress: number;
  projectedPriceChange: number;
};

function getFallingPlayers(players: PriceChangePlayer[]): FallingPlayer[] {
  return players
    .flatMap((player) => {
      const nextProjection = player.price_change_projections.find(
        (projection) => projection.offset === 0,
      );
      const currentProgress = Number(player.price_change_percent);
      const projectedProgress = Number(nextProjection?.projected_percent);
      const projectedPriceChange = getProjectedPriceChange(projectedProgress);

      if (
        !nextProjection ||
        !Number.isFinite(currentProgress) ||
        !Number.isFinite(projectedProgress) ||
        projectedPriceChange >= 0
      ) {
        return [];
      }

      return [
        { player, currentProgress, projectedProgress, projectedPriceChange },
      ];
    })
    .sort(
      (a, b) =>
        a.projectedProgress - b.projectedProgress ||
        a.currentProgress - b.currentProgress ||
        a.player.id - b.player.id,
    );
}

export default function PriceFall({
  players,
}: {
  players: PriceChangePlayer[];
}) {
  const fallingPlayers = useMemo(() => getFallingPlayers(players), [players]);
  const fallenPlayers = useMemo(
    () =>
      players
        .filter((player) => player.cost_change_event < 0)
        .sort(
          (a, b) => a.cost_change_event - b.cost_change_event || a.id - b.id,
        ),
    [players],
  );

  return (
    <section aria-labelledby="price-fall-title" className="w-full max-w-4xl">
      <Card className="mx-auto w-full gap-0 rounded-[1.15rem] border border-border bg-card px-3 py-3 text-card-foreground shadow-sm">
        <CardContent className="flex flex-col gap-3 p-0">
          <header className="flex items-start justify-between gap-3 rounded-[20px] border border-border bg-muted/40 px-[14px] py-[13px]">
            <div className="min-w-0">
              <p className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-destructive">
                Fantasy Premier League
              </p>
              <h2
                id="price-fall-title"
                className="mt-[5px] truncate text-[18px] font-bold leading-[1.08] tracking-[-0.055em]"
              >
                Price Fall
              </h2>
              <p className="mt-[6px] text-[9px] font-semibold tracking-[0.025em] text-muted-foreground">
                Predicted and confirmed player price drops
              </p>
            </div>
            <Badge
              variant="outline"
              className="shrink-0 rounded-full border-destructive/30 bg-destructive/10 px-[8px] py-[4px] text-[8px] font-extrabold tracking-[0.08em] text-destructive"
            >
              <TrendingDown aria-hidden="true" className="mr-1 size-3" />
              MARKET
            </Badge>
          </header>

          <Tabs defaultValue="falling" className="gap-3">
            <TabsList
              aria-label="Player price drops"
              className="grid h-auto w-full grid-cols-2 gap-[3px] rounded-[14px] border border-border bg-muted/90 p-1 shadow-sm"
            >
              <TabsTrigger
                value="falling"
                className="min-h-8 rounded-[10px] px-2 py-[5px] text-[9px] font-extrabold tracking-[0.1em]"
              >
                FALLING
                <Badge
                  variant="outline"
                  className="h-auto shrink-0 rounded-[5px] border-destructive/30 bg-destructive/10 px-[5px] py-[2px] text-[8px] font-bold tracking-[0.06em] text-destructive"
                >
                  {fallingPlayers.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger
                value="fallen"
                className="min-h-8 rounded-[10px] px-2 py-[5px] text-[9px] font-extrabold tracking-[0.1em]"
              >
                FALLEN
                <Badge
                  variant="outline"
                  className="h-auto shrink-0 rounded-[5px] border-destructive/30 bg-destructive/10 px-[5px] py-[2px] text-[8px] font-bold tracking-[0.06em] text-destructive"
                >
                  {fallenPlayers.length}
                </Badge>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="falling" className="min-w-0">
              {fallingPlayers.length > 0 ? (
                <ScrollArea
                  role="region"
                  aria-label="Players projected to fall in price"
                  tabIndex={0}
                  className="w-full rounded-[16px]"
                  style={{
                    height: getPriceChangeListHeight(fallingPlayers.length),
                    maxHeight: PRICE_CHANGE_LIST_MAX_HEIGHT,
                  }}
                >
                  <ul className="overflow-hidden rounded-[16px] border border-border divide-y divide-border/70">
                    {fallingPlayers.map(
                      ({
                        player,
                        currentProgress,
                        projectedProgress,
                        projectedPriceChange,
                      }) => (
                        <PriceChangePlayerRow key={player.id} player={player}>
                          <div
                            aria-label={`Current progress ${currentProgress.toFixed(1)} percent; projected progress ${projectedProgress.toFixed(1)} percent at the next update; expected price fall of £${Math.abs(projectedPriceChange).toFixed(1)} million`}
                            className="flex shrink-0 items-center gap-[7px] sm:gap-3"
                          >
                            <PriceChangeProgressMetric
                              label="Current"
                              value={currentProgress}
                            />
                            <PriceChangeProgressMetric
                              label="Next"
                              value={projectedProgress}
                              priceChange={projectedPriceChange}
                            />
                            <ArrowDown
                              aria-hidden="true"
                              className="size-3.5 text-destructive"
                            />
                          </div>
                        </PriceChangePlayerRow>
                      ),
                    )}
                  </ul>
                </ScrollArea>
              ) : (
                <EmptyPriceChangeList>
                  No players are currently projected to fall at the next
                  update.
                </EmptyPriceChangeList>
              )}
              <p className="mt-2 px-1 text-[8px] leading-[1.5] text-muted-foreground">
                Offset 0 is the next price update. A projected value below
                -100% signals an expected fall; projections can change before
                the update.
              </p>
            </TabsContent>

            <TabsContent value="fallen" className="min-w-0">
              {fallenPlayers.length > 0 ? (
                <ScrollArea
                  role="region"
                  aria-label="Players who have fallen in price this gameweek"
                  tabIndex={0}
                  className="w-full rounded-[16px]"
                  style={{
                    height: getPriceChangeListHeight(fallenPlayers.length),
                    maxHeight: PRICE_CHANGE_LIST_MAX_HEIGHT,
                  }}
                >
                  <ul className="overflow-hidden rounded-[16px] border border-border divide-y divide-border/70">
                    {fallenPlayers.map((player) => (
                      <PriceChangePlayerRow key={player.id} player={player}>
                        <div
                          aria-label={`Price decreased by £${Math.abs(player.cost_change_event / 10).toFixed(1)} million this gameweek`}
                          className="flex shrink-0 items-center gap-2"
                        >
                          <div className="flex flex-col items-end gap-[3px]">
                            <span className="text-[7px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                              This GW
                            </span>
                            <strong className="text-[11px] font-extrabold leading-none tracking-[-0.025em] tabular-nums text-destructive">
                              -£
                              {Math.abs(
                                player.cost_change_event / 10,
                              ).toFixed(1)}
                              m
                            </strong>
                          </div>
                          <ArrowDown
                            aria-hidden="true"
                            className="size-3.5 text-destructive"
                          />
                        </div>
                      </PriceChangePlayerRow>
                    ))}
                  </ul>
                </ScrollArea>
              ) : (
                <EmptyPriceChangeList>
                  No players have fallen in price this gameweek.
                </EmptyPriceChangeList>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </section>
  );
}
