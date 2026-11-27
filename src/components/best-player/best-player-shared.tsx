import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  BestPlayerDashboardData,
  FixtureReport,
  PlayerAnalysis,
} from "@/features/fpl/use-cases/best-player";
import type { Element } from "@/utils/type";
import { getProjectedPriceChange } from "@/utils/price-change";
import type { ReactNode } from "react";

export function numberValue(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function formatNumber(
  value: number | null | undefined,
  digits = 1
): string {
  return value === null || value === undefined || !Number.isFinite(value)
    ? "—"
    : value.toFixed(digits);
}

export function formatUtc(value: string | null | undefined): string {
  if (!value || !Number.isFinite(Date.parse(value))) {
    return "No data";
  }

  return `${new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value))} UTC`;
}

export function playerName(player: Element): string {
  return player.web_name || `${player.first_name} ${player.second_name}`;
}

export function positionName(
  player: Element,
  data: BestPlayerDashboardData
): string {
  const position = data.elementTypes.find(
    ({ id }) => id === player.element_type
  );
  return position?.singular_name_short ?? position?.singular_name ?? "No data";
}

export function teamName(
  player: Element,
  data: BestPlayerDashboardData
): string {
  const team = data.teams.find(({ id }) => id === player.team);
  return team?.short_name ?? team?.name ?? "No data";
}

export function price(player: Element): string {
  return `£${(player.now_cost / 10).toFixed(1)}m`;
}

export function fixtureDescription(fixture: FixtureReport): string {
  const location = fixture.isHome ? "H" : "A";
  const parts = [
    `GW${fixture.event ?? "TBC"}`,
    `${fixture.isHome ? "vs" : "@"} ${fixture.opponentName} (${location})`,
    fixture.difficulty === null ? null : `FDR ${fixture.difficulty}`,
    fixture.opponentDefenceStrength === null
      ? null
      : `opp. venue defence ${fixture.opponentDefenceStrength}`,
  ].filter((part): part is string => part !== null);

  return parts.join(" · ");
}

export function nextFixtureLabel(
  report: PlayerAnalysis | undefined
): string {
  if (!report) {
    return "Summary unavailable";
  }
  if (!report.fixtureDataAvailable) {
    return "No fixture data";
  }
  if (report.nextFixtures.length === 0) {
    return "Blank gameweek";
  }

  return report.nextFixtures.map(fixtureDescription).join(" / ");
}

export function likelyReason(report: PlayerAnalysis): string {
  const parts: string[] = [];

  if (report.recent3.points !== null) {
    parts.push(
      `${report.recent3.points.toFixed(1)} avg over last ${report.recent3.games}`
    );
  }
  if (report.recent5.points !== null) {
    parts.push(
      `${report.recent5.points.toFixed(1)} avg over last ${report.recent5.games}`
    );
  }
  if (report.nextFixtures.length > 0) {
    parts.push(report.nextFixtures.map(fixtureDescription).join(" + "));
  }
  if (report.position === "GKP" || report.position === "DEF") {
    if (report.positionStats.cleanSheetRate !== null) {
      parts.push(
        `last-five clean-sheet rate ${(report.positionStats.cleanSheetRate * 100).toFixed(0)}%`
      );
    }
    if (report.positionStats.savesPerAppearance !== null) {
      parts.push(
        `${report.positionStats.savesPerAppearance.toFixed(1)} saves/game`
      );
    }
  } else if (report.recent5.xGI !== null) {
    parts.push(`${report.recent5.xGI.toFixed(2)} xGI/game`);
  }

  return parts.length > 0 ? parts.join("; ") : "No supporting sample data";
}

export function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Card className="w-full gap-0 rounded-[1.15rem] border border-border bg-card px-3 py-3 text-card-foreground shadow-sm">
      <CardHeader className="px-1 pb-3 pt-1">
        <CardTitle className="text-sm font-bold tracking-tight">
          {title}
        </CardTitle>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </CardHeader>
      <CardContent className="min-w-0 p-0">{children}</CardContent>
    </Card>
  );
}

export function TableFrame({ children }: { children: ReactNode }) {
  return (
    <div className="max-h-[70vh] w-full overflow-auto rounded-xl border border-border [&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-10 [&_thead_th]:bg-muted/95">
      {children}
    </div>
  );
}

export function TrendBadge({
  trend,
}: {
  trend: PlayerAnalysis["trend"];
}) {
  const style =
    trend === "Rising"
      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
      : trend === "Falling"
        ? "border-destructive/30 bg-destructive/10 text-destructive"
        : "border-border bg-muted text-muted-foreground";

  return (
    <Badge variant="outline" className={`whitespace-nowrap ${style}`}>
      {trend}
    </Badge>
  );
}

export function playerPriceProjection(player: Element): {
  progress: number | null;
  change: number;
  likelihood: number | null;
} {
  const projection = player.price_change_projections.find(
    ({ offset }) => offset === 0
  );
  const progress = numberValue(projection?.projected_percent);

  return {
    progress,
    change: progress === null ? 0 : getProjectedPriceChange(progress),
    likelihood: numberValue(projection?.likelihood),
  };
}
