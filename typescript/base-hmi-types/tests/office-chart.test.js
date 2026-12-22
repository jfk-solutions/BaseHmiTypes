import assert from "node:assert/strict";
import test from "node:test";
import { HmiLayer, HmiOcxControl, HmiScreen, HmiScreenToHtmlConverter, staticProperty } from "../dist/index.js";
import { withoutRuntimeScripts } from "./html-test-markup.js";

async function render(data) {
  const size = {width: staticProperty(320), height: staticProperty(240)};
  const screen = Object.assign(new HmiScreen(), size, {name:"Example",id:"Example"});
  const layer = new HmiLayer();
  layer.items.push(Object.assign(new HmiOcxControl(), size, data, {name:"Display"}));
  screen.layers.push(layer);
  return withoutRuntimeScripts(await new HmiScreenToHtmlConverter().convertAsync(screen));
}

test("Pie sectors support percentages, a full circle and all zero values", async () => {
  const officeChart = {type:"pie", legend:"left", categories:["First","Second"], percent:true, series:[{values:[.3,.7]}]};
  const html = await render({officeChart});
  assert.match(html,/First · 30%/);
  assert.match(html,/Second · 70%/);
  assert.match(html,/ A[\d.]+,[\d.]+ 0 1 1 /);
  officeChart.series[0].values = [1,0];
  assert.match(await render({officeChart}),/<circle [^>]+><title>First · 100%/);
  officeChart.series[0].values = [0,0];
  assert.doesNotMatch(await render({officeChart}),/NaN|Infinity|<circle/);
});

test("Clustered bars handle negatives and escape all chart text and colors", async () => {
  const html = await render({officeChart:{type:"bar",legend:"bottom",title:"A < B",categories:["<s>"],
    series:[{values:[-2],caption:"<i>",color:"#127348"},{values:[3],color:"url(https://invalid.invalid)"}]}});
  assert.match(html,/A &lt; B/);
  assert.match(html,/fill="#127348"><title>&lt;s&gt; · &lt;i&gt; -2/);
  assert.doesNotMatch(html,/invalid.invalid|NaN|Infinity|width="-/);
});

test("Radar charts draw two closed curves with one tooltip per point", async () => {
  const html = await render({officeChart:{type:"radar",categories:["A","B","C","D"],
    series:[{values:[0,1,2,3]},{values:[4,3,2,1]}]}});
  assert.equal(html.match(/<path d="M[^"]+ C[^"]+ Z"/g)?.length,2);
  assert.equal(html.match(/<circle [^>]+><title>/g)?.length,8);
});

test("Office sheets retain column names beyond Z and escape literal cell data", async () => {
  const html = await render({officeSheet:[["<script>","50%"],Array(27).fill("")]});
  assert.match(html,/>AA<\/th>/);
  assert.match(html,/&lt;script&gt;/);
  assert.match(html,/text-align:right">50%/);
});
