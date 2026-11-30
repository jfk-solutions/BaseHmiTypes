import { HmiMultilingualText } from "../../common/HmiMultilingualText.js";
import type { HmiFont } from "../../screens/base/HmiFont.js";
import { HmiPaintedScreenItemBase } from "../../screens/base/HmiPaintedScreenItemBase.js";
import { HmiPropertyKind, HmiScriptLanguage, type HmiDynamicProperty, type HmiProperty, type HmiTagProperty } from "../../screens/base/HmiProperty.js";
import type { HmiScreenBase } from "../../screens/base/HmiScreenBase.js";
import type { HmiScreenItemBase } from "../../screens/base/HmiScreenItemBase.js";
import type { HmiScreenModelBase } from "../../screens/base/HmiScreenModelBase.js";
import { HmiVisualPart, HmiVisualPartEntry } from "../../screens/base/HmiVisualDetails.js";
import { HmiAlarmControl } from "../../screens/controls/HmiAlarmControl.js";
import { HmiText } from "../../screens/shapes/HmiText.js";
import { HmiButtonBase } from "../../screens/widgets/HmiButtonBase.js";
import { HmiScaleWidgetBase } from "../../screens/widgets/HmiScaleWidgetBase.js";
import { HmiTextWidgetBase } from "../../screens/widgets/HmiTextWidgetBase.js";
import { HmiWidgetBase } from "../../screens/widgets/HmiWidgetBase.js";
import { HmiTextScriptAction } from "../../scripts/HmiAction.js";
import type { HmiEventBinding } from "../../scripts/HmiEventBinding.js";
import type { WinCcMlScreenOptions } from "./WinCcMlConverter.js";
import { windowsCultureName } from "./WinCcMlLocales.js";
import { scriptModule, withGlobalSectionMarker, writeFunctions, type NamedFunction } from "./WinCcMlScript.js";
import { screenValue, setVisualProperty, writeValueConverter } from "./WinCcMlValues.js";
import { fields, normalizeLines, section, set, writeYaml, type YamlFields } from "./WinCcMlYaml.js";

export function writeScreen(screen: HmiScreenBase, fileName: string, options: WinCcMlScreenOptions,
    reportUnsupported?: (message: string) => void): Readonly<Record<string, string>> {
  return new ScreenWriter(screen, options, reportUnsupported).write(fileName);
}

class ScreenWriter {
  private readonly functions = new Map<string, NamedFunction>();
  private readonly sharedCode = new Set<string>();
  private readonly imports = new Set<string>();
  private readonly texts = new Map<string, HmiMultilingualText>();
  private readonly fonts: { item: YamlFields; font: HmiFont }[] = [];
  private readonly converters = fields();
  private readonly languageOrder: readonly number[];

  constructor(private readonly screen: HmiScreenBase, private readonly options: WinCcMlScreenOptions,
      private readonly reportUnsupported?: (message: string) => void) {
    this.languageOrder = options.languageOrder ?? screen.languageOrder;
  }

