import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

// Stub only the DOM/component framework; execute the compiled gauge and its SVG renderer.
class ElementStub {
  attributes = new Map();
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  hasAttribute(name) { return this.attributes.has(name); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
}
class Svg extends ElementStub {
  innerHTML = "";
  clientWidth = 100;
  clientHeight = 100;
}
class Component extends ElementStub {
  svg = new Svg();
  shadowRoot = { getElementById: id => id === "gauge" ? this.svg : null };
  connectedCallback() {}
}
const source = readFileSync(new URL("../dist/hmi-gauge.js", import.meta.url), "utf8")
  .replace(/^import\s+\{[^}]+\}\s+from\s+"[^"]+base-custom-webcomponent[^"]+";\s*/u, "")
  .replace("export class HmiGauge", "class HmiGauge");
const context = {
  BaseCustomWebComponentConnectedReady: Component,
  SVGSVGElement: Svg,
  ResizeObserver: class { observe() {} disconnect() {} },
  css: strings => strings.join(""),
  html: strings => strings.join(""),
  customElement: () => () => {},
};
runInNewContext(source + "\nglobalThis.TestGauge = HmiGauge;", context);
const Gauge = context.TestGauge;

function createGauge() {
  const gauge = new Gauge();
  gauge.divisionCount = 2;
  gauge.subDivisionCount = 4;
  gauge.connectedCallback();
  gauge.ready();
  return gauge;
}

test("centered dials shift the view box only when requested", () => {
  const gauge = createGauge();
  assert.equal(gauge.svg.getAttribute("viewBox"), "0 0 100 100");
  gauge.setAttribute("data-centered-dial", "");
  gauge.value = 25;
  assert.equal(gauge.svg.getAttribute("viewBox"), "0 5 100 100");
});

const currentText = gauge => gauge.svg.innerHTML.match(/<text\b[^>]*data-hmi-gauge-value[^>]*>([^<]*)<\/text>/u);
for (const [precision, expected] of [[-1,'13'],[0,'13'],[2,'12.50'],[2.5,'12.500'],[20,'12.50000000000000000000'],[25,'12.50000000000000000000']]) {
  test(`current value precision ${precision}`, () => {
    const gauge=createGauge();gauge.showValue=true;gauge.value=12.5;
    gauge.attributeChangedCallback('current-value-decimal-places',null,String(precision));
    assert.equal(currentText(gauge)[1],expected);
    gauge.attributeChangedCallback('current-value-decimal-places',String(precision),null);
    assert.equal(currentText(gauge)[1],'12.5');
    gauge.currentValueDecimalPlaces=Infinity;assert.equal(currentText(gauge)[1],'12.5');
    gauge.showValue=false;assert.equal(currentText(gauge),null);
  });
}
for (const size of [50,100,200]) test(`independent current font uses logical pixels at viewport ${size}`,()=>{
  const gauge=createGauge();gauge.svg.clientWidth=size;gauge.svg.clientHeight=size;
  gauge.showValue=true;gauge.labelFont={name:'Tick Font',size:6,weight:500};
  gauge.currentValueFont={name:'Value Font',size:18,weight:600,italic:true,underline:true,strikethrough:true};
  let text=currentText(gauge)[0];
  for(const fragment of ['Value Font',`font-size: ${18*100/size}px`,'font-weight: 600','font-style: italic','text-decoration: underline line-through'])assert.ok(text.includes(fragment),fragment);
  assert.equal([...gauge.svg.innerHTML.matchAll(/font-weight: 500;/gu)].length,3);
  gauge.attributeChangedCallback('current-value-font','{}',null);
  text=currentText(gauge)[0];assert.ok(text.includes('Tick Font'));assert.ok(text.includes('font-size: 15px'));assert.ok(text.includes('font-weight: 500'));
});
test('current value color and font react, escape attributes, and restore independent fallbacks',()=>{
  const gauge=createGauge();gauge.showValue=true;gauge.scaleForegroundColor='green';
  gauge.attributeChangedCallback('current-value-color',null,'red" onload="evil');
  gauge.attributeChangedCallback('current-value-font',null,JSON.stringify({name:'Arial" onload="evil',size:0,bold:true}));
  let text=currentText(gauge)[0];assert.ok(text.includes('&quot;'));assert.ok(!text.includes(' onload="'));
  assert.ok(text.includes('font-size: 0px'));assert.ok(text.includes('font-weight: 700'));
  gauge.currentValueFont={size:-1};assert.ok(currentText(gauge)[0].includes('font-size: 15px'));
  gauge.attributeChangedCallback('current-value-color','red',null);
  assert.ok(currentText(gauge)[0].includes('fill="green"'));
  gauge.scaleForegroundColor='blue';assert.ok(currentText(gauge)[0].includes('fill="blue"'));
});

