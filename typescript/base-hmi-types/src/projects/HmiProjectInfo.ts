import { HmiProjectSoftwareType } from "./HmiProjectSoftwareType.js";

export class HmiProjectInfo {
  hmiProjectSoftwareType: HmiProjectSoftwareType = HmiProjectSoftwareType.Unknown;
  projectTitle?: string;
  /** Named runtime palettes, indexed by native color slot. */
  colorPalettes?: { active: string; designs: ReadonlyMap<string,ReadonlyMap<number,import("../screens/base/HmiColor.js").HmiColor>> };
  deviceFamilyString?: string;
  projectName?: string;
  projectVersionString?: string;
  runtimeLanguage?: number;
  runtimeLanguageIds?: readonly number[];
  author?: string;
  engineeringSoftwareVersionString?: string;
  originalDateString?: string;
  lastModifiedDateString?: string;
}
