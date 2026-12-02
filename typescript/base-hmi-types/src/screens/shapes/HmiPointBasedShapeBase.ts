import type { HmiLineJoin } from "../base/HmiLineJoin.js";
import { HmiPoint } from "./HmiPoint.js";
import { HmiPointCoordinateSpace } from "./HmiPointCoordinateSpace.js";
import { HmiSurfaceShapeBase } from "./HmiSurfaceShapeBase.js";

export abstract class HmiPointBasedShapeBase extends HmiSurfaceShapeBase {
  pointCoordinateSpace = HmiPointCoordinateSpace.ItemRelative;
  lineJoin?: HmiLineJoin | undefined;
  readonly points: HmiPoint[] = [];
}