  write(fileName: string): Readonly<Record<string, string>> {
    const { screen, options } = this;
    const target = fields({ ObjectType: "HmiScreen" });
    this.addProperty(target, "BackColor", screen.backgroundColor);
    this.addProperty(target, "Height", screen.height);
    this.addProperty(target, "Width", screen.width);
    this.applyDocumentProperties(target, screen);
    this.writeEvents(target, screen.name, screen.events);
    const layers = fields();
    for (const [index, layer] of screen.layers.entries()) {
      const items = fields();
      const order = (item: HmiScreenItemBase) =>
        (item.id === undefined ? undefined : options.itemOrder?.get(item.id)) ?? item.visualDetails?.sourceOrder ?? 2147483647;
      for (const item of [...layer.items].sort((a, b) => order(a) - order(b))) {
        const content = this.writeItem(item);
        if (content) addUnique(items, item.name, content, "screen item");
      }
      const layerFields = fields({ ObjectType: "HmiLayerPart" });
      if (items.size) layerFields.set("Items", items);
      addUnique(layers, layer.name || "Layer_" + index, layerFields, "layer");
    }

    const result: Record<string, string> = {};
    const scripts = fields();
    const triggerCode = options.triggerGlobalCode ?? screen.scriptContext?.triggerGlobalCode;
    if (triggerCode) {
      const suffix = ".screen.VirtualTriggerModule.hmi.js";
      scripts.set("VirtualTriggerModule", scriptModule(fileName + suffix));
      result[suffix] = withGlobalSectionMarker(triggerCode);
    }
    const eventCode = options.eventGlobalCode ?? screen.scriptContext?.eventGlobalCode;
    if (this.functions.size || eventCode) {
      const suffix = ".screen.VirtualEventModule.hmi.js";
      scripts.set("VirtualEventModule", scriptModule(fileName + suffix));
      let globalCode = eventCode ?? [...this.sharedCode].join("\r\n");
      if (this.imports.size) globalCode = [...this.imports].join("\r\n") + "\r\n" + globalCode;
      result[suffix] = writeFunctions(globalCode, this.functions.values(), true, eventCode != null);
    }
    if (scripts.size) target.set("ScriptModules", scripts);
    if (this.converters.size) target.set("ValueConverters", this.converters);
    target.set("Layers", layers);
    if (this.fonts.length) result[".screen.FontLibrary.hmi.yml"] = this.writeFonts();
    if (screen.name == null) throw new Error("A screen has no name.");
    result[".screen.hmi.yml"] = writeYaml(section("Screens", screen.name, target));
    if (this.texts.size) result[".screen.TextLibrary.hmi.yml"] = this.writeTexts();
    return result;
  }

  private writeItem(item: HmiScreenItemBase): YamlFields | undefined {
    if (!item.hmiObjectType.startsWith("Hmi") || item.hmiObjectType.length <= 3) {
      this.unsupported(`WinCC ML has no object type for ${item.name ?? ""} on ${this.screen.name ?? ""}.`);
      return;
    }
    const target = fields({ ObjectType: this.reportUnsupported && item instanceof HmiText ? "HmiTextItem" : item.hmiObjectType });
    if (item instanceof HmiPaintedScreenItemBase) {
      this.addProperty(target, "AlternateBackColor", item.alternateBackgroundColor);
      this.addProperty(target, "AlternateBorderColor", item.alternateBorderColor);
      this.addProperty(target, "BackColor", item.backgroundColor);
      this.addProperty(target, "BorderColor", item.borderColor);
      this.addProperty(target, "BorderWidth", item.borderWidth);
      this.addProperty(target, "ForeColor", item.foregroundColor);
    }
    if (item.enabled.staticValue === false || item.enabled.kind !== HmiPropertyKind.Static)
      this.addProperty(target, "Enabled", item.enabled);
    this.addProperty(target, "Height", item.height);
    this.addProperty(target, "Left", item.x);
    if (item instanceof HmiTextWidgetBase) {
      this.addProperty(target, "ProcessValue", item.processValue);
      this.addText(target, "Text", item.text?.staticValue);
    } else if (item instanceof HmiButtonBase || item instanceof HmiText)
      this.addText(target, "Text", item.text?.staticValue);
    else if (item instanceof HmiScaleWidgetBase)
      this.addProperty(target, "ProcessValue", item.value);
    this.addProperty(target, "TabIndex", item.tabIndex);
    this.addProperty(target, "Top", item.y);
    if (item.visible.staticValue === false || item.visible.kind !== HmiPropertyKind.Static)
      this.addProperty(target, "Visible", item.visible);
    this.addProperty(target, "Width", item.width);

    const parts = this.applyDocumentProperties(target, item);
    this.writeEvents(target, item.name, item.events);
    if (item instanceof HmiAlarmControl && !parts.has("AlarmView") && !parts.has("AlarmStatisticsView"))
      this.writeAlarmViews(target, item);
    if (parts.has("Content")) target.set("Content", this.writePart("Content", parts.get("Content")));
    const font = item instanceof HmiWidgetBase || item instanceof HmiText ? item.font : undefined;
    const fontOmitted = item.visualDetails?.properties.Font === null ||
      (item.id !== undefined && this.options.documentProperties?.get(item.id)?.Font === null);
    if (!fontOmitted && font?.name?.staticValue != null && (font.size?.staticValue ?? 0) > 0) {
      target.set("Font", "");
      this.fonts.push({ item: target, font });
    }
    for (const [name, part] of parts)
      if (name !== "Content") target.set(name, this.writePart(name, part));
    return target;
  }

