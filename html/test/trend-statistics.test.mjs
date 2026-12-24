import assert from "node:assert/strict";
import test from "node:test";
import { summarizeTrendSamples } from "../dist/trend-statistics.js";

test("statistics clip irregular segments to the rulers and integrate the selected line type", () => {
  const points = [{ time: 4000, value: 10 }, { time: 0, value: -2 }, { time: 1000, value: 6 }];
  const linear = summarizeTrendSamples(points, 500, 2500);
  assert.equal(linear.count, 1);
  assert.equal(linear.mean, 6);
  assert.equal(linear.weightedMean, 4);
  assert.equal(linear.integral, 12.5);
  const step = summarizeTrendSamples(points, 500, 2500, 2);
  assert.equal(step.weightedMean, 4);
  assert.equal(step.integral, 8);
  assert.equal(summarizeTrendSamples(points, 500, 2500, 0).integral, undefined);
});

test("bad and missing records break the line and repeated timestamps use the last record for duration", () => {
  const points = [
    { time: 0, value: 2 },
    { time: 1000, value: 3 },
    { time: 1000, value: 6 },
    { time: 2000, value: 100, quality: "bad" },
    { time: 3000, value: 8, quality: "uncertain" },
    { time: 4000, value: null },
    { time: 5000, value: 1 },
  ];
  const result = summarizeTrendSamples(points, 0, 6000);
  assert.equal(result.count, 5);
  assert.ok(Math.abs(result.weightedMean - 16 / 3) < 1e-12);
  assert.equal(result.integral, 4);
  assert.equal(result.minimumTime, 5000);
  assert.equal(result.maximumTime, 3000);
  assert.deepEqual(summarizeTrendSamples(points, 5100, 6000), { count: 0 });
});

test('archive gaps exclude duration but preserve both boundary measurements', () => {
  const points = [{time:0,value:1},{time:1000,value:3},
    {time:994000,value:5,quality:'uncertain',breakBefore:true},{time:995000,value:7}];
  const result = summarizeTrendSamples(points,0,995000);
  assert.equal(result.count,4);
  assert.equal(result.mean,4);
  assert.equal(result.weightedMean,3);
  assert.equal(result.integral,8);
  assert.equal(summarizeTrendSamples(points,0,995000,2).integral,6);
  assert.deepEqual(summarizeTrendSamples(points,2000,993000),{count:0});
});
