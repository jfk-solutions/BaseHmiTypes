/** Screen names for one monitor. Empty assignments clear the corresponding field. */
export class HmiMonitorFields {
  /** One-based monitor number. */
  number = 1;
  overviewField?: string;
  workField?: string;
  buttonField?: string;
  /** Index zero addresses the first overlay. */
  topFields: readonly string[] = [];
}
