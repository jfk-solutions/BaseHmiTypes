/** Detached presentation snapshot supplied by a runtime, independently of PLC transport. */
export interface HmiAlarmDisplayRow {
  key: string;
  text: string;
  active: boolean;
  acknowledged: boolean;
  canAcknowledge?: boolean;
  canLoopIn?: boolean;
  cells: Readonly<Record<string, string>>;
}
/** Additional per-view restrictions entered by the operator. Text is literal, never SQL. */
export interface HmiAlarmOperatorFilter {
  text: string;
  alarmClass: string;
  activeOnly: boolean;
  unacknowledgedOnly: boolean;
}
export interface HmiAlarmDisplayData {
  toolbarRequest?: { activation: number; command: string; language: number };
  page?: { index: number; count: number };
  columnOptions?: {
    language: number;
    source: number;
    headings: readonly string[];
    defaults: readonly number[];
    selected?: readonly number[];
  };
  operatorSort?: readonly { column: string; descending: boolean }[];
  operatorFilter?: HmiAlarmOperatorFilter;
  rows: readonly HmiAlarmDisplayRow[];
  selectedKeys?: readonly string[];
}
