import { HmiProjectSoftwareType } from "./HmiProjectSoftwareType.js";

export class HmiProjectInfo {
  hmiProjectSoftwareType: HmiProjectSoftwareType = HmiProjectSoftwareType.Unknown;
  projectTitle?: string;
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
