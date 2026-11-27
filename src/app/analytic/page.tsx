import BestPlayer from "@/components/best-player/best-player";
import BestPlayerLoading from "@/components/best-player/best-player-loading";
import Header from "@/components/header/header";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "FPL Analytics",
  description: "Live Fantasy Premier League player picks and analysis.",
};

export default function AnalyticPage() {
  return (
    <div className="w-full max-w-full md:max-w-3xl lg:max-w-6xl xl:max-w-384 flex flex-col gap-4">
      <Header />
      <Suspense fallback={<BestPlayerLoading />}>
        <BestPlayer />
      </Suspense>
    </div>
  );
}
