import type { HmiMappingNumericType, HmiPropertyBindingSettings, HmiValueMappingTable } from "./HmiPropertyBindingSettings.js";
export enum HmiPropertyKind {
  Static = "Static",
  Default = "Default",
  Tag = "Tag",
  FaceplateInterface = "FaceplateInterface",
  Script = "Script",
  Expression = "Expression",
  Blink = "Blink",
}

export enum HmiScriptLanguage {
  Unknown = "Unknown",
  C = "C",
  VBScript = "VBScript",
  JavaScript = "JavaScript",
  StructuredText = "StructuredText",
}

export enum HmiBlinkCondition {
  Always = "Always",
  WhenTrue = "WhenTrue",
  WhenFalse = "WhenFalse",
}

export enum HmiBlinkRate {
  Default = "Default",
  Slow = "Slow",
  Medium = "Medium",
  Fast = "Fast",
}

export enum HmiTriggerKind {
  Tag = "Tag",
  Cycle = "Cycle",
  Event = "Event",
  Calendar = "Calendar",
  Alarm = "Alarm",
  Script = "Script",
}

export enum HmiTagTriggerMode {
  ValueChange = "ValueChange",
  RisingEdge = "RisingEdge",
  FallingEdge = "FallingEdge",
}

export enum HmiValueConverterKind {
  Unknown = "Unknown",
  Linear = "Linear",
  Range = "Range",
  Expression = "Expression",
  Script = "Script",
  TextList = "TextList",
  GraphicList = "GraphicList",
}

export interface HmiProperty<T> {
  readonly kind: HmiPropertyKind;
  staticValue?: T;
}

export interface HmiDynamicProperty<T> extends HmiProperty<T> {
  bindingSettings?: HmiPropertyBindingSettings;
  triggers: HmiTrigger[];
}

export interface HmiTrigger {
  readonly kind: HmiTriggerKind;
  name?: string;
}

export enum HmiScriptTriggerType {
  Disabled = "Disabled",
  T1s = "T1s",
  T2s = "T2s",
  CustomCycle = "CustomCycle",
  Tags = "Tags",
  T5s = "T5s",
  AutomaticTags = "AutomaticTags",
  T10s = "T10s",
  T100ms = "T100ms",
  T250ms = "T250ms",
  T500ms = "T500ms",
}

/** Exact Unified script scheduling, including automatic tag discovery. */
export interface HmiScriptTrigger extends HmiTrigger {
  readonly kind: HmiTriggerKind.Script;
  type: HmiScriptTriggerType;
  customDuration: string;
  tagNames: string[];
}

export interface HmiTagTrigger extends HmiTrigger {
  readonly kind: HmiTriggerKind.Tag;
  tagNames: string[];
  mode: HmiTagTriggerMode;
}

export interface HmiCycleTrigger extends HmiTrigger {
  readonly kind: HmiTriggerKind.Cycle;
  cycleName?: string;
  cycleTime?: number;
  cycleUnit?: string;
}

export interface HmiEventTrigger extends HmiTrigger {
  readonly kind: HmiTriggerKind.Event;
  eventName?: string;
}

export interface HmiValueConverter {
  /** Ordered conditions and values for preview, editing and export. */
  mappingTable?: HmiValueMappingTable;
  /** The typed default value associated with the exact mapping. */
  defaultValue?: unknown;
  defaultValueType?: HmiMappingNumericType;
  kind: HmiValueConverterKind;
  name?: string;
  expression?: string;
  language: HmiScriptLanguage;
  script?: string;
  /** Linear: inputMinimum/inputMaximum/outputMinimum/outputMaximum, optional clamp.
   * Range: bitPosition or bitSelection (single, lowest, highest), optional defaultValue.
   * TextList/GraphicList: listName; uses the list's own range and bit policy. */
  parameters: Record<string, unknown>;
}

export interface HmiStaticProperty<T> extends HmiProperty<T> {
  readonly kind: HmiPropertyKind.Static;
}

export interface HmiDefaultProperty<T> extends HmiProperty<T> {
  readonly kind: HmiPropertyKind.Default;
  profileName?: string;
  propertyName?: string;
  /** Native style alternatives; explicit and dynamic properties have no style values. */
  styleValues?: Record<string, T>;
}

