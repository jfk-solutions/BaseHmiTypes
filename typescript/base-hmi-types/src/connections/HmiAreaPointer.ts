/** Shared PLC data area. A device-wide pointer can still use a named connection. */
export class HmiAreaPointer {
  type = "";
  scope?: "device" | "connection";
  connection?: string;
  address?: string;
  length?: number;
  unit?: string;
  cycle?: string;
  enabled?: boolean;
  supported?: boolean;
  name?: string;
  comment?: string;
}
