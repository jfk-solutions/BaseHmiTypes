import type { HmiColor, HmiProperty } from "../base.js";

export interface HmiPictureColorKey {
  enabled?: HmiProperty<boolean>;
  color?: HmiProperty<HmiColor>;
}
