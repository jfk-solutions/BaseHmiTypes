import { HmiContainerBase } from "./HmiContainerBase.js";
import { HmiObjectType } from "./HmiObjectType.js";

export class HmiDotNetControlContainer extends HmiContainerBase {
  constructor() {
    super();
    this.hmiObjectType = HmiObjectType.HmiDotNetControlContainer;
  }

  hostTechnology?: string;
  /** The number of persisted state bytes, when available. */
  stateLength?: number;
}
