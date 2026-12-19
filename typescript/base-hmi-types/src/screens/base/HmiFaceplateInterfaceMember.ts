import type { HmiTag } from "../../tags/HmiTag.js";

export interface HmiFaceplateInterfaceMember {
  name?: string;
  sourceId?: string;
  connections?: { objectName: string; propertyName: string }[];
  dataType?: string;
  defaultValue?: unknown;
  /** Relative fields allocated per instance when no external tag is bound. */
  localTags?: HmiTag[];
  isTag: boolean;
}