  private applyDocumentProperties(target: YamlFields, model: HmiScreenModelBase): YamlFields {
    const parts = fields();
    const details = model.visualDetails;
    if (details) {
      if (details.sourceTypeName != null) target.set("ObjectType", visualType(details.sourceTypeName));
      for (const [name, value] of Object.entries(details.properties)) {
        if (value instanceof HmiVisualPart || isPartList(value)) parts.set(name, value);
        else if (value == null) target.delete(name);
        else setVisualProperty(target, name, value, false);
      }
    }
    const source = model.id === undefined ? undefined : this.options.documentProperties?.get(model.id);
    if (source) {
      for (const [name, value] of Object.entries(source)) {
        if (isRecord(value) || value instanceof Map) parts.set(name, value);
        else {
          const separator = name.indexOf(" AS ");
          if (separator > 0) target.delete(name.slice(0, separator));
          if (value == null) target.delete(name);
          else target.set(name, value);
        }
      }
    } else if (!details) return parts;
    const rank = (name: string) => name === "ObjectType" ? 0 : name === "Dynamics" ? 2 : 1;
    const ordered = [...target].sort(([a], [b]) => rank(a) - rank(b) || ordinal(a, b));
    target.clear();
    for (const [name, value] of ordered) target.set(name, value);
    return parts;
  }

  private writePart(property: string, part: unknown): unknown {
    if (part instanceof HmiVisualPart) {
      const target = fields({ ObjectType: visualType(part.typeName) });
      for (const [name, value] of Object.entries(part.properties)) {
        if (value instanceof HmiMultilingualText) this.addText(target, name, value);
        else if (value instanceof HmiVisualPart || isPartList(value)) target.set(name, this.writePart(name, value));
        else if (value != null) setVisualProperty(target, name, value, true);
      }
      return target;
    }
    if (isPartList(part)) {
      const collection = fields();
      const prefix = property === "Columns" ? "Column" : property === "Thresholds" ? "Threshold" : property;
      for (const entry of part) {
        let name = entry.name ?? prefix + "_" + collection.size;
        if (entry.isDefault && property === "Thresholds") name += "_1";
        collection.set(uniqueName(collection, name), this.writePart(property, entry.part));
      }
      return collection;
    }
    const entries = part instanceof Map ? part : isRecord(part) ? Object.entries(part) : undefined;
    if (entries === undefined) return part;
    const target = fields();
    for (const [name, value] of entries) {
      if (value instanceof HmiMultilingualText) this.addText(target, name, value);
      else target.set(name, this.writePart(name, value));
    }
    return target;
  }

