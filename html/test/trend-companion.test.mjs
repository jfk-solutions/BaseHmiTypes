import assert from 'node:assert/strict';
import test from 'node:test';
globalThis.HTMLElement = class {
  attributes = new Map();
  ownerDocument = new EventTarget();
  attachShadow() { return this.shadowRoot = { innerHTML: "" }; }
  closest(selector) { return selector === "[data-hmi-screen]" ? this.screen ?? null : null; }
  getAttribute(key) { return this.attributes.get(key) ?? null; }
  hasAttribute(key) { return this.attributes.has(key); }
  setAttribute(key, value) { this.attributes.set(key, value); this.attributeChangedCallback?.(); }
};
globalThis.customElements={define(){}};
const {HmiTrendCompanion}=await import('../dist/hmi-trend-companion.js');
const {HmiTrendControl}=await import('../dist/hmi-trend-control.js');
const {formatTableCsv}=await import('../dist/trend-csv.js');

test("the companion numbers visible rows and can align headings with their cells", () => {
  const companion = new HmiTrendCompanion();
  companion.setAttribute("show-row-labels", "true");
  companion.setAttribute("row-label-alignment", "Center");
  companion.setAttribute("column-header-alignment", "Content");
  companion.setAttribute("columns", '[{"infoBlock":7,"header":"Reading","alignment":"Right"}]');
  companion.setAttribute("values", '[{"values":{"7":5}},{"values":{"7":6}}]');
  const html = companion.shadowRoot.innerHTML;
  assert.match(html, /scope="row" style="text-align:center;">1<\/th>/u);
  assert.match(html, /scope="row" style="text-align:center;">2<\/th>/u);
  assert.match(html, /scope="col" style="text-align:right;"><span class="heading-text">Reading<\/span>/u);
  assert.match(html, /<td style="text-align:right;">5<\/td>/u);
  companion.setAttribute("show-row-labels", "false");
  assert.doesNotMatch(companion.shadowRoot.innerHTML, /scope="row"/u);
});

test("saved companion sorting compares numeric values and keeps missing readings last", () => {
  const companion = new HmiTrendCompanion();
  companion.setAttribute("column-header-sort-trigger", "2");
  companion.setAttribute("columns", JSON.stringify([
    { infoBlock: 1, header: "Name", sortDirection: 1, sortIndex: 2 },
    { infoBlock: 7, header: "Reading", sortDirection: 2, sortIndex: 1 },
  ]));
  companion.setAttribute("values", JSON.stringify([
    { values: { 1: "missing" } }, { values: { 1: "Bravo", 7: -2 } },
    { values: { 1: "Hundred", 7: 100 } }, { values: { 1: "Alpha", 7: -2 } },
  ]));
  const html = companion.shadowRoot.innerHTML;
  assert.deepEqual([...html.matchAll(/<tr data-evaluation-row><td>([^<]*)/gu)].map(match => match[1]),
    ["Hundred", "Alpha", "Bravo", "missing"]);
  assert.match(html, /aria-sort="descending"/u);
  assert.match(html, /data-companion-sort="1"/u);
});

test("the companion enables CSV for data and requires a selection in selection mode", () => {
  const companion = new HmiTrendCompanion();
  companion.setAttribute("toolbar-buttons", '[{"controlId":7}]');
  companion.setAttribute("columns", '[{"infoBlock":7,"header":"Reading"}]');
  assert.match(companion.shadowRoot.innerHTML, /disabled>Export data/u);
  companion.setAttribute("values", '[{"values":{"7":-2}}]');
  assert.doesNotMatch(companion.shadowRoot.innerHTML, /disabled>Export data/u);
  companion.setAttribute("export-selection", "1");
  assert.match(companion.shadowRoot.innerHTML, /disabled>Export data/u);
  assert.match(companion.shadowRoot.innerHTML, /data-companion-row/u);
  companion.setAttribute("export-format-name", "unsupported");
  assert.doesNotMatch(companion.shadowRoot.innerHTML, /data-companion-row/u);
});

