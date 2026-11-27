import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function StandingSkeleton() {
  return (
    <Card className="mx-auto w-full max-w-4xl gap-0 rounded-[1.15rem] border border-border bg-card px-3 py-3 shadow-sm">
      <CardContent className="flex flex-col gap-3 p-0">
        <div className="flex items-start justify-between gap-3 rounded-[20px] border border-border bg-muted/40 px-[14px] py-[13px]">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-2 w-32" />
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-2 w-28" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <div className="flex items-center justify-between gap-2 px-1">
          <Skeleton className="h-2 w-10" />
          <Skeleton className="h-8 w-[152px] rounded-[10px]" />
        </div>
        <div className="overflow-hidden rounded-[16px] border border-border">
          <div className="flex flex-col">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className="flex h-[46px] items-center gap-3 border-t border-border/70 px-2 first:border-t-0"
              >
                <div className="flex w-[52px] shrink-0 items-center gap-[5px]">
                  <Skeleton className="size-7 rounded-[9px]" />
                  <Skeleton className="size-3.5" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <Skeleton className="h-2.5 w-32 max-w-full" />
                  <Skeleton className="h-2 w-24 max-w-full" />
                </div>
                <Skeleton className="h-2.5 w-7" />
                <Skeleton className="h-3 w-10" />
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
