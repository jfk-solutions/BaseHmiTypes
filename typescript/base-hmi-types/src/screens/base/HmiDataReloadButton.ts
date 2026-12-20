/** Configured command to refresh a control from its own data source. */
export interface HmiDataReloadButton {
  controlId: number;
  enabled?: boolean | undefined;
  active?: boolean | undefined;
}
