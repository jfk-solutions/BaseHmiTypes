import test from 'node:test';import assert from 'node:assert/strict';
globalThis.HTMLElement=class{attributes=new Map();attachShadow(){return this.shadowRoot={innerHTML:''};}getAttribute(n){return this.attributes.get(n)??null;}hasAttribute(n){return this.attributes.has(n);}setAttribute(n,v){const old=this.getAttribute(n);this.attributes.set(n,String(v));if(this.constructor.observedAttributes.includes(n))this.attributeChangedCallback(n,old,String(v));}};
globalThis.customElements={define(){}};globalThis.getComputedStyle=()=>({backgroundColor:'#ffffff',color:'#111111',borderTopColor:'#111111',borderTopWidth:'0'});
const {HmiTrendControl}=await import('../dist/hmi-trend-control.js');
test('runtime trends draw supplied measurements and never fall back to generated samples',()=>{
 const control=new HmiTrendControl();control.setAttribute('pens',JSON.stringify([{number:1,name:'Measured',minimum:0,maximum:10}]));control.setAttribute('runtime-data',JSON.stringify({from:1000,to:2000,series:[{number:1,points:[{time:1000,value:0},{time:2000,value:10}]}]}));control.connectedCallback();
 assert.ok(control.shadowRoot.innerHTML.includes('points="0,100 100,0"'));assert.ok(control.shadowRoot.innerHTML.includes('data-trend-action="19"'));
 control.setAttribute('toolbar-buttons',JSON.stringify([{controlId:19,enabled:false},{sourceType:'Unrecognized command'}]));assert.ok(control.shadowRoot.innerHTML.includes('data-trend-action="19" disabled'));assert.ok(!control.shadowRoot.innerHTML.includes('data-trend-action="6"'));
 control.setAttribute('runtime-data',JSON.stringify({from:1000,to:2000,series:[]}));assert.ok(control.shadowRoot.innerHTML.includes('No trend data'));assert.ok(!control.shadowRoot.innerHTML.includes('data-pen-number="1"'));
 control.setAttribute('runtime-data','invalid');assert.ok(control.shadowRoot.innerHTML.includes('No trend data'));assert.ok(!control.shadowRoot.innerHTML.includes('data-pen-number="1"'));
});
test('runtime trend quality gaps do not draw a connecting curve',()=>{
 const control=new HmiTrendControl();control.setAttribute('pens',JSON.stringify([{number:1,minimum:0,maximum:10}]));control.setAttribute('runtime-data',JSON.stringify({from:1000,to:2000,series:[{number:1,points:[{time:1000,value:0},{time:1500,value:null,quality:'bad'},{time:2000,value:10}]}]}));control.connectedCallback();
 assert.ok(!control.shadowRoot.innerHTML.includes('points="0,100 100,0"'));assert.ok(control.shadowRoot.innerHTML.includes('<circle cx="0"'));assert.ok(control.shadowRoot.innerHTML.includes('<circle cx="100"'));
});
test('bar series use the specified fraction of sample spacing and a signed baseline',()=>{
 const control=new HmiTrendControl();
 control.setAttribute('pens',JSON.stringify([{number:1,minimum:-10,maximum:10,lineType:4,barWidthPercent:40}]));
 control.setAttribute('runtime-data',JSON.stringify({from:0,to:100,series:[{number:1,points:[{time:25,value:10},{time:75,value:-5}]}]}));
 control.connectedCallback();
 const html=control.shadowRoot.innerHTML;
 assert.ok(html.includes('<rect x="15" y="0" width="20" height="50"'));
 assert.ok(html.includes('<rect x="65" y="50" width="20" height="25"'));
 assert.ok(html.includes('top: calc(100% + 0.35em)'));
 control.setAttribute('x-axis-alignment','top');
 assert.ok(control.shadowRoot.innerHTML.includes('bottom: calc(100% + 0.35em)'));
});

test('point-only pens show every sample once while line markers remain spaced', () => {
  const control = new HmiTrendControl();
  control.setAttribute('pens', JSON.stringify([
    { number: 1, minimum: 0, maximum: 10, lineType: 0, marker: '2' },
    { number: 2, minimum: 0, maximum: 10, lineType: 1, marker: '2' },
  ]));
  const draw = count => {
    const points = Array.from({ length: count }, (_, index) => ({ time: index * 100, value: index }));
    control.setAttribute('runtime-data', JSON.stringify({
      from: 0, to: 1000, series: [{ number: 1, points }, { number: 2, points }],
    }));
  };
  const group = number => control.shadowRoot.innerHTML.split(`<g data-pen-number="${number}">`)[1].split('</g>')[0];
  draw(8);
  control.connectedCallback();
  assert.equal(group(1).match(/<circle /gu).length, 8);
  assert.doesNotMatch(group(1), /<polyline/u);
  assert.equal(group(2).match(/<circle /gu).length, 2);
  draw(1);
  assert.equal(group(1).match(/<circle /gu).length, 1);
});

test('archive breaks split fills and lines and prevent ruler interpolation across missing time', () => {
  const control = new HmiTrendControl();
  const pens = [{number:1,minimum:0,maximum:10,fill:true,lineType:1}];
  const data = {from:0,to:1000,series:[{number:1,points:[
    {time:0,value:0},{time:100,value:1},{time:900,value:9,breakBefore:true},{time:1000,value:10}
  ]}]};
  control.setAttribute('pens',JSON.stringify(pens));
  control.setAttribute('runtime-data',JSON.stringify(data));
  control.connectedCallback();
  const html = control.shadowRoot.innerHTML;
  assert.match(html,/points="0,100 10,90"/);
  assert.match(html,/points="90,10 100,0"/);
  assert.doesNotMatch(html,/10,90 90,10/);
  control.root.querySelectorAll = () => [];
  const at = time => {
    control.rulerInput = {data,pens,time};
    return control.readCompanionRows(0)[0].values[7];
  };
  assert.equal(at(500),undefined);
  assert.equal(at(900),9);
  assert.equal(at(950),9.5);
  pens[0].lineType=2;
  assert.equal(at(500),undefined);
  assert.equal(at(900),9);
  assert.equal(at(950),9);
});
