/** A built-in command that requests a named report job for a data control. */
export interface HmiDataPrintButton {
  controlId: number;
  printJobName: string;
  enabled: boolean;
  active: boolean;
  visible: boolean;
}
