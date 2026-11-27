import { Card, CardContent } from "@/components/ui/card";

export default function BestPlayerLoading() {
  return (
    <Card
      aria-busy="true"
      className="w-full gap-0 rounded-[1.15rem] border border-border bg-card px-4 py-4 shadow-sm"
    >
      <CardContent className="flex flex-col gap-2 p-0">
        <p className="text-sm font-bold">Building next-gameweek picks…</p>
        <p className="text-xs text-muted-foreground">
          Loading the cached FPL bootstrap and sequentially checking at most 40
          player summaries.
        </p>
      </CardContent>
    </Card>
  );
}