for (const [value,x,y] of [[-1,28.787,76.213],[0,28.787,76.213],[50,50,25],[100,71.213,76.213],[101,71.213,76.213]]) {
  test(`configured needle tracks clamped process value ${value}`,()=>{
    const gauge=createGauge();gauge.endValue=100;gauge.showNeedle=true;gauge.value=value;
    const needle=gauge.svg.innerHTML.match(/<line data-hmi-gauge-needle[^>]*>/u)?.[0];
    assert.ok(needle?.includes(`x2="${x}"`));assert.ok(needle?.includes(`y2="${y}"`));
    gauge.hideScale=true;gauge.showFillLevel=false;assert.ok(gauge.svg.innerHTML.includes('data-hmi-gauge-needle'));
  });
}
for (const [size,width] of [[100,3],[200,1.5],[50,6]]) {
  test(`needle width remains logical pixels at viewport ${size}`,()=>{
    const gauge=createGauge();gauge.svg.clientWidth=size;gauge.svg.clientHeight=size;
    gauge.showNeedle=true;gauge.needleWidth=3;gauge.needleColor='rgba(255,0,0,0.5)';
    const needle=()=>gauge.svg.innerHTML.match(/<line data-hmi-gauge-needle[^>]*>/u)?.[0];
    assert.ok(needle().includes(`stroke-width="${width}"`));assert.ok(needle().includes('stroke="rgba(255,0,0,0.5)"'));
    gauge.attributeChangedCallback('needle-width','3','0');assert.equal(needle(),undefined);
    gauge.attributeChangedCallback('needle-width','0',null);assert.ok(needle());
    gauge.attributeChangedCallback('show-needle','',null);assert.equal(needle(),undefined);
  });
}
test('needle uses descending range and escapes attributes',()=>{
  const gauge=createGauge();gauge.beginValue=100;gauge.endValue=0;gauge.value=100;gauge.showNeedle=true;
  gauge.needleColor='red" onload="evil';
  const needle=gauge.svg.innerHTML.match(/<line data-hmi-gauge-needle[^>]*>/u)?.[0];
  assert.ok(needle.includes('x2="28.787"'));assert.ok(needle.includes('&quot;'));assert.ok(!needle.includes(' onload="'));
  gauge.needleWidth=-1;assert.ok(!gauge.svg.innerHTML.includes('data-hmi-gauge-needle'));
  gauge.needleWidth=NaN;assert.ok(gauge.svg.innerHTML.includes('data-hmi-gauge-needle'));
});

for (const [weight, bold] of [[500,false],[500,true],[0,false],[0,true],[-1,false],[-1,true]]) {
  test(`gauge numeric font weight affects scale labels and value (${weight}, ${bold})`, () => {
    const gauge = createGauge();
    gauge.showValue = true;
    gauge.attributeChangedCallback("label-font", null, JSON.stringify({ weight, bold }));
    const texts = [...gauge.svg.innerHTML.matchAll(/<text\b[^>]*>/gu)].map(match => match[0]);
    assert.equal(texts.length, 4);
    const expected = weight > 0 ? weight : bold ? 700 : 400;
    for (const text of texts) assert.ok(text.includes(`font-weight: ${expected};`));
    gauge.labelFont = { weight: 600, bold: !bold };
    assert.equal([...gauge.svg.innerHTML.matchAll(/font-weight: 600;/gu)].length, 4);
    gauge.attributeChangedCallback("label-font", "{}", null);
    assert.equal([...gauge.svg.innerHTML.matchAll(/font-weight: 400;/gu)].length, 4);
  });
}

