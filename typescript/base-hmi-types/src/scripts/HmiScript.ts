import { IHmiObject } from "../IHmiObject.js";
import { HmiMultilingualText } from "../common/HmiMultilingualText.js";
import { HmiScriptLanguage } from "../screens/base/HmiProperty.js";
import type { HmiTextScriptAction } from "./HmiAction.js";

export enum HmiScriptType {
  None = "None",
  Sub = "Sub",
  Function = "Function",
}

export class HmiScript implements IHmiObject {
  readonly parameters: HmiScriptParameter[] = [];
  lastModified?: Date;
  name?: string;
  moduleName?: string;
  comment?: HmiMultilingualText;
  language: HmiScriptLanguage = HmiScriptLanguage.Unknown;
  sourceCode?: string;
  preCode?: string;
  module?: HmiScriptModule;
  scriptType: HmiScriptType = HmiScriptType.None;
}

/** The shared code and ordered functions of an editable script module. */
export class HmiScriptModule {
  globalCode?: string;
  readonly functions: HmiTextScriptAction[] = [];
}

/** Shared code scopes for a graphical screen's events and triggers. */
export class HmiScreenScriptContext {
  eventGlobalCode?: string;
  triggerGlobalCode?: string;
}

export class HmiScriptParameter {
  name = "";
  byReference = true;
}
