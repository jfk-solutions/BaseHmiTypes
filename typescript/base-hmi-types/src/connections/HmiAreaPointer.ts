/** Shared PLC data area. A device-wide pointer can still use a named connection. */
export class HmiAreaPointer {
  userVersion?: number;
  type = "";
  scope?: "device" | "connection";
  connection?: string;
  address?: string;
  /** Zero-based bit offset within a split logical area, independent of PLC addressing. */
  startBit?: number;
  length?: number;
  unit?: string;
  cycle?: string;
  enabled?: boolean;
  supported?: boolean;
  name?: string;
  comment?: string;
}
