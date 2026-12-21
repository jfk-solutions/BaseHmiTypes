import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
let chromium;
try { chromium = require("playwright").chromium; } catch {}

test("only active, enabled custom alarm actions are released with a snapshot", {
  skip: chromium ? false : "Playwright with Chromium required",
}, async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ path: fileURLToPath(new URL("../dist/base-hmi-runtime.js", import.meta.url)) });
    const disabled = await page.evaluate(() => {
      document.body.innerHTML = `<hmi-alarm-control>
        <div class="hmi-alarm-toolbar">
          <button disabled data-button-type="Unknown" data-alarm-custom-id="17"></button>
          <button disabled data-button-type="Unknown" data-alarm-custom-id="18" data-active="false"></button>
          <button disabled data-button-type="Unknown" data-alarm-custom-id="19" data-enabled="false"></button>
          <button disabled data-button-type="Unknown"></button>
        </div>
        <table class="hmi-alarm-table"><tbody></tbody></table>
        <template data-hmi-alarm-row></template></hmi-alarm-control>`;
      const view = document.querySelector("hmi-alarm-control");
      view.alarmData = { rows: [] };
      return Array.from(view.querySelectorAll("button"), button => button.disabled);
    });
    assert.deepEqual(disabled, [false, true, true, true]);
  } finally { await browser.close(); }
});
