export function getProjectedPriceChange(projectedProgress: number): number {
  if (projectedProgress > 100) {
    return 0.1;
  }

  if (projectedProgress < -100) {
    return -0.1;
  }

  return 0;
}
