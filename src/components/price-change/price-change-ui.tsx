import { UniquePlayerTeamCrest } from "@/components/player/unique-player/unique-player-team-crest";
import { Badge } from "@/components/ui/badge";
import { TEAMS } from "@/utils/data";
import type { PriceChangePlayer } from "@/utils/type";
import Image from "next/image";
import type { ReactNode } from "react";

const PRICE_CHANGE_LIST_ROW_HEIGHT = 64;
export const PRICE_CHANGE_LIST_MAX_HEIGHT = 320;

export function getPriceChangeListHeight(itemCount: number): number {
  return Math.min(
    itemCount * PRICE_CHANGE_LIST_ROW_HEIGHT,
    PRICE_CHANGE_LIST_MAX_HEIGHT,
  );
}

const POSITION_ABBREVIATIONS: Record<number, string> = {
  1: "GK",
  2: "DEF",
  3: "MID",
  4: "FWD",
};

export function PriceChangePlayerRow({
  player,
  children,
}: {
  player: PriceChangePlayer;
  children: ReactNode;
}) {
  const team = TEAMS[player.team];

  return (
    <li className="grid grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-2 px-2 pt-1 pb-0 transition-colors hover:bg-muted/40 sm:grid-cols-[48px_minmax(0,1fr)_auto] sm:gap-3 sm:px-3">
      <div className="relative h-[52px] w-[42px] overflow-hidden sm:h-[58px] sm:w-[48px]">
        <Image
          src={`https://resources.premierleague.com/premierleague25/photos/players/110x140/${player.code}.png`}
          alt={player.web_name}
          width={110}
          height={140}
          unoptimized
          sizes="48px"
          className="size-full object-cover object-top"
        />
      </div>

      <div className="min-w-0">
        <p className="truncate text-[11px] font-bold tracking-[-0.025em]">
          {player.web_name}
        </p>
        <div className="mt-[5px] flex min-w-0 items-center gap-[5px] text-[8px] font-semibold tracking-[0.025em] text-muted-foreground">
          <UniquePlayerTeamCrest teamId={player.team} size={20} />
          <Badge
            variant="outline"
            className="h-auto shrink-0 rounded-[5px] border-primary/30 bg-primary/10 px-[5px] py-[2px] text-[8px] font-extrabold tracking-[0.06em] text-primary"
          >
            {POSITION_ABBREVIATIONS[player.element_type] ?? "—"}
          </Badge>
          <span className="truncate">{team?.name ?? "Unknown club"}</span>
        </div>
      </div>

      {children}
    </li>
  );
}

export function PriceChangeProgressMetric({
  label,
  value,
  priceChange,
}: {
  label: string;
  value: number;
  priceChange?: number;
}) {
  return (
    <span className="flex min-w-[42px] flex-col items-end gap-[3px]">
      <span className="text-[7px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
        {label}
      </span>
      <strong className="text-[10px] font-extrabold leading-none tracking-[-0.02em] tabular-nums">
        {value.toFixed(1)}%
      </strong>
      {priceChange !== undefined && (
        <span
          className={`text-[8px] font-extrabold leading-none tabular-nums ${
            priceChange > 0 ? "text-primary" : "text-destructive"
          }`}
        >
          {priceChange > 0 ? "+" : "-"}£{Math.abs(priceChange).toFixed(1)}m
        </span>
      )}
    </span>
  );
}

export function EmptyPriceChangeList({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-[14px] border border-border bg-muted/30 px-3 py-7 text-center text-[9px] font-semibold text-muted-foreground">
      {children}
    </p>
  );
}
