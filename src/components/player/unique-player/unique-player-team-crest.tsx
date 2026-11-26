import { cn } from "@/libs/shadcn/utils";
import { TEAMS } from "@/utils/data";
import Image from "next/image";

export function UniquePlayerTeamCrest({
  teamId,
  size = 20,
  className,
}: {
  teamId: number;
  size?: number;
  className?: string;
}) {
  const team = TEAMS[teamId];

  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-[7px]  text-[8px] font-extrabold text-muted-foreground",
        className,
      )}
      style={{ height: size, width: size }}
    >
      {team ? (
        <Image
          src={team.logo_url}
          alt=""
          width={size}
          height={size}
          unoptimized
          className="size-full object-contain p-[2px]"
        />
      ) : (
        <span>?</span>
      )}
    </span>
  );
}
