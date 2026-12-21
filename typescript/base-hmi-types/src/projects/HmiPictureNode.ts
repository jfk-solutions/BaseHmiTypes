import type { HmiMultilingualText } from "../common/HmiMultilingualText.js";

/** A device-local hierarchy container. Nodes can exist without a linked screen. */
export class HmiPictureNode {
  order = 0;
  containerId = 0;
  containerName?: HmiMultilingualText;
  isArea?: boolean;
  /** One-based overview buttons explicitly assigned to this area. */
  areaButtonIndices?: number[];
  pictureName?: string;
  parentId?: number;
  leftSiblingId?: number;
}
