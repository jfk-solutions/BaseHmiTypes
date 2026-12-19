import test from "node:test";
import assert from "node:assert/strict";
import { HmiScriptArgumentSourceKind, PanelOperandCommand } from "../dist/index.js";

test("operand bindings name locations and remain independent", () => {
  const command = new PanelOperandCommand("S7ForceTag");
  assert.equal(command.commandKey, "PanelOperand.S7ForceTag");
  assert.equal(command.arguments.length, 12);
  command.bindTag(9, "Offset");
  const argument = command.arguments[9];
  assert.equal(argument.propertyName, "PointerToBitAddress");
  assert.equal(argument.parameterName, "BitAddress");
  assert.equal(argument.value.value, "Offset");
  assert.equal(argument.value.objectType, "Tag");
  assert.equal(argument.value.sourceKind, HmiScriptArgumentSourceKind.ObjectReference);
  assert.equal(new PanelOperandCommand(command.operation).arguments[9].value, undefined);
  assert.throws(() => command.bindTag(0, " "), TypeError);
  assert.throws(() => new PanelOperandCommand("toString"), RangeError);
});
