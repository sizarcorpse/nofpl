import { cn } from "@/libs/shadcn/utils";
import { ELEMENT_TYPE, TEAMS } from "@/utils/data";
import type { TeamPlayer } from "@/utils/type";
import Image from "next/image";

type PlayerBadge = "C" | "V";
type AvatarSize = "regular" | "small";

const POSITION_SHORT_NAME: Record<number, string> = {
  1: "GK",
  2: "DEF",
  3: "MID",
  4: "FWD",
};

const AVATAR_SIZE_CLASS: Record<AvatarSize, string> = {
  regular: "size-10",
  small: "size-[34px]",
};

export function ManagerPlayerAvatar({
  player,
  size = "regular",
  badge,
  decorative = false,
  className,
}: {
  player: TeamPlayer;
  size?: AvatarSize;
  badge?: PlayerBadge;
  decorative?: boolean;
  className?: string;
}) {
  const roleClass =
    badge === "C"
      ? "ring-2 ring-fpl-lime"
      : badge === "V"
        ? "ring-2 ring-fpl-surface-muted"
        : size === "small"
          ? "ring-2 ring-fpl-card"
          : "";

  return (
    <span
      aria-hidden={decorative || undefined}
      className={cn(
        "relative block shrink-0 rounded-full bg-fpl-surface",
        AVATAR_SIZE_CLASS[size],
        roleClass,
        className,
      )}
    >
      <Image
        src={`https://resources.premierleague.com/premierleague25/photos/players/110x140/${player.code}.png`}
        alt={decorative ? "" : player.web_name}
        width={size === "small" ? 34 : 40}
        height={size === "small" ? 34 : 40}
        unoptimized
        className="size-full rounded-full object-cover object-top"
      />
      {badge && (
        <span
          className={cn(
            "absolute -bottom-1 -right-1 flex size-[17px] items-center justify-center rounded-full text-[9px] font-extrabold leading-none ring-2 ring-fpl-surface",
            badge === "C"
              ? "bg-fpl-lime text-fpl-hero-foreground"
              : "bg-fpl-surface-muted text-fpl-hero-foreground",
          )}
        >
          {badge}
        </span>
      )}
    </span>
  );
}

export function ManagerPlayerRow({
  player,
  showPosition = false,
}: {
  player: TeamPlayer;
  showPosition?: boolean;
}) {
  const team = TEAMS[player.team];
  const badge = player.pick.is_captain
    ? "C"
    : player.pick.is_vice_captain
      ? "V"
      : undefined;
  const positionName = POSITION_SHORT_NAME[player.element_type];

  return (
    <div className="flex items-center gap-3 border-t border-fpl-line py-[9px] first:border-t-0">
      <ManagerPlayerAvatar player={player} badge={badge} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold leading-5 text-fpl-ink">
          {player.first_name} {player.second_name}
        </p>
        <p className="mt-0.5 flex min-w-0 items-center gap-1.5 truncate text-xs text-fpl-muted">
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full ring-1 ring-fpl-line"
            style={
              team
                ? { backgroundColor: team.color_code }
                : { backgroundColor: "var(--fpl-muted)" }
            }
          />
          {showPosition && (
            <span>{positionName ? `${positionName} ·` : ""}</span>
          )}
          <span className="truncate">{team?.name ?? "Unknown club"}</span>
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-base font-bold leading-5 text-fpl-ink">
          £{(player.now_cost / 10).toFixed(1)}
        </p>
        <p className="mt-0.5 text-xs text-fpl-muted">
          {player.total_points} pts · {player.selected_by_percent}%
        </p>
      </div>
    </div>
  );
}
