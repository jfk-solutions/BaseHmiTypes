import { HmiMultilingualText } from "../../common/HmiMultilingualText.js";
import { HmiProperty } from "./HmiProperty.js";
import { HmiFont } from "./HmiFont.js";
import { HmiContainerBase } from "./HmiContainerBase.js";
import { HmiObjectType } from "./HmiObjectType.js";
import { HmiFaceplateInterfaceValue } from "./HmiFaceplateInterfaceValue.js";

export class HmiFaceplateContainer extends HmiContainerBase {
  showTitle?: HmiProperty<boolean>;
  title?: HmiMultilingualText;
  headerFont?: HmiFont;
  fitToContainer?: boolean;
  faceplateId?: string;
  faceplateName?: string;
  faceplateVersion?: string;
  readonly interfaceValues: HmiFaceplateInterfaceValue[] = [];

  constructor() {
    super();
    this.hmiObjectType = HmiObjectType.HmiFaceplateContainer;
  }
}
