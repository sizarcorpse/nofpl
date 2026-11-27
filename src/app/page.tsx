import Header from "@/components/header/header";
import Standing from "@/components/standing/standing";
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

  const standings = await getLeagueStandingsUseCase({
    leagueId: 133651,
    page,
    phase: 1,
  });

  return (
    <>
      <Header />
      <Standing standings={standings} />
    </>
  );
}
