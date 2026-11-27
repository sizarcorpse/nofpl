import Header from "@/components/header/header";
import { ManagerOverview } from "@/components/manager/manager-card/manager-overview";
import { ManagerSquad } from "@/components/manager/manager-card/manager-squad";
import { ManagerDifferentials } from "@/components/manager/manager-differentials";
import { ManagerHistory } from "@/components/manager/manager-history";
import { Card, CardContent } from "@/components/ui/card";
import { getLeagueDifferentialsUseCase } from "@/features/fpl/use-cases/differentials";
import { notFound } from "next/navigation";

const DEFAULT_DIFF_MAX_OWNERS = 2;

type ManagerPageProps = {
  params: Promise<{ entry: string }>;
  searchParams: Promise<{
    diff_max_owners?: string | string[];
  }>;
};

function parseDiffMaxOwners(value: string | string[] | undefined): number {
  if (value === undefined) {
    return DEFAULT_DIFF_MAX_OWNERS;
  }

  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new Error("diff_max_owners must be an integer from 0 to 19.");
  }

  const maxOwners = Number(value);

  if (!Number.isSafeInteger(maxOwners) || maxOwners > 19) {
    throw new Error("diff_max_owners must be an integer from 0 to 19.");
  }

  return maxOwners;
}

export default async function ManagerPage({
  params,
  searchParams,
}: ManagerPageProps) {
  const [{ entry }, query] = await Promise.all([params, searchParams]);
  const entryId = Number(entry);

  if (!Number.isSafeInteger(entryId) || entryId <= 0) {
    notFound();
  }

  const data = await getLeagueDifferentialsUseCase({
    entryId,
    maxOtherManagers: parseDiffMaxOwners(query.diff_max_owners),
  });

  return (
    <div className="w-full max-w-384 space-y-4">
      <Header />
      <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <ManagerOverview manager={data.manager} players={data.currentSquad} />
        <ManagerHistory history={data.managerHistory} />
      </div>

      <div className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.32fr)]">
        <section className="min-w-0 space-y-2">
          <h2 className="px-1 text-xs font-extrabold uppercase tracking-[0.12em] text-muted-foreground">
            Current Squad
          </h2>
          {data.currentSquad ? (
            <ManagerSquad players={data.currentSquad} />
          ) : (
            <Card className="rounded-[18px] border-border bg-card">
              <CardContent className="p-4 text-sm text-muted-foreground">
                Current squad: N/A
              </CardContent>
            </Card>
          )}
        </section>
        <ManagerDifferentials data={data} />
      </div>
    </div>
  );
}
