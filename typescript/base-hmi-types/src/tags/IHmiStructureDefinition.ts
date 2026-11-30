import type { IHmiObject } from "../IHmiObject.js";

/** A named structure and the data type of each of its members. */
export interface IHmiStructureDefinition extends IHmiObject {
  readonly structureTypeName: string;
  readonly members: Iterable<readonly [name: string, dataType: string | undefined | null]>;
}