for (const [underline, strikethrough] of [[false,false],[false,true],[true,false],[true,true]]) {
  test("gauge scale labels combine font decorations (" + underline + ", " + strikethrough + ")", () => {
    const gauge = createGauge();
    const labels = () => [...gauge.svg.innerHTML.matchAll(/<text\b[^>]*>/gu)].map(match => match[0]);
    const expected = [underline ? "underline" : "", strikethrough ? "line-through" : ""].filter(Boolean).join(" ") || "none";
    gauge.attributeChangedCallback("label-font", null, JSON.stringify({ underline, strikethrough }));
    assert.equal(labels().length, 3);
    for (const label of labels()) assert.ok(label.includes("text-decoration: " + expected + ";"));
    gauge.labelFont = { underline: true, strikethrough: true };
    for (const label of labels()) assert.ok(label.includes("text-decoration: underline line-through;"));
    gauge.labelFont = { underline: false, strikethrough: false };
    for (const label of labels()) assert.ok(label.includes("text-decoration: none;"));
    gauge.attributeChangedCallback("label-font", "{}", null);
    for (const label of labels()) assert.ok(label.includes("text-decoration: none;"));
  });
}

for (const weight of [Number.NaN, Number.POSITIVE_INFINITY, "500", "500; fill: red"]) {
  test(`gauge rejects invalid numeric font weights (${weight})`, () => {
    const gauge = createGauge();
    gauge.showValue = true;
    gauge.labelFont = { weight, bold: true };
    assert.equal([...gauge.svg.innerHTML.matchAll(/font-weight: 700;/gu)].length, 4);
    assert.ok(!gauge.svg.innerHTML.includes("fill: red"));
  });
}

test("gauge bold major ticks update without changing minor marks or labels", () => {
  const gauge = createGauge();
  const count = expression => [...gauge.svg.innerHTML.matchAll(expression)].length;
  assert.equal(gauge.majorTicksBold, false);
  assert.equal(count(/stroke-width="0.7"/gu), 3);
  assert.ok(Gauge.observedAttributes.includes("major-ticks-bold"));
  gauge.attributeChangedCallback("major-ticks-bold", null, "");
  assert.equal(gauge.majorTicksBold, true);
  assert.equal(count(/stroke-width="1.4"/gu), 3);
  assert.equal(count(/stroke-width="0.7"/gu), 0);
  assert.equal(count(/stroke-width="0.45"/gu), 6);
  assert.equal(count(/<text /gu), 3);
  gauge.attributeChangedCallback("major-ticks-bold", "", null);
  assert.equal(count(/stroke-width="0.7"/gu), 3);
  gauge.majorTicksBold = true;
  assert.equal(count(/stroke-width="1.4"/gu), 3);
  gauge.majorTicksOnly = true;
  assert.equal(count(/stroke-width="1.4"/gu), 3);
  assert.equal(count(/stroke-width="0.45"/gu), 0);
});

test("gauge major-only attribute removes minor marks and restores them when removed", () => {
  const gauge = createGauge();
  const count = expression => [...gauge.svg.innerHTML.matchAll(expression)].length;
  assert.equal(count(/stroke-width="0.7"/gu), 3);
  assert.equal(count(/stroke-width="0.45"/gu), 6);
  assert.equal(count(/<text /gu), 3);
  assert.ok(Gauge.observedAttributes.includes("major-ticks-only"));
  gauge.attributeChangedCallback("major-ticks-only", null, "");
  assert.equal(gauge.majorTicksOnly, true);
  assert.equal(count(/stroke-width="0.7"/gu), 3);
  assert.equal(count(/stroke-width="0.45"/gu), 0);
  assert.equal(count(/<text /gu), 3);
  gauge.attributeChangedCallback("major-ticks-only", "", null);
  assert.equal(gauge.majorTicksOnly, false);
  assert.equal(count(/stroke-width="0.45"/gu), 6);
});

test("gauge major-only property updates rendered ticks without changing subdivision configuration", () => {
  const gauge = createGauge();
  gauge.majorTicksOnly = true;
  assert.ok(!gauge.svg.innerHTML.includes('stroke-width="0.45"'));
  assert.equal(gauge.subDivisionCount, 4);
  gauge.majorTicksOnly = false;
  assert.equal([...gauge.svg.innerHTML.matchAll(/stroke-width="0.45"/gu)].length, 6);
});

test("gauge label visibility and interval affect labels only and update dynamically", () => {
  const gauge = createGauge();
  gauge.divisionCount = 5;
  const count = expression => [...gauge.svg.innerHTML.matchAll(expression)].length;
  assert.equal(count(/<text /gu), 6);
  gauge.attributeChangedCallback("tick-label-interval", null, "2");
  assert.equal(count(/<text /gu), 3);
  assert.equal(count(/stroke-width="0.7"/gu), 6);
  assert.equal(count(/stroke-width="0.45"/gu), 15);
  gauge.attributeChangedCallback("hide-tick-labels", null, "");
  assert.equal(count(/<text /gu), 0);
  assert.equal(count(/stroke-width="0.7"/gu), 6);
  gauge.attributeChangedCallback("hide-tick-labels", "", null);
  assert.equal(count(/<text /gu), 3);
  for (const interval of [0, -1, Number.NaN]) {
    gauge.tickLabelInterval = interval;
    assert.equal(count(/<text /gu), 6);
  }
  gauge.showValue = true;
  gauge.hideTickLabels = true;
  assert.equal(count(/<text /gu), 1); // Independent value readout remains visible.
});

