import { HmiScriptArgumentSourceKind, HmiScriptCommand, HmiScriptCommandParameterDirection } from "../HmiScriptCommand.js";

const forceFields = [
  "Channel", "OperandType", "DataBlock", "WordAddress", "DisplayFormat",
  "DoubleWordTag", "WordTag", "StringTag", "ChangeTag",
] as const;

const fields = {
  SelectStatusForce: ["StatusTag"],
  DeselectStatusForce: ["StatusTag"],
  StatusAddressChanged: ["ChangeTag"],
  S5ForceTag: forceFields,
  S7ForceTag: [...forceFields, "BitAddress", "BitTag", "RealTag"],
  HideStatusForce: ["Operand", "Format"],
} as const;

export type PanelOperandOperation = keyof typeof fields;

/** Panel operand commands refer to locations. They do not grant PLC write access. */
export class PanelOperandCommand extends HmiScriptCommand {
  constructor(public readonly operation: PanelOperandOperation) {
    super();
    if (!Object.hasOwn(fields, operation)) throw new RangeError("Unknown panel operand operation");
    for (const role of fields[operation]) {
      this.addArgument("PointerTo" + role, role, HmiScriptCommandParameterDirection.In);
    }
  }

  get commandName(): string { return "PanelOperand." + this.operation; }

  bindTag(index: number, tagName: string): void {
    const argument = this.arguments[index];
    if (!argument) throw new RangeError("Unknown operand index");
    if (!tagName.trim()) throw new TypeError("Tag name required");
    argument.value = { sourceKind: HmiScriptArgumentSourceKind.ObjectReference, objectType: "Tag", value: tagName };
  }
}
