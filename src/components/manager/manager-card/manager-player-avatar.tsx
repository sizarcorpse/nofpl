import { cn } from "@/libs/shadcn/utils";
import type { TeamPlayer } from "@/utils/type";
import Image from "next/image";

type PlayerBadge = "C" | "V";
type AvatarSize = "regular" | "row" | "small";

const AVATAR_SIZE_CLASS: Record<AvatarSize, string> = {
  regular: "size-10",
  row: "size-[37px]",
  small: "size-[27px]",
};

const AVATAR_SIZE_PIXELS: Record<AvatarSize, number> = {
  regular: 40,
  row: 37,
  small: 27,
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
      ? "ring-2 ring-primary"
      : badge === "V"
        ? "ring-2 ring-muted-foreground"
        : size === "small"
          ? "ring-2 ring-card"
          : "";
  const badgeSizeClass =
    size === "row" ? "size-[15px] text-[7px]" : "size-4 text-[8px]";

  return (
    <span
      aria-hidden={decorative || undefined}
      className={cn(
        "relative block shrink-0 rounded-full border border-border bg-muted",
        AVATAR_SIZE_CLASS[size],
        roleClass,
        className,
      )}
    >
      <Image
        src={`https://resources.premierleague.com/premierleague25/photos/players/110x140/${player.code}.png`}
        alt={decorative ? "" : player.web_name}
        width={AVATAR_SIZE_PIXELS[size]}
        height={AVATAR_SIZE_PIXELS[size]}
        unoptimized
        className="size-full rounded-full object-cover object-top"
      />
      {badge && (
        <span
          className={cn(
            "absolute -bottom-px -right-[2px] flex items-center justify-center rounded-full font-black leading-none ring-2 ring-card",
            badgeSizeClass,
            badge === "C"
              ? "bg-primary text-primary-foreground"
              : "bg-muted-foreground text-primary-foreground",
          )}
        >
          {badge}
        </span>
      )}
    </span>
  );
}
