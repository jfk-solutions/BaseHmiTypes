import { HmiModelBase } from "./HmiModelBase.js";
import { HmiObjectType } from "./HmiObjectType.js";
import type { HmiUnifiedEngineeringObject } from './HmiUnifiedEngineeringObject.js';
import type { HmiVisualDetails } from "./HmiVisualDetails.js";

export abstract class HmiScreenModelBase extends HmiModelBase {
  visualDetails?: HmiVisualDetails;
  unifiedEngineering?: HmiUnifiedEngineeringObject;
  hmiObjectType: HmiObjectType = HmiObjectType.Unknown;
}
