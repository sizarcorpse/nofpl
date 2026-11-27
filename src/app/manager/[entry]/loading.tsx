import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Header from "@/components/header/header";
import { Skeleton } from "@/components/ui/skeleton";

export default function ManagerLoading() {
  return (
    <div aria-busy="true" className="w-full max-w-7xl space-y-4">
      <Header />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card className="gap-4">
          <CardHeader>
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-7 w-48" />
          </CardHeader>
          <CardContent className="grid grid-cols-4 gap-2">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </CardContent>
        </Card>
        <Card className="gap-4">
          <CardHeader>
            <CardTitle>Manager History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-7 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,0.68fr)_minmax(0,1.32fr)]">
        <Card className="gap-4">
          <CardHeader>
            <CardTitle>Current Squad</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </CardContent>
        </Card>
        <div className="space-y-4">
          {["My Differentials", "Best Differentials I Do Not Have"].map(
            (title) => (
              <Card key={title} className="gap-4">
                <CardHeader>
                  <CardTitle>{title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {Array.from({ length: 3 }, (_, index) => (
                    <Skeleton key={index} className="h-12 w-full" />
                  ))}
                </CardContent>
              </Card>
            )
          )}
        </div>
      </div>
    </div>
  );
}
