import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import {
  HmiButton, HmiCharacterScreen, HmiEventBinding, HmiFont, HmiLayer, HmiMultilingualText,
  HmiScreen, HmiScreenScriptContext, HmiScript, HmiScriptLanguage, HmiScriptModule,
  HmiTag, HmiTagTable, HmiText, HmiTextScriptAction, HmiUnifiedEngineeringValue,
  HmiValueConverterKind, HmiVisualDetails, HmiVisualPart, HmiVisualResourceKind,
  HmiVisualResourceReference, WinCcMlConverter, staticProperty, tagProperty,
} from "../dist/index.js";

const expected = JSON.parse(await readFile(new URL("./fixtures/wincc-ml-csharp.json", import.meta.url), "utf8"));

test("structure YAML preserves null-like strings and whitespace like YamlDotNet", async () => {
  const fixture = new URL("../../../tests/BaseHmiTypes.Tests/Fixtures/wincc-ml-yaml.json", import.meta.url);
  const { name, members, expected } = JSON.parse(await readFile(fixture, "utf8"));
  assert.equal(WinCcMlConverter.writeType(name, Object.entries(members)), expected);
});

test("WinCC ML screen, tag, type, and script documents match the C# writer", () => {
  const screen = Object.assign(new HmiScreen(), {
    name: "Overview", width: staticProperty(400), height: staticProperty(200),
    scriptContext: Object.assign(new HmiScreenScriptContext(), {
      eventGlobalCode: "let ready = false;\n", triggerGlobalCode: "let cycle = 1;\n",
    }),
  });
  screen.languageOrder.push(1031, 1033, 1048);
  const caption = HmiMultilingualText.fromText("Start: motor #1", 1033);
  caption.texts.set(1031, " Starten\nMotor\n");
  caption.texts.set(1048, "Pornește #1");
  const button = Object.assign(new HmiButton(), {
    id: "start", name: "Start", x: staticProperty(15), y: staticProperty(20),
    width: staticProperty(100), height: staticProperty(50), text: staticProperty(caption),
    backgroundColor: tagProperty("Speed"),
    font: Object.assign(new HmiFont(), { name: staticProperty("Sample Sans"), size: staticProperty(12), bold: staticProperty(true) }),
    visualDetails: Object.assign(new HmiVisualDetails(), { sourceOrder: 0 }),
  });
  button.font.localizedFonts.set(1031, Object.assign(new HmiFont(), { italic: staticProperty(true) }));
  button.backgroundColor.bindingSettings = {
    propertyName: "BackColor",
    valueConverter: {
      kind: HmiValueConverterKind.Range, language: HmiScriptLanguage.Unknown, parameters: {},
      defaultValue: new HmiUnifiedEngineeringValue("reference", undefined, "Palette.Ready"),
      mappingTable: { conditionType: "Range", entries: [{
        rangeType: "Range", from: 0, fromType: "UInt", to: 18446744073709551615n, toType: "ULInt",
        value: { alpha: 255, red: 0, green: 128, blue: 0 },
        alternateValue: { alpha: 255, red: 255, green: 0, blue: 0 }, flashing: true, flashingRate: "Fast",
      }] },
    },
  };
  button.visualDetails.properties.AlternateBackColor = new HmiVisualResourceReference(HmiVisualResourceKind.PaletteColor, "Palette", "Ready");
  const padding = new HmiVisualPart("HmiPaddingPart");
  padding.properties.Left = 8;
  button.visualDetails.properties.Padding = padding;
  const click = action(undefined, "\n  return ready;");
  click.parameterNames.push("item");
  button.events.push(Object.assign(new HmiEventBinding(), { eventName: "Tapped", action: click }));
  const layer = Object.assign(new HmiLayer(), { name: "Controls" });
  layer.items.push(Object.assign(new HmiButton(), { name: "Second" }), button);
  screen.layers.push(layer);

  const table = new HmiTagTable();
  table.tags.push(...[
    { name: "Enable", dataType: "Bool", scope: "Session", initialValue: "0", externalReferenceCount: 1 },
    { name: "Drive", structureType: "DriveType", comment: "" },
    { name: "Drive.Speed", dataType: "Int", externalReferenceCount: 1, minimumValue: 10, lower1: "15" },
    { name: "Drive.Enabled", dataType: "Bool" },
    { name: "Array", dataType: "Int", elementCount: 2 },
    { name: "Array[0]", dataType: "Int" },
    { name: "Array[1]", dataType: "Int" },
  ].map(properties => Object.assign(new HmiTag(), properties)));

  const script = Object.assign(new HmiScript(), {
    name: "Control", language: HmiScriptLanguage.JavaScript,
    module: Object.assign(new HmiScriptModule(), { globalCode: "let enabled = false;\n" }),
  });
  script.module.functions.push(action("ReadState", "\n  return enabled;"));
  const structure = { structureTypeName: "DriveType", members: [["Speed", "Int"], ["Ready", "Bool"], ["Missing", null]] };

  assert.deepEqual(WinCcMlConverter.writeObject(screen, "Overview"), expected.screen);
  assert.deepEqual(WinCcMlConverter.writeTags(table), expected.tags);
  assert.deepEqual(WinCcMlConverter.writeObject(script, "Control"), expected.script);
  assert.deepEqual(WinCcMlConverter.writeObject(structure, "DriveType"), expected.type);
});

test("legacy screen migration reports unsupported events and keeps supported screen content", () => {
  const screen = Object.assign(new HmiScreen(), { name: "Overview", sourceFormat: "WinCC flexible" });
  const title = Object.assign(new HmiText(), { name: "Title", text: staticProperty(HmiMultilingualText.fromText("Production")) });
  const button = Object.assign(new HmiButton(), { name: "Start", visible: tagProperty("Ready") });
  const click = Object.assign(action(undefined, "StartMotor"), { language: HmiScriptLanguage.VBScript });
  button.events.push(Object.assign(new HmiEventBinding(), { eventName: "Click", action: click }));
  const layer = new HmiLayer();
  layer.items.push(title, button);
  screen.layers.push(layer);
  const diagnostics = [];

  const files = WinCcMlConverter.writeObject(screen, "Overview", message => diagnostics.push(message));
  assert.match(files[".screen.hmi.yml"], /ObjectType: HmiTextItem/);
  assert.match(files[".screen.hmi.yml"], /Tag: Ready/);
  assert.match(files[".screen.TextLibrary.hmi.yml"], /Production/);
  assert.equal(files[".screen.VirtualEventModule.hmi.js"], undefined);
  assert.deepEqual(diagnostics, ["WinCC ML export does not support event Click on Start."]);
  assert.throws(() => WinCcMlConverter.writeScreen(screen, "Overview"), /event Click on Start/);
  assert.deepEqual(WinCcMlConverter.writeObject(new HmiCharacterScreen(), "Character"), {});
});

function action(functionName, sourceCode) {
  return Object.assign(new HmiTextScriptAction(), { language: HmiScriptLanguage.JavaScript, functionName, sourceCode, async: true });
}
