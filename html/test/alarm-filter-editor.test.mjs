import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
let chromium;
try { chromium = require("playwright").chromium; } catch {}

test("alarm filter editor preserves drafts across updates and handles cancel, reset and apply", {
  skip: chromium ? false : "Playwright with Chromium required",
}, async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(2500);
    await page.route("**/*", route => route.abort());
    await page.setContent('<iframe sandbox="allow-scripts" srcdoc="<body></body>"></iframe>');
    const frame = page.frames()[1];
    await frame.waitForLoadState();
    await frame.addScriptTag({ path: fileURLToPath(new URL("../dist/base-hmi-runtime.js", import.meta.url)) });
    await frame.evaluate(() => {
      document.body.innerHTML = '<hmi-alarm-control><div class="hmi-alarm-toolbar"><button data-language="1031" data-button-type="EditFilter" data-alarm-action="edit-filter">Filter</button></div><table class="hmi-alarm-table"><tbody></tbody></table><template data-hmi-alarm-row></template></hmi-alarm-control>';
      window.view = document.querySelector("hmi-alarm-control");
      window.changes = [];
      view.alarmData = { rows: [] };
      view.addEventListener("hmi-alarm-action", e => {
        changes.push(e.detail);
        view.alarmData = { rows: [], operatorFilter: e.detail.filter };
      });
    });
    const opener = frame.getByRole("button", { name: "Filter", exact: true });
    await opener.click();
    const text = frame.getByLabel("Meldetext enthält");
    await text.fill("Pump");
    await frame.evaluate(() => { view.alarmData = { rows: [] }; });
    assert.equal(await text.inputValue(), "Pump");
    await frame.getByLabel("Nur aktive").check();
    await frame.getByText("Anwenden").click();
    assert.deepEqual(await frame.evaluate(() => changes), [{
      action: "edit-filter", filter: { text: "Pump", alarmClass: "", activeOnly: true, unacknowledgedOnly: false }
    }]);
    await opener.click();
    assert.equal(await text.inputValue(), "Pump");
    await frame.getByText("Zurücksetzen").click();
    assert.equal(await text.inputValue(), "");
    await frame.getByText("Abbrechen").click();
    assert.equal(await frame.evaluate(() => changes.length), 1);
    await frame.evaluate(() => {
      view.querySelector("template").innerHTML = '<tr><td data-column-type="Message"></td></tr>';
      view.querySelector(".hmi-alarm-toolbar").insertAdjacentHTML("beforeend", '<button data-button-type="NextPage">Next</button>');
      window.csv = [];
      view.addEventListener("hmi-alarm-export", e => { e.preventDefault(); csv.push(e.detail.csv); });
      window.snapshot = { rows:[{key:"a",cells:{Message:"Motor"}}], page:{index:0,count:2},
        toolbarRequest:{activation:1,command:"EditFilter",language:1031} };
      view.alarmData = snapshot;
    });
    await text.fill("Draft");
    await frame.evaluate(() => { view.alarmData = snapshot; });
    assert.equal(await text.inputValue(), "Draft");
    await frame.getByText("Abbrechen").click();
    await frame.evaluate(() => { view.alarmData = snapshot; });
    assert.equal(await frame.locator("dialog[open]").count(), 0);
    await frame.evaluate(() => {
      snapshot.toolbarRequest = {activation:2,command:"ExportCsv",language:1031};
      view.alarmData = snapshot;
    });
    assert.deepEqual(await frame.evaluate(() => csv), []);
    await frame.getByRole("button", {name:"CSV exportieren"}).click();
    assert.match(await frame.evaluate(() => csv[0]), /Motor/);
    await frame.evaluate(() => { view.alarmData = snapshot; });
    assert.equal(await frame.locator("dialog[open]").count(), 0);
    await frame.getByText("Next").click();
    assert.deepEqual(await frame.evaluate(() => changes.at(-1)), {action:"change-page", command:"NextPage"});
    await frame.evaluate(() => { snapshot.page.index = 1; view.alarmData = snapshot; });
    assert.equal(await frame.getByText("Next").isDisabled(), true);
  } finally { await browser.close(); }
});
