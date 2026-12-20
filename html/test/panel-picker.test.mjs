import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const chromium = loadChromium();

function loadChromium() {
  try {
    require.resolve("playwright");
  } catch {
    return undefined;
  }
  return require("playwright").chromium;
}

async function chooseLast(field) {
  assert.equal(await field.evaluate(element => getComputedStyle(element).appearance), "base-select");
  await field.click();
  const options = field.locator("option");
  await options.first().waitFor({ state: "visible" });
  const control = await field.boundingBox();
  const first = await options.first().boundingBox();
  // The first option is inset by the scaled picker border.
  assert.ok(Math.abs(first.x - control.x) <= 3);
  assert.ok(Math.abs(first.y - control.y - control.height) <= 3);
  const value = await options.last().getAttribute("value");
  await options.last().click();
  assert.equal(await field.inputValue(), value);
}

test("shadow pickers follow the scaled panel in a sandboxed frame", {
  skip: chromium ? false : "Playwright with Chromium required",
}, async () => {
  const bundle = await readFile(new URL("../dist/base-hmi-runtime.js", import.meta.url), "utf8");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1350, height: 940 } });
    page.setDefaultTimeout(3000);
    await page.route("**/*", route => route.abort());
    for (const scale of [0.55, 1, 1.4]) {
      await page.setContent(`<iframe sandbox="allow-scripts" srcdoc="<body></body>"
        style="border:0;transform-origin:top left;transform:scale(${scale});margin:42px;width:800px;height:560px"></iframe>`);
      const frame = page.frames()[1];
      await frame.waitForLoadState();
      await frame.addScriptTag({ content: bundle, type: "module" });
      await frame.waitForFunction(() => !!customElements.get("hmi-recipe-editor"));
      await frame.evaluate(() => {
        const editor = document.body.appendChild(document.createElement("hmi-recipe-editor"));
        editor.style.cssText = "position:absolute;top:100px;left:125px;width:520px;height:350px";
        editor.setAttribute("runtime-data", JSON.stringify({
          recipes: ["A", "B"], records: ["One", "Two"], recipe: "A", record: "One",
          locale: 1031, dirty: false, readOnly: false, values: { speed: 17 },
          recipeLabels: { A: "Erste" }, recordLabels: { Two: "Zweiter" },
          parameterLabels: { speed: "Drehzahl" }, showSaveButton: false,
        }));
      });
      assert.equal(await frame.getByLabel("Rezeptur").locator("option:checked").textContent(), "Erste");
      assert.equal(await frame.getByLabel("Drehzahl").inputValue(), "17");
      assert.equal(await frame.locator("hmi-recipe-editor button").count(), 0);
      for (const label of ["Rezeptur", "Datensatz"]) await chooseLast(frame.getByLabel(label));
      assert.equal(await frame.getByLabel("Datensatz").locator("option:checked").textContent(), "Zweiter");
      assert.deepEqual(await frame.locator("hmi-recipe-editor").evaluate(node => JSON.parse(node.value)),
        { action: "record", value: "Two" });
      await frame.locator("hmi-recipe-editor").evaluate(node => {
        const input = node.shadowRoot.querySelector("input");
        input.focus();
        node.setAttribute("runtime-data", node.getAttribute("runtime-data"));
        if (input !== node.shadowRoot.activeElement) throw new Error("Repeated data reset the editor");
      });
      for (const component of ["hmi-trend-control", "hmi-trend-companion"]) {
        await frame.evaluate(tag => {
          const control = document.body.appendChild(document.createElement(tag));
          control.style.cssText = "position:absolute;width:480px;height:370px";
          if (tag === "hmi-trend-control") {
            control.setAttribute("pens", JSON.stringify([{ number: 1, minimum: 0, maximum: 10 }]));
            control.setAttribute("runtime-data", JSON.stringify({
              from: 1000, to: 2000, series: [{ number: 1, points: [{ time: 1000, value: 0 }, { time: 2000, value: 10 }] }],
            }));
            control.openTimeRangeEditor();
          } else control.openModeDialog();
        }, component);
        await chooseLast(frame.locator(component + " dialog select"));
        await frame.evaluate(tag => document.querySelector(tag).remove(), component);
      }
    }
  } finally {
    await browser.close();
  }
});
