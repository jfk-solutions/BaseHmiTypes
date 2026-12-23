import assert from "node:assert/strict";
import { withoutRuntimeScripts } from "./html-test-markup.js";
import test from "node:test";
import { HmiScreen, HmiLayer, HmiIOField, HmiScreenToHtmlConverter, staticProperty } from "../dist/index.js";

test("date input respects writing permissions and hidden input",async()=>{
  const screen=new HmiScreen(), layer=new HmiLayer(), field=new HmiIOField();
  screen.layers.push(layer);
  layer.items.push(field);
  const input=async()=> withoutRuntimeScripts(await new HmiScreenToHtmlConverter().convertAsync(screen,undefined,{
    cultureLcid:1031,
    dateTimeInput: (_,locale)=>({part:"hm",initial:"14:17",text:locale+" 14:17"})
  })).match(/<input\b[^>]*>/)[0];
  field.maskInput=staticProperty(false);
  assert.match(await input(),/data-date-part="hm"/);
  field.readOnly=staticProperty(true);
  assert.match(await input(),/de-DE 14:17/);
  assert.doesNotMatch(await input(),/data-date-part/);
  field.maskInput=staticProperty(true);
  assert.doesNotMatch(await input(),/14:17|data-date-part/);
});
