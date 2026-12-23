import assert from "node:assert/strict";
import test from "node:test";
import { HmiSystemDiagnosisControl, HmiSystemDiagnosisColumn, HmiScreen, HmiLayer, HmiScreenToHtmlConverter } from "../dist/index.js";

test("An empty diagnostics snapshot is distinct from an unavailable provider", async () => {
  const view = new HmiSystemDiagnosisControl();
  view.columnDefinitions.push(Object.assign(new HmiSystemDiagnosisColumn(), { sourceType: "Alarm" }));
  const screen = new HmiScreen();
  const layer = new HmiLayer();
  layer.items.push(view);
  screen.layers.push(layer);
  const renderer = new HmiScreenToHtmlConverter();
  assert.match(await renderer.convertAsync(screen), /Diagnostic data not loaded/);
  view.configuredRows = [];
  assert.doesNotMatch(await renderer.convertAsync(screen), /Diagnostic data not loaded/);
  view.configuredRows.push({ Alarm: "<script>" });
  assert.match(await renderer.convertAsync(screen), /&lt;script&gt;/);
});
