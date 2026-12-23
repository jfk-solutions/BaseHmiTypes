import assert from "node:assert/strict";
import test from "node:test";
import { HmiLayer, HmiOcxControl, HmiScreen, HmiScreenToHtmlConverter, staticProperty } from "../dist/index.js";
import { withoutRuntimeScripts } from "./html-test-markup.js";

async function render(entries, index, enabled = true, preview = false) {
  const size = {width: staticProperty(160), height: staticProperty(24)};
  const screen = Object.assign(new HmiScreen(), size, {name:"Example", id:"Example"});
  const layer = new HmiLayer();
  const control = Object.assign(new HmiOcxControl(), size, {
    name: "List", comboBox: staticProperty({entries, index}), enabled: staticProperty(enabled),
  });
  layer.items.push(control);
  screen.layers.push(layer);
  const converter = new HmiScreenToHtmlConverter();
  const html = preview ? await converter.convertAsync(screen) : (await converter.convertRuntimeAsync(screen)).html;
  return withoutRuntimeScripts(html).match(/<select data-hmi-forms-combo="true"[^>]*>.*?<\/select>/s)?.[0];
}

test("Forms combo uses zero-based indices for duplicate captions and escapes entries", async () => {
  const select = await render(["Same", "Same", "</option><b>&"], 1);
  assert.match(select, /<option value="0">Same<\/option><option value="1" selected="selected">Same<\/option>/);
  assert.match(select, /&lt;\/option&gt;&lt;b&gt;&amp;/);
  assert.doesNotMatch(select, /disabled|<b>/);
});

test("Forms combo distinguishes no selection from the first row and disables preview", async () => {
  assert.match(await render(["First"], -1), /<option value="-1" disabled="disabled" hidden="hidden" selected="selected"><\/option>/);
  assert.doesNotMatch(await render([], -1), /<option/);
  assert.match(await render(["First"], 0), /<option value="0" selected="selected">/);
  assert.match(await render([], -1, false), /<select [^>]+disabled="disabled"/);
  assert.match(await render([], -1, true, true), /<select [^>]+disabled="disabled"/);
});
