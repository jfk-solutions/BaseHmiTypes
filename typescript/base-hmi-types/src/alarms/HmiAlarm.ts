import { HmiEventBinding } from "../scripts/HmiEventBinding.js";
import { IHmiObject } from "../IHmiObject.js";
import { HmiMultilingualText } from "../common/HmiMultilingualText.js";
import { HmiColor } from "../screens/base/HmiColor.js";

export abstract class HmiAlarm implements IHmiObject {
  /** Imported actions; hosts own event observation and dispatch. */
  readonly events: HmiEventBinding[] = [];
  readonly sourceProperties: Record<string, string> = {};

  lastModified?: Date;
  name?: string;
}

export class HmiAlarmClass {
  id?: number;
  globalId?: number;
  name?: string;
  priority = 0;
  acknowledgement = false;
  loggedOnly?: boolean;

  toString(): string {
    return `${this.name ?? ""} (${this.priority})`;
  }
}

export class HmiAlarmUserDataEntry {
  name?: string;
  value?: string;
}

export abstract class HmiBaseAlarm extends HmiAlarm {
  enabled?: boolean;
  tiaAlarmId = 0;
  alarmId = 0;
  /** Source display number; zero is valid. Never used for event routing. */
  displayNumber?: number;
  priority = 0;
  priorityTag?: string;
  minimumDurationMilliseconds?: number;
  exposedAsTag?: boolean;
  userData?: string;
  readonly userDataEntries: HmiAlarmUserDataEntry[] = [];
  command?: string;
  groupId?: number;
  singleAcknowledgement?: boolean;
  latched?: boolean;
  alarmClass?: HmiAlarmClass;
  messageTypeId?: number;
  alarmText?: HmiMultilingualText;
  /** Individual message columns in display order. Missing slots retain their position. */
  messageTexts?: readonly (HmiMultilingualText | undefined)[];
  infoText?: HmiMultilingualText;
  additionalText1?: HmiMultilingualText;
  additionalText2?: HmiMultilingualText;
  additionalText3?: HmiMultilingualText;
  additionalText4?: HmiMultilingualText;
  additionalText5?: HmiMultilingualText;
  additionalText6?: HmiMultilingualText;
  additionalText7?: HmiMultilingualText;
  additionalText8?: HmiMultilingualText;
  additionalText9?: HmiMultilingualText;
  processValueTag1?: string;
  processValueTag2?: string;
  processValueTag3?: string;
  processValueTag4?: string;
  processValueTag5?: string;
  processValueTag6?: string;
  processValueTag7?: string;
  processValueTag8?: string;
  processValueTag9?: string;
  processValueTag10?: string;
  area?: string;
  origin?: string;
  triggerLabel?: string;
  messageSource?: string;
  fileMessage?: HmiMultilingualText;
  printerMessage?: HmiMultilingualText;
  outOfAlarmLabel?: string;
  outOfAlarmMessageSource?: string;
  outOfAlarmFileMessage?: HmiMultilingualText;
  outOfAlarmPrinterMessage?: HmiMultilingualText;
  acknowledgeMessageSource?: string;
  acknowledgeFileMessage?: HmiMultilingualText;
  acknowledgePrinterMessage?: HmiMultilingualText;
  alarmIdentification?: string;
  inAlarmStatusTag?: string;
  highInAlarmStatusTag?: string;
  lowInAlarmStatusTag?: string;
  disabledStatusTag?: string;
  acknowledgedStatusTag?: string;
  highAcknowledgedStatusTag?: string;
  lowAcknowledgedStatusTag?: string;
  suppressedStatusTag?: string;
  shelvedStatusTag?: string;
  remoteAcknowledgeAllTag?: string;
  remoteAcknowledgeAllAutoReset?: boolean;
  remoteDisableTag?: string;
  remoteDisableAutoReset?: boolean;
  remoteEnableTag?: string;
  remoteEnableAutoReset?: boolean;
  remoteSuppressTag?: string;
  remoteSuppressAutoReset?: boolean;
  remoteUnsuppressTag?: string;
  remoteUnsuppressAutoReset?: boolean;
  remoteShelveAllTag?: string;
  remoteShelveAllAutoReset?: boolean;
  remoteShelveDurationTag?: string;
  remoteUnshelveTag?: string;
  remoteUnshelveAutoReset?: boolean;
}

