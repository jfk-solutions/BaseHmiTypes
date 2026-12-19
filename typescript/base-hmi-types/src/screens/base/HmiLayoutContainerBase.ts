import { HmiPaintedScreenItemBase } from "./HmiPaintedScreenItemBase.js";
import { HmiScreenItemBase } from "./HmiScreenItemBase.js";
import { HmiChildCoordinateSpace } from "./HmiChildCoordinateSpace.js";

export abstract class HmiLayoutContainerBase extends HmiPaintedScreenItemBase {
  childCoordinateSpace = HmiChildCoordinateSpace.ParentRelative;
  /** Fixed design origin for absolute children when the container moves at runtime. */
  childOriginX?: number;
  childOriginY?: number;
  readonly items: HmiScreenItemBase[] = [];
}
