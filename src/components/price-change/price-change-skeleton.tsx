import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function PriceChangeSkeleton() {
  return (
    <Card className="mx-auto w-full max-w-4xl gap-0 rounded-[1.15rem] border border-border bg-card px-3 py-3 shadow-sm">
      <CardContent className="flex flex-col gap-3 p-0">
        <div className="flex items-start justify-between gap-3 rounded-[20px] border border-border bg-muted/40 px-[14px] py-[13px]">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-2 w-32" />
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-2 w-52 max-w-full" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="h-10 w-full rounded-[14px]" />
        <div className="overflow-hidden rounded-[16px] border border-border">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="flex h-[76px] items-center gap-3 border-t border-border/70 px-2 first:border-t-0"
            >
              <Skeleton className="h-[52px] w-[42px] rounded-[11px]" />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Skeleton className="h-3 w-24 max-w-full" />
                <Skeleton className="h-2.5 w-32 max-w-full" />
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-6 w-10" />
                <Skeleton className="h-6 w-10" />
                <Skeleton className="size-3.5" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
