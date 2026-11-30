import type { HmiColor } from "../../screens/base/HmiColor.js";
import type { HmiValueConverter } from "../../screens/base/HmiProperty.js";
import { HmiUnifiedEngineeringValue } from "../../screens/base/HmiUnifiedEngineeringObject.js";
import { HmiVisualResourceKind, HmiVisualResourceReference } from "../../screens/base/HmiVisualDetails.js";
import { fields, set, YamlSingle, type YamlFields } from "./WinCcMlYaml.js";

export function writeValueConverter(converter: HmiValueConverter, property: string): YamlFields {
  const table = converter.mappingTable;
  const result = fields({ ObjectType: "HmiValueConverter" });
  if (table?.conditionType == null || table.conditionType === "None") {
    result.set("ConditionType", "Undefined");
    return result;
  }
  if (table.conditionType !== "Range")
    throw new Error(`WinCC ML export does not support the ${table.conditionType} converter on ${property}.`);
  result.set("ConditionType", table.conditionType);
  addValue(result, "Default", converter.defaultValue, converter.defaultValueType);
  const entries = fields();
  for (const entry of table.entries) {
    if (entry.rangeType == null) continue;
    const content = fields({ ObjectType: "HmiRangeValueConverterEntry", RangeType: entry.rangeType });
    addValue(content, "From", entry.from, entry.fromType);
    addValue(content, "To", entry.to, entry.toType);
    addValue(content, "Value", entry.value, entry.valueType);
    const color = isColor(entry.value) || (entry.value instanceof HmiUnifiedEngineeringValue && entry.value.kind === "reference");
    set(content, "Flashing", screenValue(entry.flashing ?? (color ? false : undefined)));
    addValue(content, "AlternateValue", entry.alternateValue ?? (color ? { alpha: 255, red: 255, green: 0, blue: 0 } : undefined), entry.alternateValueType);
    set(content, "Rate", entry.flashingRate ?? (color ? "Medium" : undefined));
    entries.set("Entry_" + entries.size, content);
  }
  if (entries.size) result.set("Entries", entries);
  return result;
}

function addValue(target: YamlFields, name: string, value: unknown, numericType?: string): void {
  if (value instanceof HmiUnifiedEngineeringValue && value.kind === "reference" && typeof value.value === "string") {
    set(target, name + " AS Ref", value.value);
    return;
  }
  const type = typeof value === "boolean" ? "Bool"
    : typeof value === "string" ? "String"
    : typeof value === "number" ? numericType ?? (Number.isInteger(value) && value >= -2147483648 && value <= 2147483647 ? "DInt" : "LReal")
    : typeof value === "bigint" ? numericType ?? (value < 0n ? "LInt" : "ULInt")
    : isColor(value) ? "Color" : undefined;
  if (type) {
    const output = type === "Real" && typeof value === "number" ? new YamlSingle(value) : screenValue(value);
    set(target, name + " AS " + type, isColor(value) && output === "0xFFFF0000" ? "Red" : output);
  }
}

export function screenValue(value: unknown): unknown {
  if (typeof value === "boolean") return value ? "True" : "False";
  if (!isColor(value)) return value;
  return "0x" + [value.alpha, value.red, value.green, value.blue]
    .map(channel => channel.toString(16).toUpperCase().padStart(2, "0")).join("");
}

export function setVisualProperty(target: YamlFields, name: string, value: unknown, symbolicColors: boolean): void {
  if (value instanceof HmiVisualResourceReference) {
    if (value.kind === HmiVisualResourceKind.PaletteColor) {
      target.delete(name);
      name += " AS Ref";
    }
    target.set(name, value.collectionName + "." + value.name);
    return;
  }
  const primitive = screenValue(value);
  target.set(name, isColor(value) && !symbolicColors && primitive === "0x00000000" ? "Black 0%"
    : isColor(value) && symbolicColors && primitive === "0xFFFFFFFF" ? "White" : primitive);
}

function isColor(value: unknown): value is HmiColor {
  if (value == null || typeof value !== "object") return false;
  const color = value as Partial<HmiColor>;
  return [color.alpha, color.red, color.green, color.blue]
    .every(channel => typeof channel === "number" && Number.isInteger(channel) && channel >= 0 && channel <= 255);
}
