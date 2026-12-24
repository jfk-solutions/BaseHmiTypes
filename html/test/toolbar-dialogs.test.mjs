import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
let chromium;
try { chromium = require("playwright").chromium; } catch {}

test("runtime toolbar activations open only the requested editor and do not replay on data refresh", {
  skip: chromium ? false : "Playwright with Chromium required",
}, async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(3500);
    await page.route("**/*", route => route.abort());
    await page.setContent('<iframe width="740" height="500" sandbox="allow-scripts" srcdoc="<body></body>"></iframe>');
    const frame = page.frames()[1];
    await frame.waitForLoadState();
    await frame.addScriptTag({ path: fileURLToPath(new URL("../dist/base-hmi-runtime.js", import.meta.url)) });
    await frame.evaluate(() => {
      document.body.innerHTML = '<hmi-alarm-control><table class="hmi-alarm-table"><tbody></tbody></table><template data-hmi-alarm-row></template></hmi-alarm-control><hmi-trend-control style="display:block;width:600px;height:340px"></hmi-trend-control>';
      const alarm = document.querySelector("hmi-alarm-control");
      window.configure = activation => alarm.setAlarmData({ rows: [], toolbarRequest: { command: "ConfigureColumns", language: 1033, activation }, columnOptions: {
        headings: ["Message"], defaults: [0], source: 0, language: 1033,
      }});
      const trend = document.querySelector("hmi-trend-control");
      trend.setAttribute("pens", JSON.stringify([{number: 1, name: "Pressure"}]));
      trend.setAttribute("runtime-data", JSON.stringify({from: 1000, to: 2000, series: []}));
      window.activate = (activation, enabled = true) => trend.setAttribute("toolbar-buttons",
        JSON.stringify([{opensProperties: true, visible: false, activation, enabled}]));
      window.configure(1);
    });
    const columns = frame.getByRole("dialog", { name: "Configure columns" });
    await columns.getByRole("button", { name: "Cancel" }).click();
    await frame.evaluate(() => { window.configure(1); window.activate(1, false); });
    assert.equal(await frame.getByRole("dialog").count(), 0);
    await frame.evaluate(() => window.activate(2));
    const properties = frame.getByRole("dialog", { name: "Trend properties" });
    await properties.getByRole("button", { name: "Select trends" }).click();
    await frame.getByRole("dialog", { name: "Select trends" }).getByRole("button", { name: "Cancel" }).click();
    await frame.evaluate(() => window.activate(3));
    await properties.getByRole("button", { name: "Select time range" }).click();
    await frame.getByRole("dialog", { name: "Select time range" }).getByRole("button", { name: "Cancel" }).click();
    await frame.evaluate(() => document.querySelector("hmi-trend-control").setAttribute("toolbar-buttons", JSON.stringify([
      {customActionId: 1234, sourceType: "Change", tooltip: "Color <1>"},
      {customActionId: 1235, sourceType: "Lock", enabled: false},
      {customActionId: 1236, visible: false},
    ])));
    assert.equal(await frame.locator("[data-trend-custom-id]").count(), 2);
    assert.equal(await frame.locator('[data-trend-custom-id="1234"]').innerText(), "Color <1>");
    assert.equal(await frame.locator('[data-trend-custom-id="1235"]').isDisabled(), true);
    await frame.evaluate(() => window.configure(2));
    await columns.waitFor();
  } finally { await browser.close(); }
});

test("trend statistics close and reopen in the viewer's script-only sandbox", {
  skip: chromium ? false : "Playwright with Chromium required",
}, async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(3000);
    await page.setContent('<iframe width="1080" height="500" sandbox="allow-scripts" srcdoc="<body></body>"></iframe>');
    const frame = page.frames()[1];
    await frame.waitForLoadState();
    await frame.addScriptTag({ path: fileURLToPath(new URL("../dist/base-hmi-runtime.js", import.meta.url)) });
    await frame.evaluate(() => {
      const trend = document.createElement("hmi-trend-control");
      trend.style.cssText = "display:block;width:960px;height:340px";
      trend.setAttribute("pens", JSON.stringify([{number: 1, name: "Pressure"}]));
      trend.setAttribute("runtime-data", JSON.stringify({from: 1000, to: 2000, statisticsEnabled: true,
        statisticsArea: [1000, 2000], series: [{number: 1, points: [{time: 1500, value: 2}]}]}));
      trend.setAttribute("toolbar-buttons", JSON.stringify([{calculatesStatistics: true, enabled: true, visible: true}]));
      document.body.append(trend);
    });
    const calculate = frame.locator("[data-trend-calculate-statistics]");
    const dialog = frame.locator(".trend-statistics-dialog");
    await calculate.click();
    await dialog.getByRole("button", {name: "Close"}).click();
    await dialog.waitFor({state: "detached"});
    await calculate.click();
    await dialog.waitFor();
    await page.keyboard.press("Escape");
    await dialog.waitFor({state: "detached"});
  } finally { await browser.close(); }
});

test("Loop in Alarm follows selection and loses its target after a refresh", {
  skip: chromium ? false : "Playwright with Chromium required",
}, async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(3500);
    await page.setContent('<iframe sandbox="allow-scripts" srcdoc="<body></body>"></iframe>');
    const frame = page.frames()[1];
    await frame.waitForLoadState();
    await frame.addScriptTag({ path: fileURLToPath(new URL("../dist/base-hmi-runtime.js", import.meta.url)) });
    await frame.evaluate(() => {
      document.body.innerHTML = '<hmi-alarm-control><div class="hmi-alarm-toolbar"><button disabled data-button-type="LoopInAlarm" data-alarm-action="loop-in">Jump</button></div><table class="hmi-alarm-table"><tbody></tbody></table><template data-hmi-alarm-row><tr><td></td></tr></template></hmi-alarm-control>';
      const view = document.querySelector("hmi-alarm-control");
      window.selectAlarm = key => view.setAlarmData({rows: [{key:"a",cells:{}}, {key:"b",cells:{},canLoopIn:true}], selectedKeys:[key]});
      view.addEventListener("hmi-alarm-action", e => window.lastAction = e.detail);
      selectAlarm("a");
    });
    const button = frame.locator("button");
    assert.ok(await button.isDisabled());
    await frame.evaluate(() => selectAlarm("b"));
    await button.click();
    assert.deepEqual(await frame.evaluate(() => window.lastAction), {action:"loop-in",keys:["b"]});
    await frame.evaluate(() => document.querySelector("hmi-alarm-control").setAlarmData({rows:[],selectedKeys:["b"]}));
    assert.ok(await button.isDisabled());
  } finally { await browser.close(); }
});
