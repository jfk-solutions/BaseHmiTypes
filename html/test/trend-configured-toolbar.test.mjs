import assert from "node:assert/strict";
import test from "node:test";

globalThis.HTMLElement = class {
  attributes = new Map();
  attachShadow() { return this.shadowRoot = { innerHTML: "" }; }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  hasAttribute(name) { return this.attributes.has(name); }
  setAttribute(name, value) {
    const previous = this.getAttribute(name); this.attributes.set(name, value);
    if (this.constructor.observedAttributes.includes(name)) this.attributeChangedCallback(name, previous, value);
  }
};
globalThis.customElements = { define() {} };
globalThis.getComputedStyle = () => ({ backgroundColor: "#ffffff", color: "#111111", borderTopColor: "#111111", borderTopWidth: "0" });
const { HmiTrendControl } = await import("../dist/hmi-trend-control.js");

function mountedTrend() {
  const control = new HmiTrendControl();
  control.connectedCallback();
  return control;
}

test("configured trend toolbar retains identities and flags without executing commands",()=>{
 const control=new HmiTrendControl();control.setAttribute("show-toolbar","true");
 const buttons=[{sourceType:'Command "<A>',tooltip:'Inspect "<A> & B',enabled:true,order:2},{sourceType:'Command "<A>',tooltip:'',enabled:false,order:1},{sourceType:'Hidden command',visible:false,order:0},{order:3}];
 control.setAttribute("toolbar-buttons",JSON.stringify(buttons));control.connectedCallback();
 const body=()=>/<div class="toolbar" role="region" aria-label="Trend toolbar" tabindex="0">(.*?)<\/div>/su.exec(control.shadowRoot.innerHTML)?.[1];
 let rendered=body();assert.equal((rendered.match(/<button /gu)??[]).length,3);assert.equal((rendered.match(/ disabled /gu)??[]).length,3);
 assert.ok(rendered.includes('data-button-source-type="Command &quot;&lt;A&gt;"'));assert.ok(rendered.includes('title="Inspect &quot;&lt;A&gt; &amp; B"'));assert.ok(rendered.includes('title=""'));assert.ok(rendered.includes('data-preview="configuration"'));assert.ok(rendered.includes('Configured toolbar button'));
 assert.ok(rendered.indexOf('data-configured-enabled="false"')<rendered.indexOf('data-configured-enabled="true"'));assert.ok(!rendered.includes('Hidden command'));assert.ok(!rendered.includes('onclick='));assert.deepEqual(JSON.parse(control.getAttribute("toolbar-buttons")),buttons);
 control.setAttribute("show-toolbar","false");assert.equal(body(),undefined);control.setAttribute("show-toolbar","true");assert.ok(body().includes('Command'));
 control.setAttribute("toolbar-buttons",JSON.stringify([{sourceType:"Hidden",visible:false}]));assert.ok(!body().includes('<button '));
});
for(const value of ["invalid","{}","[]","[null,3,\"text\"]"])test(`invalid or empty toolbar ${value} renders no configured buttons`,()=>{
 const control=new HmiTrendControl();control.setAttribute("toolbar-buttons",value);control.connectedCallback();assert.ok(!control.shadowRoot.innerHTML.includes('configured-toolbar-button"'));assert.equal(control.getAttribute("toolbar-buttons"),value);
});

test("native zoom commands are available across connected visible trend windows", () => {
  const control = mountedTrend();
  control.setAttribute("toolbar-buttons", JSON.stringify(["Area", "Time", "Value", "Original"].map(zoomCommand => ({ zoomCommand }))));
  control.setAttribute("runtime-data", JSON.stringify({ from: 1000, to: 2000, series: [] }));
  const buttons = () => [...control.shadowRoot.innerHTML.matchAll(/<button[^>]*data-trend-zoom-command="[^"]+"[^>]*>/gu)].map(match => match[0]);
  const windows = secondVisible => JSON.stringify([{ name: "First" }, { name: "Second", visible: secondVisible }]);
  control.setAttribute("trend-windows", windows(true));
  control.setAttribute("connect-trend-windows", "true");
  assert.equal(buttons().length, 4);
  assert.ok(buttons().every(button => !button.includes(" disabled")));
  control.setAttribute("connect-trend-windows", "false");
  assert.ok(buttons().every(button => button.includes(" disabled")));
  control.setAttribute("trend-windows", windows(false));
  assert.ok(buttons().every(button => !button.includes(" disabled")));
});

test("Function Trend Start/Stop follows the availability of paired samples", () => {
  const control = mountedTrend();
  control.setAttribute("chart-style", "XYPlot");
  control.setAttribute("toolbar-buttons", JSON.stringify([{ sourceType: "StartStopUpdate", togglesDisplayUpdate: true }]));
  const button = () => control.shadowRoot.innerHTML.match(/<button[^>]*data-trend-toggle-update[^>]*>/u)?.[0];
  assert.match(button(), / disabled/u);
  control.setAttribute("runtime-data", JSON.stringify({ from: 0, to: 1, series: [] }));
  assert.match(button(), / disabled/u);
  control.setAttribute("xy-runtime-data", "[]");
  assert.doesNotMatch(button(), / disabled/u);
});

test("Function Trend CSV selection limits export to visible trends with samples", () => {
  const control = mountedTrend();
  control.setAttribute("chart-style", "XYPlot");
  control.setAttribute("toolbar-buttons", JSON.stringify([{ sourceType: "Export", exportsData: true }]));
  control.setAttribute("pens", JSON.stringify([{ number: 1 }, { number: 2, visible: false }]));
  control.setAttribute("xy-runtime-data", JSON.stringify([{ number: 2, points: [{ x: 1, y: 2 }] }]));
  const button = () => control.shadowRoot.innerHTML.match(/<button[^>]*data-trend-export[^>]*>/u)?.[0];
  assert.doesNotMatch(button(), / disabled/u);
  control.setAttribute("export-selection", "1");
  assert.match(button(), / disabled/u);
  control.setAttribute("export-selection", "0");
  control.setAttribute("export-format-name", "TXT");
  assert.match(button(), / disabled/u);
});
