import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
let chromium;
try { chromium = require("playwright").chromium; } catch {}

test("a scripted statistics command opens one dialog across multiple trend windows", {
  skip: chromium ? false : "Playwright with Chromium required",
}, async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(3000);
    await page.setContent('<hmi-trend-control></hmi-trend-control>');
    await page.addScriptTag({path:fileURLToPath(new URL("../dist/base-hmi-runtime.js",import.meta.url))});
    await page.evaluate(() => {
      const chart = document.querySelector("hmi-trend-control");
      const windows = [{name:"A"},{name:"B"}];
      chart.setAttribute("auto-scale","true");
      chart.setAttribute("pens",JSON.stringify(windows.map(({name},i) =>
        ({number:i+1,name,trendWindowName:name,valueAxisName:name,valueAxisAutoScale:true}))));
      chart.setAttribute("trend-windows",JSON.stringify(windows));
      chart.setAttribute("runtime-data",JSON.stringify({from:1000,to:2000,series:[1,2].map(number =>
        ({number,points:[{time:1000,value:1},{time:2000,value:5}]}))}));
      window.activate = id => chart.setAttribute("toolbar-buttons",JSON.stringify([
        {controlId:27,togglesRelativeAxis:true,visible:false,activation:id===3?id:undefined},
        {controlId:22,togglesStatisticsRulers:true,activation:id===1?id:undefined},
        {controlId:23,calculatesStatistics:true,activation:id===2?id:undefined}
      ]));
      activate(1);
    });
    assert.equal(await page.locator("hmi-trend-control[data-trend-window]").count(),2);
    await page.evaluate(() => activate(2));
    assert.equal(await page.locator("dialog[open]").count(),1);
    assert.equal(await page.locator("dialog tbody tr").count(),2);
    await page.getByRole("button",{name:"Close",exact:true}).click();
    await page.locator("dialog").waitFor({state:"detached"});
    await page.evaluate(() => activate(2));
    assert.equal(await page.locator("dialog[open]").count(),0);
    await page.evaluate(() => activate(3));
    assert.equal(await page.locator(".percentage-axis-line").count(),2);
  } finally { await browser.close(); }
});
