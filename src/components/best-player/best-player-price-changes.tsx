import {
  formatNumber,
  playerName,
  playerPriceProjection,
  price,
  SectionCard,
  TableFrame,
  teamName,
} from "@/components/best-player/best-player-shared";
import type { BestPlayerDashboardData } from "@/features/fpl/use-cases/best-player";
import type { Element } from "@/utils/type";

type PriceWatchItem = {
  player: Element;
  progress: number;
  change: number;
  likelihood: number | null;
};

function PriceWatchTable({
  title,
  players,
  data,
}: {
  title: string;
  players: PriceWatchItem[];
  data: BestPlayerDashboardData;
}) {
  return (
    <div className="min-w-0">
      <h3 className="mb-2 text-xs font-bold">{title}</h3>
      {players.length === 0 ? (
        <p className="text-[11px] text-muted-foreground">
          No bootstrap price projection crossed the ±100% progress threshold.
        </p>
      ) : (
        <TableFrame>
          <table className="w-full min-w-[570px] text-left text-[10px]">
            <thead className="bg-muted/70 text-[9px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-2 py-1.5">Player</th>
                <th className="px-2 py-1.5">Price</th>
                <th className="px-2 py-1.5">GW / season change</th>
                <th className="px-2 py-1.5">Projected progress</th>
                <th className="px-2 py-1.5">Transfers in / out</th>
                <th className="px-2 py-1.5">API likelihood</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {players.map(({ player, progress, likelihood }) => (
                <tr key={player.id}>
                  <td className="px-2 py-1.5 font-semibold">
                    {playerName(player)} ({teamName(player, data)})
                  </td>
                  <td className="px-2 py-1.5 tabular-nums">{price(player)}</td>
                  <td className="px-2 py-1.5 tabular-nums">
                    GW {player.cost_change_event >= 0 ? "+" : ""}
                    {(player.cost_change_event / 10).toFixed(1)}m / season{" "}
                    {player.cost_change_start >= 0 ? "+" : ""}
                    {(player.cost_change_start / 10).toFixed(1)}m
                  </td>
                  <td className="px-2 py-1.5 tabular-nums">
                    {progress.toFixed(1)}%
                  </td>
                  <td className="px-2 py-1.5 tabular-nums">
                    {player.transfers_in_event.toLocaleString()} /{" "}
                    {player.transfers_out_event.toLocaleString()}
                  </td>
                  <td className="px-2 py-1.5 tabular-nums">
                    {formatNumber(likelihood, 2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableFrame>
      )}
    </div>
  );
}

export default function BestPlayerPriceChanges({
  data,
}: {
  data: BestPlayerDashboardData;
}) {
  const projections: PriceWatchItem[] = [];

  for (const player of data.priceWatchPlayers) {
    const projection = playerPriceProjection(player);
    if (projection.progress !== null) {
      projections.push({
        player,
        progress: projection.progress,
        change: projection.change,
        likelihood: projection.likelihood,
      });
    }
  }

  const risers = projections
    .filter(({ change }) => change > 0)
    .sort((left, right) => right.progress - left.progress)
    .slice(0, 5);
  const fallers = projections
    .filter(({ change }) => change < 0)
    .sort((left, right) => left.progress - right.progress)
    .slice(0, 5);

  return (
    <SectionCard
      title="Price-change watch"
      description="Uses the bootstrap price-change projection when its progress crosses the API's ±100% threshold; transfer flow is shown as context, not treated as a guaranteed price move."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <PriceWatchTable title="Likely risers" players={risers} data={data} />
        <PriceWatchTable title="Likely fallers" players={fallers} data={data} />
      </div>
    </SectionCard>
  );
}
