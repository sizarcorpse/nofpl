import Header from "@/components/header/header";
import PriceChange from "@/components/price-change/price-change";
import PriceFall from "@/components/price-fall/price-fall";
import Standing from "@/components/standing/standing";
import { getPriceChangePlayersUseCase } from "@/features/fpl/use-cases/price-change";
import { getLeagueStandingsUseCase } from "@/features/fpl/use-cases/standing";

export default async function HomePage(props: PageProps<"/">) {
  const searchParams = await props.searchParams;
  const pageParam = searchParams.page_standings;
  const pageValue = Array.isArray(pageParam) ? pageParam[0] : pageParam;
  const requestedPage = Number(pageValue);
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const [players, standings] = await Promise.all([
    getPriceChangePlayersUseCase(),
    getLeagueStandingsUseCase({
      leagueId: 133651,
      page,
      phase: 1,
    }),
  ]);

  return (
    <div className="w-full max-w-full md:max-w-3xl lg:max-w-6xl xl:max-w-384 flex flex-col gap-4">
      <Header />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Standing standings={standings} />
        <div className="flex flex-col gap-4">
          <PriceChange players={players} />
          <PriceFall players={players} />
        </div>
      </div>
    </div>
  );
}
