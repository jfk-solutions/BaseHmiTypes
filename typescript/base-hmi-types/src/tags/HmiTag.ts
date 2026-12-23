import { IHmiObject } from "../IHmiObject.js";
import { HmiEventBinding } from "../scripts/HmiEventBinding.js";

export class HmiTag implements IHmiObject {
  /** Native tag events, independent of displayed screens. */
  readonly events: HmiEventBinding[] = [];
  lastModified?: Date;
  name?: string;
  dataType?: string;
  /** Local operator-panel clock field. Editing it changes only the simulated panel. */
  panelClock?: "Date" | "Time";
  /** Local selector for the operator panel's communication mode. */
  panelDeviceMode?: boolean;
  /** Local Boolean setting for alarm presentation or buffer warnings. */
  panelAlarmSetting?: 'FirstAlarm' | 'OverflowWarning';
  nativeDataType?: string;
  /** Reference to the structure type used by this tag. */
  structureType?: string;
  sourceType?: string;
  connection?: string;
  plcTag?: string;
  address?: string;
  readOnly?: boolean;
  accessRight?: string;
  alarmed?: boolean;
  retentive?: boolean;
  securityCode?: string;
  externalReferenceCount?: number;
  parentId?: string;
  parentType?: number;
  initialValue?: string;
  /** Derived fallback only for isolated signal memory without an engineering start value. */
  simulationDefault?: string;
  minimumValue?: number;
  maximumValue?: number;
  scale?: number;
  offset?: number;
  unit?: string;
  offLabel?: string;
  onLabel?: string;
  stringLength?: number;
  nativeValueType?: number;
  valueType?: string;
  elementSize?: number;
  elementCount?: number;
  refreshType?: string;
  refreshTime?: string;
  /** Neutral acquisition policy: OnDemand, CyclicOnUse or CyclicContinuous. */
  acquisitionMode?: string;
  /** Name of the configured acquisition cycle. */
  acquisitionCycle?: string;
  /** Whether the tag is scoped to a runtime session or shared across the system. */
  scope?: string;
  /** PLC refresh group consumed by UpdateTag. */
  updateId?: number;
  multiplexing = false;
  indexTag?: string;
  /** Selector values mapped to concrete tag names for native multiplexing. */
  multiplexTargets?: Record<string, string>;
  minimumValueTag?: string;
  maximumValueTag?: string;
  upper1Tag?: string;
  lower1Tag?: string;

  upper2?: string;
  upper1?: string;
  lower1?: string;
  lower2?: string;
  linearScaling = false;
  scalingPlcHigh = 0;
  scalingPlcLow = 0;
  scalingHmiHigh = 0;
  scalingHmiLow = 0;
  comment?: string;
  crc = 0;
  lidPath?: number[];
  rid = 0;

  get lidPathString(): string | undefined {
    return this.lidPath?.map((value) => (value & 0x0fffffff).toString(16)).join(".");
  }
}
