import test from 'node:test';
import assert from 'node:assert/strict';
import {HmiOcxControl,HmiLayer,HmiScreen,HmiScreenToHtmlConverter,HmiHtmlConvertOptions} from '../dist/index.js';

async function render(formula, pairs = 20) {
  const screen = new HmiScreen(), layer = new HmiLayer();
  const states = [{name:'idle',minimum:0,maximum:0},{name:'run',minimum:1,maximum:9}];
  const inputs = [{name:'state',kind:'operand',equipment:'Unit',source:'Raw',states}];
  layer.items.push(Object.assign(new HmiOcxControl(), {
    equipment:[{name:'Unit'}], kpis:[{name:'Changes'}], timeframes:[],
    indicators:[{equipment:'Unit',name:'Changes',formula,inputs}],
  }));
  screen.layers.push(layer);
  const options = Object.assign(new HmiHtmlConvertOptions(), {performanceHistory:{
    attached:true,
    sources:()=>[{source:'Archive<1>',from:100,to:300,good:21,bad:0,minimum:0,maximum:8}],
    stateChanges:()=>({entries:[2,3],pairs,gaps:0,unmapped:0}),
  }});
  return new HmiScreenToHtmlConverter().convertAsync(screen,undefined,options);
}

test('state counter sums use only named terms with observed adjacent samples', async()=>{
  const html = await render('state.run.Counter + state.idle.Counter');
  assert.match(html,/Archive&lt;1&gt;/);
  assert.match(html,/data-performance-counter-sum>[^<]* 5<\/strong>/);
  assert.match(await render('state.run.Counter'),/data-performance-counter-sum>[^<]* 3<\/strong>/);
  assert.doesNotMatch(await render('state.run.Counter',0),/data-performance-counter-sum/);
  assert.doesNotMatch(await render('other.run.Counter + state.run.Counter'),/data-performance-counter-sum/);
  assert.doesNotMatch(await render('state.run.Counter * 2'),/data-performance-counter-sum/);
});
