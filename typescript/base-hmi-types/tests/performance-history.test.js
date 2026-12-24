import test from 'node:test';
import assert from 'node:assert/strict';
import {HmiOnlineTableControl,HmiPerformanceGanttControl,HmiOcxControl,HmiLayer,HmiScreen,HmiScreenToHtmlConverter,HmiHtmlConvertOptions} from '../dist/index.js';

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

for (const Control of [HmiPerformanceGanttControl,HmiOnlineTableControl])
test(Control.name+' archive actions require configured range sources and an active provider',async()=>{
  const screen=new HmiScreen(), layer=new HmiLayer(), chart=new Control();
  layer.items.push(chart);
  screen.layers.push(layer);
  const options=new HmiHtmlConvertOptions();
  const render=()=>new HmiScreenToHtmlConverter().convertAsync(screen,undefined,options);
  options.performanceHistory={attached:false};
  assert.doesNotMatch(await render(),/data-trend-backup="24"/);
  chart.timeRanges=[{equipment:'Line',name:'Run',source:'Raw',lower:0,upper:10}];
  assert.match(await render(),/data-trend-backup="24"/);
  assert.doesNotMatch(await render(),/data-trend-backup="25"/);
  options.performanceHistory.attached=true;
  assert.match(await render(),/data-performance-range-preview/);
  assert.match(await render(),/data-trend-backup="25"/);
  options.performanceHistory=undefined;
  assert.doesNotMatch(await render(),/data-performance-range-preview/);
});

test('table raw samples require an unambiguous visible operand and preserve bad final values',async()=>{
  const screen=new HmiScreen(), layer=new HmiLayer(), table=new HmiOnlineTableControl();
  const binding={equipment:'Unit',name:'Parts',source:'Raw'};
  Object.assign(table,{numericSources:[binding],equipment:[{name:'Unit'}],operands:[{name:'Parts'}],timeframes:[{name:'Now'}]});
  layer.items.push(table);
  screen.layers.push(layer);
  const options=new HmiHtmlConvertOptions();
  const render=()=>new HmiScreenToHtmlConverter().convertAsync(screen,undefined,options);
  const row={source:'<raw>',minimum:0,maximum:12,good:8,bad:1,to:200};
  options.performanceHistory={attached:true,window:()=>({from:0,to:200}),sources:()=>[row]};
  const html=await render();
  assert.match(html,/data-performance-sample>.*?—<\/td>.*?>0<\/td>.*?&lt;raw&gt;/);
  assert.match(html,/data-trend-backup="24"/);
  table.numericSources.push(binding);
  assert.doesNotMatch(await render(),/data-performance-sample>/);
  table.numericSources.pop();
  options.performanceHistory.sources=()=>[row,row];
  assert.doesNotMatch(await render(),/data-performance-sample>/);
  options.performanceHistory.sources=()=>[row];
  table.operands[0].visible=false;
  assert.doesNotMatch(await render(),/data-performance-sample>/);
});

test('recorded outputs use only explicit bindings, visible frames and the last quality', async()=>{
  const screen = new HmiScreen(), layer = new HmiLayer();
  const control = Object.assign(new HmiOcxControl(), {
    equipment:[{name:'Unit'}], kpis:[{name:'Yield'}],
    timeframes:[{name:'Now',mode:2},{name:'Past',mode:2},{name:'Hidden',visible:false}],
    indicators:[{equipment:'Unit',name:'Yield',unit:'%',inputs:[],outputs:[{cycle:'<Cycle>',tag:'Recorded'}]}],
  });
  layer.items.push(control);
  screen.layers.push(layer);
  const options = Object.assign(new HmiHtmlConvertOptions(), {cultureLcid:1031,performanceHistory:{
    attached:true,
    window:frame=>({from:0,to:frame.name==='Now'?200:100}),
    sources:(tag,range)=>{
      assert.equal(tag,'Recorded');
      return [{source:'Archive<1>',from:10,to:range.to,latest:range.to===200?0:undefined}];
    },
  }});
  const render=()=>new HmiScreenToHtmlConverter().convertAsync(screen,undefined,options);
  const html=await render();
  assert.equal(html.match(/data-performance-result/g).length,2);
  assert.match(html,/&lt;Cycle&gt; &#183; Archive&lt;1&gt;/);
  assert.match(html,/<b>0 %<\/b>/);
  assert.match(html,/<b>Ung&#252;ltig<\/b>/);
  assert.match(html,/00:00:00.200 UTC/);
  assert.doesNotMatch(html,/Keine KPI-Ergebnisse geladen/);
  control.kpis[0].visible=false;
  assert.doesNotMatch(await render(),/data-performance-result/);
  control.kpis[0].visible=true;
  options.performanceHistory.attached=false;
  assert.doesNotMatch(await render(),/data-performance-result/);
});

test('state counter sums use only named terms with observed adjacent samples', async()=>{
  const html = await render('state.run.Counter + state.idle.Counter');
  assert.match(html,/Archive&lt;1&gt;/);
  assert.match(html,/data-performance-counter-sum>[^<]* 5<\/strong>/);
  assert.match(await render('state.run.Counter'),/data-performance-counter-sum>[^<]* 3<\/strong>/);
  assert.doesNotMatch(await render('state.run.Counter',0),/data-performance-counter-sum/);
  assert.doesNotMatch(await render('other.run.Counter + state.run.Counter'),/data-performance-counter-sum/);
  assert.doesNotMatch(await render('state.run.Counter * 2'),/data-performance-counter-sum/);
});
