import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import type { EntryHistoryEvent } from "@/utils/type";

const UNAVAILABLE = "N/A";

function formatNumber(value: number | null): string {
  return value === null ? UNAVAILABLE : String(value);
}

function formatMoney(value: number | null): string {
  return value === null ? UNAVAILABLE : `£${(value / 10).toFixed(1)}m`;
}

export function ManagerHistory({
  history,
}: {
  history: EntryHistoryEvent[];
}) {
  const rows = [...history].sort((left, right) => right.event - left.event);

  return (
    <Card className="min-w-0 gap-0 overflow-hidden rounded-[20px] border-border/70 bg-card">
      <CardHeader className="px-4 pb-3 pt-4">
        <CardTitle className="text-sm font-bold tracking-tight">
          Manager History
        </CardTitle>
        <CardDescription>Current season gameweeks</CardDescription>
      </CardHeader>
      <CardContent className="min-w-0 px-0 pb-0">
        {rows.length > 0 ? (
          <ScrollArea
            role="region"
            aria-label="Manager current-season gameweek history"
            tabIndex={0}
            className="h-[280px] w-full"
          >
            <table className="w-full min-w-[760px] border-collapse tabular-nums">
              <caption className="sr-only">
                Manager current-season gameweek history
              </caption>
              <thead>
                <tr>
                  {[
                    ["GW", "Gameweek"],
                    ["PTS", "Gameweek points"],
                    ["TOTAL", "Total points"],
                    ["RANK", "Gameweek rank"],
                    ["OR", "Overall rank"],
                    ["VALUE", "Team value"],
                    ["BANK", "Bank"],
                    ["IN", "Transfers made"],
                    ["TC", "Transfer cost"],
                    ["BP", "Bench points"],
                  ].map(([label, title]) => (
                    <th
                      key={label}
                      scope="col"
                      title={title}
                      className="sticky top-0 z-10 whitespace-nowrap border-b border-border bg-card px-2 py-2 text-center text-[8px] font-extrabold uppercase tracking-[0.07em] text-muted-foreground"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((event) => (
                  <tr key={event.event}>
                    <td className="border-b border-border/80 px-2 py-2 text-center text-[10px] font-semibold">
                      GW {event.event}
                    </td>
                    <td className="border-b border-border/80 px-2 py-2 text-center text-[10px]">
                      {formatNumber(event.points)}
                    </td>
                    <td className="border-b border-border/80 px-2 py-2 text-center text-[10px]">
                      {formatNumber(event.total_points)}
                    </td>
                    <td className="border-b border-border/80 px-2 py-2 text-center text-[10px]">
                      {formatNumber(event.rank)}
                    </td>
                    <td className="border-b border-border/80 px-2 py-2 text-center text-[10px]">
                      {formatNumber(event.overall_rank)}
                    </td>
                    <td className="border-b border-border/80 px-2 py-2 text-center text-[10px]">
                      {formatMoney(event.value)}
                    </td>
                    <td className="border-b border-border/80 px-2 py-2 text-center text-[10px]">
                      {formatMoney(event.bank)}
                    </td>
                    <td
                      title="Transfers made"
                      className="border-b border-border/80 px-2 py-2 text-center text-[10px]"
                    >
                      {formatNumber(event.event_transfers)}
                    </td>
                    <td className="border-b border-border/80 px-2 py-2 text-center text-[10px]">
                      {formatNumber(event.event_transfers_cost)}
                    </td>
                    <td className="border-b border-border/80 px-2 py-2 text-center text-[10px]">
                      {formatNumber(event.points_on_bench)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        ) : (
          <p className="px-4 pb-4 text-sm text-muted-foreground">
            N/A — current-season history.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
