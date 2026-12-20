import type { HmiTag } from "../../tags/HmiTag.js";
import { HmiScreenBase } from "./HmiScreenBase.js";
import { HmiObjectType } from "./HmiObjectType.js";
import { HmiScreenKind } from "./HmiScreenKind.js";
import { HmiFaceplateInterfaceMember } from "./HmiFaceplateInterfaceMember.js";

export class HmiFaceplateType extends HmiScreenBase {
  version?: string;
  /** Private declarations with independent storage in each mounted instance. */
  readonly localTags: HmiTag[] = [];
  readonly interfaceProperties: HmiFaceplateInterfaceMember[] = [];
  readonly tagInterfaceProperties: HmiFaceplateInterfaceMember[] = [];

  constructor() {
    super();
    this.hmiObjectType = HmiObjectType.HmiFaceplateType;
    this.kind = HmiScreenKind.Faceplate;
  }
}