  private writeAlarmViews(target: YamlFields, alarm: HmiAlarmControl): void {
    for (const group of [...alarm.columnSets].sort((a, b) => ordinal(a.name ?? "", b.name ?? ""))) {
      const statistics = group.name === "AlarmStatisticsView";
      if ((!statistics && group.name !== "AlarmView") || !group.columns.length) continue;
      const columns = fields();
      for (const column of group.columns) {
        const name = column.sourceType ?? "Column_" + columns.size;
        const content = fields({ ObjectType: statistics ? "HmiAlarmStatisticColumnPart" : "HmiAlarmColumnPart" });
        set(content, "Visible", screenValue(column.visible?.staticValue));
        set(content, "Width", column.width?.staticValue);
        const header = fields({ ObjectType: "HmiDataGridColumnHeaderPart" });
        this.addText(header, "Text", column.headerText);
        if (header.size > 1) content.set("Header", header);
        columns.set(uniqueName(columns, name), content);
      }
      target.set(group.name!, fields({ ObjectType: "HmiDataGridViewPart", Columns: columns }));
    }
  }

  private writeEvents(target: YamlFields, owner: string | undefined, bindings: readonly HmiEventBinding[]): void {
    const events = fields();
    for (const binding of bindings) {
      const action = binding.action;
      if (!action) continue;
      if (!(action instanceof HmiTextScriptAction) || action.language !== HmiScriptLanguage.JavaScript || binding.propertyName) {
        this.unsupported(`WinCC ML export does not support event ${binding.eventName} on ${owner ?? ""}.`);
        continue;
      }
      let stem = (owner ?? "") + "_On" + binding.eventName;
      stem = stem.replace(/[\uD800-\uDFFF]/g, "_").replace(/[^\p{L}\p{Nd}_$]/gu, "_");
      if (/^\p{Nd}/u.test(stem)) stem = "_" + stem;
      const name = uniqueName(this.functions, stem);
      const global = action.globalDefinitionAreaScriptCode;
      const fromFunctionList = binding.sourceProperties.ESOrigin === "FunctionList" || global?.includes("// [FunctionListModule]") === true;
      this.functions.set(name, { name, action, fromFunctionList });
      if (global) {
        if (fromFunctionList) {
          for (const line of normalizeLines(global).split("\r\n"))
            if (line.startsWith("import ")) this.imports.add(line);
        } else this.sharedCode.add(global);
      }
      const handler = fields({ ObjectType: "HmiScriptEventHandler", EventName: binding.eventName, Type: "Script", Script: "VirtualEventModule." + name });
      if (fromFunctionList) handler.set("ESOrigin", "FunctionList");
      events.set("EventHandler_" + events.size, handler);
    }
    if (events.size) target.set("EventHandlers", events);
  }

  private addProperty<T>(target: YamlFields, name: string, value?: HmiProperty<T>): void {
    if (!value || value.kind === HmiPropertyKind.Default) return;
    if (value.kind === HmiPropertyKind.Static) {
      set(target, name, screenValue(value.staticValue));
      return;
    }
    const settings = (value as HmiDynamicProperty<T>).bindingSettings;
    const tag = settings?.tagName ?? (value.kind === HmiPropertyKind.Tag ? (value as HmiTagProperty<T>).tagName : undefined);
    if (!tag || settings?.resourceList != null) {
      this.unsupported(`WinCC ML export does not support the ${value.kind} binding for ${name} on ${this.screen.name ?? ""}.`);
      return;
    }
    const property = settings?.propertyName ?? name;
    const binding = fields({
      ObjectType: "HmiTagDynamic", Tag: tag, Indirect: settings?.useIndirectAddressing ? "True" : "False",
      Direction: settings?.readOnly === false ? "biDirectional" : settings?.readOnly ? "toTag" : "toProperty",
    });
    if (settings?.valueConverter) {
      const converterName = this.converters.size ? "ValueConverter_" + this.converters.size : "ValueConverter";
      try {
        this.converters.set(converterName, writeValueConverter(settings.valueConverter, property));
      } catch (error) {
        if (!this.reportUnsupported || !(error instanceof Error)) throw error;
        this.reportUnsupported(error.message);
        return;
      }
      binding.set("ValueConverter", converterName);
    }
    binding.set("Property", property);
    const dynamics = (target.get("Dynamics") as YamlFields | undefined) ?? fields();
    addUnique(dynamics, property, binding, "dynamized property");
    target.set("Dynamics", dynamics);
  }

