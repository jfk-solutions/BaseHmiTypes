import assert from "node:assert/strict";
import test from "node:test";
import { HmiLayer, HmiOnlineTableControl, HmiScreen, HmiScreenToHtmlConverter } from "../dist/index.js";
import { withoutRuntimeScripts } from "./html-test-markup.js";

test("Performance tables display only visible time ranges without inventing archive rows", async () => {
  const screen = new HmiScreen(), layer = new HmiLayer(), control = new HmiOnlineTableControl();
  layer.items.push(control);
  screen.layers.push(layer);
  const converter = new HmiScreenToHtmlConverter();
  const render = async () => withoutRuntimeScripts((await converter.convertRuntimeAsync(screen)).html);
  assert.doesNotMatch(await render(), /data-performance-selection/);
  control.timeframes = [
    {name:"<Current>",mode:0,begin:"2025-01-02 10:00:00",end:"2025-01-02 10:30:00"},
    {name:"Hidden interval",visible:false,mode:2,length:12,lengthUnit:1},
    {name:"Reference",mode:2,length:30,lengthUnit:1}
  ];
  const html = await render();
  assert.match(html,/&lt;Current&gt; &#183; 2025-01-02 10:00:00 – 2025-01-02 10:30:00/);
  assert.match(html,/Reference &#183; 30 min/);
  assert.doesNotMatch(html,/Hidden interval/);
});
