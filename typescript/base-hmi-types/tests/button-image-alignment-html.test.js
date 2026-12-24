import assert from "node:assert/strict";
import test from "node:test";
import {HmiButton,HmiButtonType,HmiHorizontalAlignment,HmiVerticalAlignment,HmiImageSourceKind,HmiLayer,HmiScreen,HmiScreenToHtmlConverter,HmiMultilingualText,staticProperty,tagProperty} from "../dist/index.js";
const xs=[HmiHorizontalAlignment.Left,HmiHorizontalAlignment.Center,HmiHorizontalAlignment.Right,HmiHorizontalAlignment.Stretch],ys=[HmiVerticalAlignment.Top,HmiVerticalAlignment.Center,HmiVerticalAlignment.Bottom,HmiVerticalAlignment.Stretch];
for(const [xi,x] of xs.entries())for(const [yi,y] of ys.entries())for(const tagged of [false,true]){
  test(`HTML exports independent image axes (${x}, ${y}, ${tagged})`,async()=>{
    const b=new HmiButton();Object.assign(b,{name:"Aligned",image:staticProperty({uri:"picture.svg",kind:HmiImageSourceKind.Uri}),text:staticProperty(HmiMultilingualText.fromText("Start")),mode:staticProperty(HmiButtonType.GraphicAndText),imageHorizontalAlignment:tagged?tagProperty("Button.X",x):staticProperty(x),imageVerticalAlignment:tagged?tagProperty("Button.Y",y):staticProperty(y)});
    const screen=new HmiScreen(),layer=new HmiLayer();layer.items.push(b);screen.layers.push(layer);
    const content=(await new HmiScreenToHtmlConverter().convertAsync(screen)).match(/<button id="Aligned"[^>]*>(.*?)<\/button>/u)?.[1]??"",names=["start","center","end","stretch"];
    assert.ok(content.includes('data-image-horizontal="'+names[xi]+'"'));assert.ok(content.includes('data-image-vertical="'+names[yi]+'"'));assert.ok(content.includes("justify-items: "+names[xi]+";align-items: "+names[yi]+";"));assert.ok(content.includes("picture.svg"));assert.ok(content.includes("Start"));
  });
}

test("aligned inline vectors fit the button unless an explicit stretch mode overrides sizing", async () => {
  const button = Object.assign(new HmiButton(), {
    name: "Icon", mode: staticProperty(HmiButtonType.GraphicAndText),
    imageHorizontalAlignment: staticProperty(HmiHorizontalAlignment.Center),
    imageVerticalAlignment: staticProperty(HmiVerticalAlignment.Center),
    text: staticProperty(HmiMultilingualText.fromText("Start")),
  });
  const screen = new HmiScreen(), layer = new HmiLayer();
  layer.items.push(button);
  screen.layers.push(layer);
  async function render(uri) {
    button.image = staticProperty({uri, kind: HmiImageSourceKind.Uri});
    const html = await new HmiScreenToHtmlConverter().convertAsync(screen);
    return html.match(/<button id="Icon"[^>]*>.*?(<img [^>]+>)/u)?.[1] ?? "";
  }
  const svg = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="770" height="464"/>');
  assert.match(await render(svg), /max-width: 100%; max-height: 100%; object-fit: contain/);
  assert.match(await render("picture.png"), /width: auto; height: auto; display: block; object-fit: fill/);
  button.graphicStretchMode = staticProperty(0);
  assert.match(await render(svg), /object-fit: none/);
});
