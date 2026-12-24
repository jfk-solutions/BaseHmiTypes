interface TrendSample {
  time: number;
  value: number | null;
  quality?: string;
  breakBefore?: boolean;
}

interface TrendStatistics {
  count: number;
  minimum?: number;
  maximum?: number;
  minimumTime?: number;
  maximumTime?: number;
  mean?: number;
  standardDeviation?: number;
  weightedMean?: number;
  integral?: number;
}

export function summarizeTrendSamples(
  points: readonly TrendSample[], from: number, to: number, lineType = 1,
): TrendStatistics {
  const values: number[] = [];
  let minimum = Infinity;
  let maximum = -Infinity;
  let minimumTime = Infinity;
  let maximumTime = Infinity;
  for (const point of points) {
    if (point.time < from || point.time > to || point.value === null || point.quality === "bad") continue;
    values.push(point.value);
    if (point.value < minimum || (point.value === minimum && point.time < minimumTime)) {
      minimum = point.value;
      minimumTime = point.time;
    }
    if (point.value > maximum || (point.value === maximum && point.time < maximumTime)) {
      maximum = point.value;
      maximumTime = point.time;
    }
  }
  const result: TrendStatistics = { count: values.length };
  if (values.length) {
    // Normalize before accumulating variance to keep large finite samples representable.
    const scale = Math.max(Math.abs(minimum), Math.abs(maximum)) || 1;
    let mean = 0;
    let squaredDeviations = 0;
    for (const [index, value] of values.entries()) {
      const normalized = value / scale;
      const difference = normalized - mean;
      mean += difference / (index + 1);
      squaredDeviations += difference * (normalized - mean);
    }
    result.minimum = minimum;
    result.maximum = maximum;
    result.minimumTime = minimumTime;
    result.maximumTime = maximumTime;
    result.mean = mean * scale;
    result.standardDeviation = Math.sqrt(Math.min(1, Math.max(0, squaredDeviations / values.length))) * scale;
  }

  // The last record at a repeated timestamp determines the state after that time.
  const ordered = [...new Map(points.map(point => [point.time, point])).values()].sort((a, b) => a.time - b.time);
  let coveredDuration = 0;
  let weightedMean = 0;
  let integral = 0;
  let hasIntegral = false;
  for (let index = 1; index < ordered.length; index++) {
    const left = ordered[index - 1]!;
    const right = ordered[index]!;
    if (right.breakBefore === true) continue;
    const start = Math.max(from, left.time);
    const end = Math.min(to, right.time);
    if (end <= start || left.value === null || left.quality === "bad") continue;
    const duration = end - start;
    coveredDuration += duration;
    const proportion = duration / coveredDuration;
    weightedMean = weightedMean * (1 - proportion) + left.value * proportion;

    if (right.value === null || right.quality === "bad") continue;
    if (lineType === 1) {
      const fraction = ((start - left.time) / 2 + (end - left.time) / 2) / (right.time - left.time);
      const midpoint = left.value * (1 - fraction) + right.value * fraction;
      integral += midpoint * (duration / 1000);
      hasIntegral = true;
    } else if (lineType === 2) {
      integral += left.value * (duration / 1000);
      hasIntegral = true;
    }
  }
  if (coveredDuration > 0) result.weightedMean = weightedMean;
  if (hasIntegral && Number.isFinite(integral)) result.integral = integral;
  return result;
}
