import test from 'node:test';
import assert from 'node:assert/strict';
import {HmiButton, HmiFont, HmiScreen, HmiLayer, HmiScreenToHtmlConverter, staticProperty} from '../dist/index.js';

test('Embed one offline icon font only on screens that use it', async () => {
  const screen = new HmiScreen(), layer = new HmiLayer(), converter = new HmiScreenToHtmlConverter();
  screen.layers.push(layer);
  const font = Object.assign(new HmiFont(), {name: staticProperty("Arial")});
  layer.items.push(Object.assign(new HmiButton(), {font}), Object.assign(new HmiButton(), {font}));
  assert.ok(!(await converter.convertAsync(screen)).includes('data:font/woff2'));
  font.name = staticProperty("FontAwesome");
  const html = await converter.convertAsync(screen);
  assert.equal(html.split("data:font/woff2;base64,d09GM").length, 2);
  assert.ok(html.includes('SIL OPEN FONT LICENSE'));
});
