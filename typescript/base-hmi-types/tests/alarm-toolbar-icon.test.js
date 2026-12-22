import assert from "node:assert/strict";
import test from "node:test";
import {
  HmiAlarmControl, HmiAlarmToolbarButton, HmiAlarmToolbarButtonType as Command, HmiHtmlConvertOptions,
  HmiLayer, HmiMultilingualText, HmiScreen, HmiScreenToHtmlConverter, staticProperty
} from "../dist/index.js";

test("native alarm toolbar commands display localized icons, respecting project text and tooltip visibility", async () => {
  const screen = new HmiScreen(), layer = new HmiLayer(), alarm = new HmiAlarmControl();
  screen.layers.push(layer);
  layer.items.push(alarm);
  alarm.showToolbar = staticProperty(true);
  const button = Object.assign(new HmiAlarmToolbarButton(), {
    controlId: 3, type: Command.ShowActiveAlarms, sourceType: "MessageList", tooltip: HmiMultilingualText.fromText("")
  });
  alarm.toolbarButtons.push(button);
  const converter = new HmiScreenToHtmlConverter(), options = new HmiHtmlConvertOptions();
  const render = () => converter.convertAsync(screen, undefined, options);
  options.cultureLcid = 1031;
  const html = await render();
  assert.match(html, /aria-label="Aktive Meldungen"[^>]+title="Aktive Meldungen"><svg/);
  assert.doesNotMatch(html, />MessageList</);
  options.cultureLcid = 1033;
  alarm.showToolbarTooltips = staticProperty(false);
  assert.match(await render(), /aria-label="Active alarms"[^>]*><svg/);
  assert.doesNotMatch(await render(), /title="Active alarms"/);
  button.tooltip.texts.set(1033, "Alarm <list>");
  assert.match(await render(), /aria-label="Alarm &lt;list&gt;"/);
  button.caption = HmiMultilingualText.fromText("User-defined caption");
  assert.match(await render(), />User-defined caption<\/button>/);
  button.caption = undefined;
  button.customActionId = 12;
  assert.match(await render(), />MessageList<\/button>/);
});