test("gauge tick number formatting is reactive and leaves the value readout unchanged", () => {
  const gauge = createGauge();
  gauge.beginValue = 0;
  gauge.endValue = 0.5;
  gauge.value = 0.25;
  gauge.showValue = true;
  const labels = () => [...gauge.svg.innerHTML.matchAll(/<text\b[^>]*>([^<]*)<\/text>/gu)].map(match => match[1]);
  assert.deepEqual(labels(), ["0", "0.25", "0.5", "0.25"]);
  gauge.attributeChangedCallback("tick-label-decimal-places", null, "2");
  assert.deepEqual(labels(), ["0.00", "0.25", "0.50", "0.25"]);
  gauge.attributeChangedCallback("tick-label-exponential-format", null, "");
  assert.deepEqual(labels(), ["0.00e+000", "2.50e-001", "5.00e-001", "0.25"]);
  gauge.beginValue = -0.5;
  assert.deepEqual(labels(), ["-5.00e-001", "0.00e+000", "5.00e-001", "0.25"]);
  gauge.attributeChangedCallback("tick-label-exponential-format", "", null);
  gauge.attributeChangedCallback("tick-label-decimal-places", "2", null);
  assert.deepEqual(labels(), ["-0.5", "0", "0.5", "0.25"]);
  gauge.tickLabelExponentialFormat = true;
  assert.equal(labels()[2], "5.00e-001"); // Unconfigured scientific precision defaults to two.
});

test("gauge scale visibility hides scale graphics independently of body, fill and value", () => {
  const gauge = createGauge();
  gauge.showValue = true;
  gauge.showFillLevel = true;
  gauge.value = 25;
  const count = expression => [...gauge.svg.innerHTML.matchAll(expression)].length;
  assert.equal(count(/<text /gu), 4);
  assert.ok(gauge.svg.innerHTML.includes("data-hmi-gauge-scale-background"));
  const paths = count(/<path /gu);
  gauge.attributeChangedCallback("hide-scale", null, "");
  assert.equal(count(/<line /gu), 0);
  assert.equal(count(/<text /gu), 1);
  assert.ok(!gauge.svg.innerHTML.includes("data-hmi-gauge-scale-background"));
  assert.equal(count(/<path /gu), paths - 1); // Fill arc, pointer and bevel remain.
  assert.equal(count(/<circle /gu), 2);
  gauge.tickLabelInterval = 2;
  gauge.majorTicksOnly = true;
  gauge.attributeChangedCallback("hide-scale", "", null);
  assert.equal(count(/stroke-width="0.7"/gu), 3);
  assert.equal(count(/stroke-width="0.45"/gu), 0);
  assert.equal(count(/<text /gu), 3); // Two scale labels plus the value.
  assert.ok(gauge.svg.innerHTML.includes("data-hmi-gauge-scale-background"));
  gauge.hideScale = true;
  assert.equal(count(/<line /gu), 0);
  gauge.hideScale = false;
  assert.equal(count(/stroke-width="0.7"/gu), 3);
});

for (const [precision, digits] of [[-1, 0], [0, 0], [16, 16], [20, 20], [25, 20]]) {
  for (const exponential of [false, true]) {
    test(`gauge tick precision is clamped (${precision}, ${exponential})`, () => {
      const gauge = createGauge();
      gauge.beginValue = 0;
      gauge.endValue = 1;
      gauge.tickLabelDecimalPlaces = precision;
      gauge.tickLabelExponentialFormat = exponential;
      const labels = [...gauge.svg.innerHTML.matchAll(/<text\b[^>]*>([^<]*)<\/text>/gu)].map(match => match[1]);
      const expected = exponential
        ? (1).toExponential(digits).replace("e+0", "e+000")
        : (1).toFixed(digits);
      assert.equal(labels[2], expected);
      assert.equal([...gauge.svg.innerHTML.matchAll(/stroke-width="0.7"/gu)].length, 3);
    });
  }
}
