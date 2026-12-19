import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HmiRectangle, HmiCircle, HmiText, HmiButton, HmiGraphicView, HmiScreen, HmiLayer,
  HmiScreenToHtmlConverter, HmiFillPattern, hmiColorFromArgb, staticProperty,
} from '../dist/index.js';

for (const Type of [HmiRectangle, HmiCircle, HmiText, HmiButton, HmiGraphicView]) {
  test(Type.name + ' bitmap honors both palette entries and explicit transparency', async () => {
    const screen = new HmiScreen();
    const layer = new HmiLayer();
    screen.layers.push(layer);
    const item = Object.assign(new Type(), {
      name: 'Sample', x: staticProperty(3), y: staticProperty(5), width: staticProperty(64), height: staticProperty(64),
      fillPattern: staticProperty(HmiFillPattern.Dots),
      backgroundColor: staticProperty(hmiColorFromArgb(255, 12, 34, 56)),
      patternColor: staticProperty(hmiColorFromArgb(255, 0, 255, 255)),
    });
    item.sourceProperties['WinCC.BitmapPatternRows'] = '7FFFFFFFFFFFFFFE';
    layer.items.push(item);
    const render = async () => {
      const html = await new HmiScreenToHtmlConverter().convertAsync(screen);
      return html.slice(html.lastIndexOf('id="Sample"')).replace(/data:image\/svg\+xml,([^)]+)/g, (_, data) => decodeURIComponent(data));
    };
    const output = await render();
    assert.ok(output.includes('M0 0h1v1h-1ZM7 7h1v1h-1Z'), output.slice(0, 750));
    assert.ok(output.includes('fill="#00FFFF"'));
    assert.ok(output.includes('#0C2238'));
    assert.ok(output.includes(Type === HmiCircle ? 'x="-3" y="-5"' : 'background-position: -3px -5px'));
    item.fillPattern = staticProperty(HmiFillPattern.Transparent);
    assert.ok(!(await render()).includes('M0 0h1v1h-1Z'));
    item.fillPattern = staticProperty(HmiFillPattern.GradientHorizontal);
    assert.ok(!(await render()).includes('radial-gradient'));
  });
}
