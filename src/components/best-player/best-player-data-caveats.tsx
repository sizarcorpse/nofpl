import {
  formatUtc,
  playerName,
  SectionCard,
} from "@/components/best-player/best-player-shared";
import type { BestPlayerDashboardData } from "@/features/fpl/use-cases/best-player";

export default function BestPlayerDataCaveats({
  data,
}: {
  data: BestPlayerDashboardData;
}) {
  const coverageGaps = (
    ["GKP", "DEF", "MID", "FWD"] as const
  ).filter(
    (position) =>
      data.positionCoverage[position].selected <
      data.positionCoverage[position].required
  );

  return (
    <SectionCard title="Data timestamp and caveats">
      <div className="space-y-2 text-[11px] text-muted-foreground">
        <p>
          Analysis generated: {formatUtc(data.generatedAt)}. The official API
          payload does not provide an authoritative source-updated timestamp.
          The shared app cache can serve bootstrap data for up to 15 minutes and
          player summaries for up to 2 hours, so “generated” is not a guarantee
          that every source record was refreshed at that instant.
        </p>
        <p>
          Player summaries are requested sequentially, with at least one second
          between upstream element-summary requests. HTTP 429 responses use
          exponential backoff (1s, 2s, 4s; three retries maximum). Bootstrap is
          cached and fetched once by this analysis.
        </p>
        <p>
          “—” means the API field or usable sample is missing. Shots and shots
          in the box are displayed only if returned in history; they are not
          inferred. The API&apos;s history_past contains season aggregates, not
          opponent-level match records, so same-opponent analysis uses current
          season history only.
        </p>
        <p>
          For shortlist scoring, missing numeric inputs receive normalized zero;
          a metric with the same value for every eligible player is neutralized
          at 0.5. If chance-of-playing or recent-start data is absent, that
          factor is left neutral and the missing sample is shown.
        </p>
        <p>
          Expected points use 0.5 × last-three average + 0.3 × last-five
          average + 0.2 × season average, then fixture difficulty, venue,
          qualifying 2+ match same-opponent history, chance of playing, and
          recent start-rate adjustments. Double-gameweek fixture adjustments
          are summed; a confirmed no-fixture week projects zero. Floor/ceiling
          are likely ± recent-five points standard deviation (when at least two
          matches exist). These are estimates, not official FPL predictions.
        </p>
        {coverageGaps.length > 0 && (
          <p>
            Position balance could not be met from eligible API players:{" "}
            {coverageGaps
              .map(
                (position) =>
                  `${position} ${data.positionCoverage[position].selected}/${data.positionCoverage[position].required}`
              )
              .join(", ")}.
          </p>
        )}
        {data.failures.length > 0 && (
          <div>
            <p className="font-semibold text-foreground">
              Skipped player-detail requests:
            </p>
            <ul className="mt-1 list-inside list-disc space-y-1">
              {data.failures.map((failure) => (
                <li key={failure.player.id}>
                  {playerName(failure.player)}: {failure.message} (HTTP{" "}
                  {failure.statusCode ?? "unknown"}, {failure.attempts} attempt
                  {failure.attempts === 1 ? "" : "s"}).
                  {failure.statusCode === 429
                    ? " Skipped after three retries."
                    : ""}
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="font-semibold text-foreground">
          Check the latest injury news and press conferences before the
          deadline.
        </p>
      </div>
    </SectionCard>
  );
}