export interface HmiTagProperty<T> extends HmiDynamicProperty<T> {
  readonly kind: HmiPropertyKind.Tag;
  /** Decode a Classic numeric color tag as Windows COLORREF. */
  resultColorRef?: boolean;
  tagName?: string;
  /** Metadata property selected from the tag instead of its runtime value. */
  propertyName?: string;
}

export interface HmiFaceplateInterfaceProperty<T> extends HmiProperty<T> {
  readonly kind: HmiPropertyKind.FaceplateInterface;
  interfaceName?: string;
  /** Optional value mapping applied after the instance supplies its input. */
  valueConverter?: HmiValueConverter;
}

export interface HmiScriptProperty<T> extends HmiDynamicProperty<T> {
  /** Interpret a numeric return value as a Windows COLORREF. */
  resultColorRef?: boolean;
  async?: boolean;
  /** A property function evaluated with the value and quality of a single tag. */
  tagInput?: { name: string; result: "ColorRef" | "Boolean" | "Number" | "String" | "Text" };
  globalDefinitionAreaScriptCode?: string;
  /** Optional callable signature; script is the editable body. */
  functionName?: string;
  parameterNames?: string[];
  readonly kind: HmiPropertyKind.Script;
  language: HmiScriptLanguage;
  script?: string;
}

export interface HmiExpressionProperty<T> extends HmiDynamicProperty<T> {
  readonly kind: HmiPropertyKind.Expression;
  expression?: string;
  converters: HmiValueConverter[];
}

export interface HmiBlinkProperty<T> extends HmiProperty<T> {
  /** Independent base value used while flashing is disabled. */
  inactiveValue?: HmiProperty<T>;
  /** Dynamic enable and on-phase values, evaluated on their own triggers. */
  conditionSource?: HmiProperty<boolean>;
  blinkSource?: HmiProperty<T>;
  offSource?: HmiProperty<T>;
  readonly kind: HmiPropertyKind.Blink;
  blinkValue?: T;
  condition: HmiBlinkCondition;
  rate: HmiBlinkRate;
  conditionTagName?: string;
}

export function staticProperty<T>(value?: T): HmiStaticProperty<T> {
  return { kind: HmiPropertyKind.Static, staticValue: value };
}

export function defaultProperty<T>(value?: T, profileName?: string, propertyName?: string): HmiDefaultProperty<T> {
  return { kind: HmiPropertyKind.Default, staticValue: value, profileName, propertyName };
}

export function tagProperty<T>(tagName: string, fallbackValue?: T, propertyName?: string): HmiTagProperty<T> {
  return { kind: HmiPropertyKind.Tag, tagName, propertyName, staticValue: fallbackValue, triggers: [] };
}

export function faceplateInterfaceProperty<T>(
  interfaceName: string,
  fallbackValue?: T,
): HmiFaceplateInterfaceProperty<T> {
  return { kind: HmiPropertyKind.FaceplateInterface, interfaceName, staticValue: fallbackValue };
}

export function scriptProperty<T>(
  script: string,
  language: HmiScriptLanguage,
  fallbackValue?: T,
): HmiScriptProperty<T> {
  return { kind: HmiPropertyKind.Script, language, script, staticValue: fallbackValue, triggers: [] };
}

export function expressionProperty<T>(expression: string, fallbackValue?: T): HmiExpressionProperty<T> {
  return { kind: HmiPropertyKind.Expression, expression, staticValue: fallbackValue, triggers: [], converters: [] };
}

export function blinkProperty<T>(
  staticValue?: T,
  blinkValue?: T,
  rate: HmiBlinkRate = HmiBlinkRate.Default,
  condition: HmiBlinkCondition = HmiBlinkCondition.Always,
  conditionTagName?: string,
): HmiBlinkProperty<T> {
  return { kind: HmiPropertyKind.Blink, staticValue, blinkValue, rate, condition, conditionTagName };
}

export function getStaticValue<T>(property?: HmiProperty<T>): T | undefined {
  return property?.staticValue;
}

export function getStaticValueOrDefault<T>(property: HmiProperty<T> | undefined, defaultValue: T): T {
  return property?.staticValue ?? defaultValue;
}

export class HmiPropertyExtensions {
  static getStaticValue<T>(property?: HmiProperty<T>): T | undefined {
    return getStaticValue(property);
  }

  static getStaticValueOrDefault<T>(property: HmiProperty<T> | undefined, defaultValue: T): T {
    return getStaticValueOrDefault(property, defaultValue);
  }
}
