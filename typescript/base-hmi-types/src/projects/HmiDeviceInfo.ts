import type { HmiProjectSoftwareType } from "./HmiProjectSoftwareType.js";
import type { HmiPictureNode } from "./HmiPictureNode.js";
import type { HmiMonitorLayout } from "./HmiMonitorLayout.js";
import type { HmiDeviceFrame } from "./HmiDeviceFrame.js";
import type { HmiDeviceFrameLedRouting } from './HmiDeviceFrame.js';

/** Engineering identity and configuration of an HMI device. */
export class HmiDeviceInfo {
  id = "";
  name = "";
  softwareType?: HmiProjectSoftwareType;
  deviceType?: string;
  frame?: HmiDeviceFrame;
  frameLedRouting?: HmiDeviceFrameLedRouting;
  /** Device palette entries retain their native one-based index and unsigned ARGB value. */
  defaultColorPalette?: readonly { index: number; name: string; argb: number }[];
  startScreenId?: string;
  /** Scale the root picture to the device display in full-screen runtime. */
  fitPictureToDisplay?: boolean;
  /** Configured top-level window containing the start screen. */
  rootWindowName?: string;
  /** Ordered inclusive ranges driving the primary screen window. */
  rootScreenMapping?: {
    tag: string;
    ranges: readonly { from: number; to: number; screen: string }[];
  };
  pictureStackSize?: number;
  screenHistory?: 'Flat' | 'Nested';
  exclusiveControlTag?: string;
  exclusiveStatusTag?: string;
  monitorLayouts?: readonly HmiMonitorLayout[];
  pictureHierarchy?: readonly HmiPictureNode[];
  classicLayoutVersion?: string;
  classicAlarmPageStyle?: number;
  classicAlarmButtonPicture?: string;
  classicAlarmListPicture?: string;
  author?: string;
  comment?: string;
}