  private addText(target: YamlFields, property: string, text?: HmiMultilingualText): void {
    if (!text || ![...text.texts.values()].some(value => value.length > 0)) return;
    const name = "Text_" + (this.texts.size + 1);
    this.texts.set(name, text);
    addUnique(target, property, "TextLibrary." + name, "text property");
  }

  private writeTexts(): string {
    const ids = this.languageOrder.length ? this.languageOrder : [...this.texts.values()].flatMap(text => [...text.texts.keys()]);
    const locales = new Map(ids.map(id => {
      const locale = id > 0 ? windowsCultureName(id) : "en-US";
      return [locale, id > 0 ? id : 1033] as const;
    }));
    const entries = new Map([...this.texts].map(([name, value]) => [name, fields({
      ObjectType: "HmiText",
      Text: [...locales].map(([locale, id]) => value.texts.get(id) ?? (locale === "en-US" ? value.texts.get(-1) : undefined) ?? ""),
    })]));
    return this.writeLibrary("TextLibraries", "TextLibrary", "HmiTextLibrary", "Text", [...locales.keys()], entries);
  }

  private writeFonts(): string {
    const ids = this.languageOrder.length ? this.languageOrder : this.fonts.flatMap(({ font }) => [...font.localizedFonts.keys()]);
    const locales = [...new Set(ids.filter(id => id > 0))];
    if (!locales.length) locales.push(1033);
    const descriptions = new Map<string, string>();
    const entries = fields();
    for (const { item, font } of this.fonts) {
      const values = locales.map(id => fontDescription(font.getForCulture(id)));
      const key = values.join("\n");
      let name = descriptions.get(key);
      if (name === undefined) {
        name = "Font_" + (entries.size + 1);
        descriptions.set(key, name);
        entries.set(name, fields({ ObjectType: "HmiFont", FontDescription: values }));
      }
      item.set("Font", fields({ ObjectType: "HmiFontPart", Description: "FontLibrary." + name }));
    }
    return this.writeLibrary("FontDescLibraries", "FontLibrary", "HmiFontDescLibrary", "Font", locales.map(windowsCultureName), entries);
  }

  private writeLibrary(sectionName: string, name: string, objectType: string, type: string, languages: string[], entries: YamlFields): string {
    return writeYaml(section(sectionName, name, fields({ ObjectType: objectType, Type: type, Languages: languages, DefaultLanguage: languages[0], Entries: entries })));
  }

  private unsupported(message: string): void {
    if (!this.reportUnsupported) throw new Error(message);
    this.reportUnsupported(message);
  }
}

function fontDescription(font: HmiFont): string {
  return [font.name?.staticValue, font.size?.staticValue,
    Number(font.italic?.staticValue === true), Number(font.underline?.staticValue === true),
    Number(font.strikethrough?.staticValue === true), font.weight?.staticValue ?? (font.bold?.staticValue ? 700 : 400)].join(";");
}

function addUnique(target: YamlFields, name: string | undefined, value: unknown, kind: string): void {
  if (name === undefined) throw new Error(`A ${kind} has no name.`);
  if (target.has(name)) throw new Error(`Duplicate ${kind} name ${name}.`);
  target.set(name, value);
}

function uniqueName(collection: ReadonlyMap<string, unknown>, stem: string): string {
  let name = stem;
  for (let index = 1; collection.has(name); index++) name = stem + "_" + index;
  return name;
}

function visualType(name: string): string {
  return name === "HmiText" ? "HmiTextItem" : name;
}

function ordinal(a: string, b: string): number {
  return a === b ? 0 : a < b ? -1 : 1;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}

function isPartList(value: unknown): value is HmiVisualPartEntry[] {
  return Array.isArray(value) && value.every(entry => entry instanceof HmiVisualPartEntry);
}