export class HmiDiscreteAlarm extends HmiBaseAlarm {
  triggerTag?: string;
  triggerBitNumber = 0;
  triggerMode?: string;
  acknowledgementTag?: string;
  acknowledgementBitNumber = 0;
  plcAcknowledgementTag?: string;
  plcAcknowledgementBitNumber = 0;
  triggerValue?: number;
  triggerReference?: string;
  triggerReferenceKind = HmiAlarmTriggerReferenceKind.Unknown;
  useAcknowledgeAll?: boolean;
  acknowledgeAllValue?: number;
  handshakeTag?: string;
  remoteAcknowledgeExpression?: string;
  remoteAcknowledgeHandshakeTag?: string;
  messageTag?: string;
  messageNotificationTag?: string;
  messageHandshakeExpression?: string;
  backgroundColor?: HmiColor;
  foregroundColor?: HmiColor;
  audioEnabled?: boolean;
  displayEnabled?: boolean;
  printEnabled?: boolean;
  writeMessageToTag?: boolean;
  acknowledgementAutoReset?: boolean;
  handshakeAutoReset?: boolean;
}

export enum HmiAlarmTriggerReferenceKind {
  Unknown,
  Specific,
  All,
  Unassigned,
}

export class HmiAnalogAlarm extends HmiBaseAlarm {
  triggerTag?: string;
  targetValueConstant?: string;
  targetValueTag?: string;
  targetValueType?: string;
  deviationValueConstant?: string;
  deviationValueTag?: string;
  deviationValueType?: string;
  limitMode?: string;
  limitValueConstant?: string;
  limitValueTag?: string;
  limitValueType?: string;
  deadbandValue?: number;
  deadbandPercentage?: boolean;
  acknowledgementTag?: string;
  acknowledgementAutoReset?: boolean;
  handshakeTag?: string;
  handshakeAutoReset?: boolean;
}

export class HmiOpcUaAlarm extends HmiAlarm {
  area?: string;
  conditionTypeId?: string;
  lastSyncTime = new Date(0);
  notifyNodeId?: string;
  connection?: string;
}

export class HmiSystemAlarm extends HmiAlarm {
  tiaAlarmId = 0;
  alarmId = 0;
  alarmClass?: HmiAlarmClass;
  alarmText?: HmiMultilingualText;
}

export interface HmiAlarmAppearance {
  backColor: number;
  textColor: number;
  flashing: boolean;
}

export interface HmiAlarmClassAppearance {
  name: string;
  controllerId?: number | undefined;
  raised?: HmiAlarmAppearance | undefined;
  raisedAcknowledged?: HmiAlarmAppearance | undefined;
  cleared?: HmiAlarmAppearance | undefined;
  clearedAcknowledged?: HmiAlarmAppearance | undefined;
}

export class HmiAlarmList implements IHmiObject {
  readonly classAppearances: HmiAlarmClassAppearance[] = [];
  lastModified?: Date;
  name?: string;
  sourceIdentifier?: string;
  sourceFormatVersion?: string;
  sourceProductIdentifier?: string;
  hmiAlarmListType: HmiAlarmListType = HmiAlarmListType.Discrete;
  readonly alarms: HmiAlarm[] = [];
  /** Localized entries referenced by numeric IDs supplied with runtime events. */
  textLibrary?: ReadonlyMap<number, HmiMultilingualText>;
  historySize?: number;
  holdTimeMilliseconds?: number;
  maximumUpdateRateSeconds?: number;
  silenceTag?: string;
  remoteSilenceExpression?: string;
  remoteAcknowledgeAllExpression?: string;
  statusResetTag?: string;
  remoteStatusResetExpression?: string;
  closeDisplayTag?: string;
  remoteCloseDisplayExpression?: string;
  useAlarmIdentifier?: boolean;
}

export enum HmiAlarmListType {
  Discrete = "Discrete",
  Analog = "Analog",
  OpcUa = "OpcUa",
  System = "System",
}
