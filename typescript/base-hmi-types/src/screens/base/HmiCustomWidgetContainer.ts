import { HmiLayoutContainerBase } from "./HmiLayoutContainerBase.js";
import { HmiObjectType } from "./HmiObjectType.js";
import { HmiProperty } from "./HmiProperty.js";

export interface HmiWidgetEvent {
  description: string;
  parameters: readonly { name: string; type: "string" | "number" | "boolean" | "object" }[];
}

export interface HmiWidgetContract {
  events: ReadonlyMap<string, HmiWidgetEvent>;
  defaults: ReadonlyMap<string, string | number | boolean>;
}

export interface HmiSceneState {
  objects: Record<string, {
    blink?: { interval: number; color: string; offColor?: string };
    /** "*" covers the subtree. Numeric keys select a material on this mesh. */
    materials?: Record<string, { color: string; transparent: boolean; opacity: number }>;
    rotation?: [number, number, number];
  }>;
  camera?: {
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
    fov: number; near: number; far: number; duration: number;
  };
}

export class HmiCustomWidgetContainer extends HmiLayoutContainerBase {
  constructor() {
    super();
    this.hmiObjectType = HmiObjectType.HmiCustomWidgetContainer;
  }

  widgetValues?: Record<string,string | number | boolean>;
  scene3D?: {
    fileName: string;
    dataUri: string;
    autoLoad?: boolean;
    enableBackground?: boolean;
    disableUserClick?: boolean;
  };
  sceneState?: HmiProperty<HmiSceneState>;
  resizable?: HmiProperty<boolean>;
  movable?: HmiProperty<boolean>;
  showWindowBorder?: HmiProperty<boolean>;
  showCaption?: HmiProperty<boolean>;
  showMaximizeButton?: HmiProperty<boolean>;
  showCloseButton?: HmiProperty<boolean>;
  alwaysOnTop?: HmiProperty<boolean>;
  hostedApplication?: HmiProperty<string>;
  scriptDiagnostics?: boolean;
  hostedTemplate?: HmiProperty<string>;
}