test("table CSV preserves negative numbers and protects spreadsheet text", () => {
  assert.equal(formatTableCsv(["Reading", "Label"], [["-2.50", '=SUM("A",1)'], ["1.00e+2", "line\nbreak"]]),
    '"Reading","Label"\r\n-2.50,"\'=SUM(""A"",1)"\r\n1.00e+2,"line\nbreak"\r\n');
  assert.equal(formatTableCsv(["Reading"], []), "");
});
test('companion shows only configured mode columns, escapes data and remains instance-local',()=>{
 const a=new HmiTrendCompanion(),b=new HmiTrendCompanion();
 const columns=[{mode:0,infoBlock:1,header:'Name <A>',width:100},{mode:0,infoBlock:7,name:'Value'},{mode:0,infoBlock:8,name:'Hidden',visible:false},{mode:2,infoBlock:10,name:'Minimum'}];
 for(const item of [a,b]){item.setAttribute('columns',JSON.stringify(columns));item.connectedCallback();assert.ok(item.shadowRoot.innerHTML.includes('No trend evaluation data'));}
 a.setAttribute('values',JSON.stringify([{values:{1:'<script>',7:42,8:'secret'}}]));let html=a.shadowRoot.innerHTML;
 assert.ok(html.includes('Name &lt;A&gt;'));assert.ok(html.includes('&lt;script&gt;'));assert.ok(html.includes('<td>42</td>'));assert.ok(!html.includes('secret'));assert.ok(!html.includes('Minimum'));assert.ok(b.shadowRoot.innerHTML.includes('No trend evaluation data'));
 a.setAttribute('mode','2');a.setAttribute('values',JSON.stringify([{values:{10:12.5}}]));html=a.shadowRoot.innerHTML;assert.ok(html.includes('Minimum'));assert.ok(html.includes('<td>12.5</td>'));assert.ok(!html.includes('Name &lt;A&gt;'));
 a.setAttribute('columns','[null,3,"bad"]');a.setAttribute('values','invalid');assert.ok(a.shadowRoot.innerHTML.includes('No trend evaluation data'));
});

test("linked companion resolves only the source in its own screen", () => {
  const companion = new HmiTrendCompanion();
  const source = new HmiTrendControl();
  const nested = new HmiTrendControl();
  source.readCompanionRows = () => [{ values: { 7: "local reading" } }];
  nested.readCompanionRows = () => [{ values: { 7: "nested reading" } }];
  source.attributes.set("control-name", "Trend");
  nested.attributes.set("control-name", "Trend");
  source.screen = companion.screen = { querySelectorAll: () => [source, nested] };
  nested.screen = { querySelectorAll: () => [nested] };
  companion.setAttribute("columns", JSON.stringify([{ mode: 0, infoBlock: 7 }]));
  companion.setAttribute("source-control-name", "Trend");
  assert.match(companion.shadowRoot.innerHTML, /local reading/);
  assert.doesNotMatch(companion.shadowRoot.innerHTML, /nested reading/);
  companion.setAttribute("values", "[]");
  assert.match(companion.shadowRoot.innerHTML, /No trend evaluation data/);
});

test("linked cells use block formatting or their source formatting as configured", () => {
  const companion = new HmiTrendCompanion();
  const source = new HmiTrendControl();
  source.readCompanionRows = () => [{
    values: { 7: 1.25, 8: "1970-01-01T13:02:03.125Z", 9: 1.25, 21: 93835.15, 22: 11 },
    sourceFormat: { decimalPlaces: 4, exponential: false, timeFormat: "twenty-four-hour",
      milliseconds: false, dateFormat: "yyyy-MM-dd", showDate: true, timeZone: "UTC" },
  }];
  source.attributes.set("control-name", "Trend");
  source.screen = companion.screen = { querySelectorAll: () => [source] };
  companion.setAttribute("columns", JSON.stringify([
    { infoBlock: 7, automaticDecimalPlaces: false, decimalPlaces: 2, exponentialFormat: true },
    { infoBlock: 8, timeFormat: "hh:mm:ss.ms tt", showDate: false },
    { infoBlock: 9, useSourceFormat: true, decimalPlaces: 1, exponentialFormat: true },
    { infoBlock: 21, durationFormat: "d H:mm:ss.ms" },
    { infoBlock: 22, decimalPlaces: 3, exponentialFormat: true },
  ]));
  companion.setAttribute("source-control-name", "Trend");
  const html = companion.shadowRoot.innerHTML;
  for (const cell of ["1.25e+0", "01:02:03.125 PM", "1.2500", "1 2:03:55.150", "11"])
    assert.ok(html.includes(`<td>${cell}</td>`));
});

test("the companion preserves toolbar order, visibility and disabled commands", () => {
  const companion = new HmiTrendCompanion();
  companion.setAttribute("mode", "2");
  companion.setAttribute("toolbar-alignment", "Bottom");
  companion.setAttribute("show-toolbar-tooltips", "false");
  companion.setAttribute("toolbar-buttons", JSON.stringify([
    { controlId: 7, visible: false },
    { controlId: 5, order: 2, tooltip: "Private caption" },
    { controlId: 2, order: 0 },
    { controlId: 4, order: 1, active: false, beginGroup: true },
  ]));
  const html = companion.shadowRoot.innerHTML;
  assert.ok(html.indexOf("</table>") < html.indexOf('<div class="toolbar"'));
  assert.match(html, /data-companion-command="2" aria-haspopup="dialog"/u);
  assert.match(html, /class="separator"><\/span><button type="button" data-companion-command="4" aria-pressed="false" disabled/u);
  assert.match(html, /data-companion-command="5" aria-pressed="true"/u);
  assert.doesNotMatch(html, /Private caption|Export data/u);
  companion.setAttribute("show-toolbar", "false");
  assert.doesNotMatch(companion.shadowRoot.innerHTML, /role="group"/u);
});
