import { getBootstrap } from "@/features/fpl/api/client";
import type { PriceChangePlayer } from "@/utils/type";

export async function getPriceChangePlayersUseCase(): Promise<
  PriceChangePlayer[]
> {
  const bootstrap = await getBootstrap();

  if (!bootstrap || !Array.isArray(bootstrap.elements)) {
    throw new Error("Bootstrap data does not contain player elements");
  }

  return bootstrap.elements.map(
    ({
      id,
      code,
      web_name,
      team,
      element_type,
      now_cost,
      cost_change_event,
      price_change_percent,
      price_change_projections,
    }) => ({
      id,
      code,
      web_name,
      team,
      element_type,
      now_cost,
      cost_change_event,
      price_change_percent,
      price_change_projections,
    }),
  );
}
