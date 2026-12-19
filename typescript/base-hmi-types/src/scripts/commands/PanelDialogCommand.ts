import { HmiScriptArgumentSourceKind, HmiScriptCommand, HmiScriptCommandParameterDirection } from "../HmiScriptCommand.js";

export type PanelDialog =
  | "FaultHistory"
  | "FaultCount"
  | "FaultCapacity"
  | "ClearFaultHistory"
  | "EventHistory"
  | "EventCount"
  | "EventCapacity"
  | "ClearEventHistory"
  | "VariableStatus"
  | "VariableControl"
  | "Language"
  | "OperatingMode"
  | "DateTime"
  | "SerialV24"
  | "SerialTTY"
  | "Printer"
  | "MessageOrder"
  | "FaultTexts"
  | "EventTexts"
  | "SystemMessages"
  | "Login"
  | "Users"
  | "SerialIF1B"
  | "OpenScreen"
  | "PrintScreen"
  | "EditRecord"
  | "PrintRecord"
  | "TransferRecord"
  | "PrintFaults"
  | "PrintEvents";

export class PanelDialogCommand extends HmiScriptCommand {
  constructor(dialog: PanelDialog) {
    super();
    this.addArgument("Dialog", "Dialog", HmiScriptCommandParameterDirection.In).value = {
      sourceKind: HmiScriptArgumentSourceKind.Constant, value: dialog
    };
  }

  get commandName(): string { return "ShowPanelDialog"; }
}
