import {test} from 'node:test';
import assert from 'node:assert/strict';
import {HmiCharacterScreen,HmiCharacterScreenEntry,HmiEventBinding,tagProperty} from '../dist/index.js';
test('character display fields retain positions before a live tag',()=>{
  const entry=new HmiCharacterScreenEntry();
  entry.fields.push({width:4},{width:8,format:'binary',value:tagProperty('Input')});
  const fields=JSON.parse(JSON.stringify(entry)).fields;
  assert.equal(fields[0].width,4);
  assert.equal(fields[1].value.tagName,'Input');
  assert.equal(fields[1].format,'binary');
});
test('character field actions retain source owners in the paired JSON contract',()=>{
  const screen=new HmiCharacterScreen(),binding=new HmiEventBinding();binding.eventName='SelectField';
  Object.assign(binding.sourceProperties,{NativeFieldGroupSlot:'2',NativeFieldIndex:'1'});screen.fieldEvents.push(binding);
  const json=JSON.parse(JSON.stringify(screen));assert.equal(json.fieldEvents[0].eventName,'SelectField');
  assert.equal(json.fieldEvents[0].sourceProperties.NativeFieldGroupSlot,'2');
  assert.deepEqual(new HmiCharacterScreen().fieldEvents,[]);assert.deepEqual(screen.events,[]);
});
