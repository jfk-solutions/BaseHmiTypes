import type { IHmiObject } from "../../IHmiObject.js";
import type { HmiScreenBase } from "../../screens/base/HmiScreenBase.js";
import { HmiCharacterScreen } from "../../screens/screen/HmiCharacterScreen.js";
import { HmiScreen } from "../../screens/screen/HmiScreen.js";
import type { HmiTextScriptAction } from "../../scripts/HmiAction.js";
import { HmiScript } from "../../scripts/HmiScript.js";
import { HmiTagTable } from "../../tags/HmiTagTable.js";
import type { IHmiStructureDefinition } from "../../tags/IHmiStructureDefinition.js";
import { writeScreen } from "./WinCcMlScreen.js";
import { writeScript } from "./WinCcMlScript.js";
import { writeTags, writeType } from "./WinCcMlTags.js";

export interface WinCcMlScreenOptions {
  eventGlobalCode?: string;
  triggerGlobalCode?: string;
  itemOrder?: ReadonlyMap<string, number>;
  documentProperties?: ReadonlyMap<string, Readonly<Record<string, unknown>>>;
  languageOrder?: readonly number[];
}

/** Writes WinCC ML documents from the shared HMI model. Keys are file suffixes. */
export class WinCcMlConverter {
  static writeObject(value: IHmiObject, fileName: string, reportUnsupported?: (message: string) => void): Readonly<Record<string, string>> {
    if (value instanceof HmiCharacterScreen) return {};
    if (value instanceof HmiScreen)
      return reportUnsupported && value.sourceFormat !== "TIA WinCC Unified"
        ? this.writeScreenForMigration(value, fileName, reportUnsupported) : this.writeScreen(value, fileName);
    if (value instanceof HmiTagTable) return this.writeTags(value);
    if (isStructureDefinition(value)) return this.writeTypeDocument(value.structureTypeName, value.members);
    if (value instanceof HmiScript && value.module) return this.writeScript(value, fileName);
    return {};
  }

  static writeScreen(screen: HmiScreenBase, fileName: string, options: WinCcMlScreenOptions = {}): Readonly<Record<string, string>> {
    return writeScreen(screen, fileName, options);
  }

  static writeScreenForMigration(screen: HmiScreenBase, fileName: string, reportUnsupported: (message: string) => void,
      languageOrder?: readonly number[]): Readonly<Record<string, string>> {
    return writeScreen(screen, fileName, { languageOrder }, reportUnsupported);
  }

  static writeTags(table: HmiTagTable): Readonly<Record<string, string>> {
    return writeTags(table);
  }

  static writeType(name: string, members: IHmiStructureDefinition["members"]): string {
    return writeType(name, members);
  }

  static writeTypeDocument(name: string, members: IHmiStructureDefinition["members"]): Readonly<Record<string, string>> {
    return { ".def.hmi.yml": writeType(name, members) };
  }

  static writeScript(script: HmiScript, fileName: string, globalCode?: string,
      functions?: Iterable<HmiTextScriptAction>): Readonly<Record<string, string>> {
    return writeScript(script, fileName, globalCode, functions);
  }
}

function isStructureDefinition(value: IHmiObject): value is IHmiStructureDefinition {
  const candidate = value as Partial<IHmiStructureDefinition>;
  return typeof candidate.structureTypeName === "string" && typeof candidate.members?.[Symbol.iterator] === "function";
}
