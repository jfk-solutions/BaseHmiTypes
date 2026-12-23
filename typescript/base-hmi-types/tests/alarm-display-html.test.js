import test from 'node:test';
import { withoutRuntimeScripts } from "./html-test-markup.js";
import assert from 'node:assert/strict';
import {HmiAlarmControl,HmiAlarmLineControl,HmiAlarmColumn,HmiAlarmColumnType,HmiScreen,HmiLayer,HmiScreenToHtmlConverter,staticProperty} from '../dist/index.js';
test('only configured native help is routed to control help',async()=>{
 const screen=new HmiScreen(),layer=new HmiLayer(),table=new HmiAlarmControl();
 screen.layers.push(layer);layer.items.push(table);
 table.showToolbar=staticProperty(true);
 table.toolbarButtons.push({type:'Unknown',controlId:1,sourceType:'ShowHelp'},
   {type:'Unknown',customActionId:1,sourceType:'ShowHelp'});
 const html=withoutRuntimeScripts(await new HmiScreenToHtmlConverter().convertAsync(screen));
 assert.equal(html.match(/data-control-help="true"/g)?.length,1);
});
test('static alarm markup emits reusable web components and configured cell templates',async()=>{
 const screen=new HmiScreen(),layer=new HmiLayer(),table=new HmiAlarmControl(),line=new HmiAlarmLineControl();screen.layers.push(layer);layer.items.push(table,line);table.showHeader=staticProperty(false);table.columnDefinitions.push(Object.assign(new HmiAlarmColumn(),{type:HmiAlarmColumnType.Message}));
 const document = await new HmiScreenToHtmlConverter().convertAsync(screen);
 const html = withoutRuntimeScripts(document);
 assert.ok(html.includes('<hmi-alarm-control'));assert.ok(html.includes('<hmi-alarm-line-control'));assert.ok(!html.includes('<thead>'));assert.ok(html.includes('<template data-hmi-alarm-row>'));assert.ok(html.includes('data-column-type="Message"'));
 assert.ok(document.includes('hmi-alarm-action'));
});
