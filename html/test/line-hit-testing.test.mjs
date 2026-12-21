import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
let chromium;
try { chromium = require("playwright").chromium; }
catch (error) { if (error.code !== "MODULE_NOT_FOUND") throw error; }

test("line viewports pass blank areas through while keeping enabled strokes clickable", {skip:!chromium}, async t => {
  const browser = await chromium.launch({headless:true});
  t.after(() => browser.close());
  const page = await browser.newPage();
  const css = await readFile(new URL("../src/common-style.css", import.meta.url), "utf8");
  for (const shape of ['line x1="0" y1="0" x2="100" y2="100"', 'polyline points="0,0 100,100"']) {
    await page.setContent(`<style>${css}</style><div data-hmi-layer style="pointer-events:none">
      <button style="position:absolute;inset:0">Underlay</button>
      <svg viewBox="0 0 100 100" style="position:absolute;left:0;top:0;width:100px;height:100px">
        <${shape} fill="none" stroke="black" stroke-width="6"/>
      </svg></div>`);
    const hit = (x,y) => page.evaluate(([x,y])=>document.elementFromPoint(x,y).localName,[x,y]);
    assert.equal(await hit(25,75),"button");
    assert.equal(await hit(50,50),shape.split(" ")[0]);
    await page.locator("svg").evaluate(node=>node.setAttribute("aria-disabled","true"));
    assert.equal(await hit(50,50),"button");
  }
});
