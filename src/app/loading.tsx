import Header from "@/components/header/header";
import PriceChangeSkeleton from "@/components/price-change/price-change-skeleton";
import StandingSkeleton from "@/components/standing/standing-skeleton";

export default function HomeLoading() {
  return (
    <>
      <Header />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <StandingSkeleton />
        <div className="flex flex-col gap-4">
          <PriceChangeSkeleton />
          <PriceChangeSkeleton />
        </div>
      </div>
    </>
  );
}
