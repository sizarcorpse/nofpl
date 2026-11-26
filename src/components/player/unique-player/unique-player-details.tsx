import {
  Accordion,
} from "@/components/ui/accordion";
import { UniquePlayerFixture } from "@/components/player/unique-player/unique-player-fixture";
import { UniquePlayerHistory } from "@/components/player/unique-player/unique-player-history";
import { UniquePlayerOwnership } from "@/components/player/unique-player/unique-player-ownership";
import type {
  ElementSummaryFixture,
  ElementSummaryUpcomingFixture,
  LeagueEntryEventHistory,
} from "@/utils/type";

export function UniquePlayerDetails({
  associated,
  dropped,
  history,
  fixtures,
}: {
  associated: LeagueEntryEventHistory[];
  dropped: LeagueEntryEventHistory[];
  history: ElementSummaryFixture[];
  fixtures: ElementSummaryUpcomingFixture[];
}) {
  return (
    <Accordion type="multiple" className="w-full">
      <UniquePlayerOwnership associated={associated} dropped={dropped} />
      <UniquePlayerHistory history={history} />
      <UniquePlayerFixture fixtures={fixtures} />
    </Accordion>
  );
}
