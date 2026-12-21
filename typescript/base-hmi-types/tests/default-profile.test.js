import test from "node:test";
import assert from "node:assert/strict";
import { HmiButton, HmiDefaultProfile, HmiRectangle } from "../dist/index.js";

test("inherited defaults follow the actual prototype and give priority to instance type names", () => {
  const profile = new HmiDefaultProfile("defaults");
  profile.set("HmiButton", "Color", 1);
  profile.set("HmiRectangle", "Color", 2);
  profile.set("Explicit", "Color", 3);
  const a = new HmiButton();
  const b = new HmiRectangle();
  a.hmiObjectType = b.hmiObjectType = "Other";
  assert.deepEqual(profile.tryGet(a, "Color"), { found: true, value: 1 });
  assert.deepEqual(profile.tryGet(b, "Color"), { found: true, value: 2 });
  a.hmiObjectType = "Explicit";
  assert.deepEqual(profile.tryGet(a, "Color"), { found: true, value: 3 });
  const other = new HmiButton();
  other.hmiObjectType = "Other";
  assert.deepEqual(profile.tryGet(other, "Color"), { found: true, value: 1 });
});

test("invalidation preserves explicit undefined and keeps profiles isolated", () => {
  class Button extends HmiButton {}
  const a = new HmiDefaultProfile("one");
  const b = new HmiDefaultProfile("two");
  const item = new Button();
  item.hmiObjectType = undefined;
  a.set("HmiButton", "Height", 12);
  b.set("Button", "Width", 10);
  assert.deepEqual(a.tryGet(item, "Width"), { found: false });
  a.set("HmiButton", "Width", 8);
  assert.deepEqual(a.tryGet(item, "Width"), { found: true, value: 8 });
  a.set("HmiButton", "Width", 9);
  assert.deepEqual(a.tryGet(item, "Width"), { found: true, value: 9 });
  a.set("Button", "Width", undefined);
  const result = a.tryGet(item, "Width");
  assert.deepEqual(result, { found: true, value: undefined });
  result.value = 99;
  assert.deepEqual(a.tryGet(item, "Width"), { found: true, value: undefined });
  assert.deepEqual(b.tryGet(item, "Width"), { found: true, value: 10 });
});

test("same-type instances reuse successful and missing prototype lookups", () => {
  const profile = new HmiDefaultProfile("defaults");
  profile.set("HmiButton", "Color", 1);
  let visits = 0;
  const prototype = new Proxy(Object.create(HmiButton.prototype), {
    get(target, key, receiver) {
      if (key === "constructor") visits++;
      return Reflect.get(target, key, receiver);
    },
  });
  const lookup = () => {
    const item = Object.create(prototype);
    assert.deepEqual(profile.tryGet(item, "Color"), { found: true, value: 1 });
    assert.deepEqual(profile.tryGet(item, "Missing"), { found: false });
  };
  lookup();
  const cold = visits;
  assert.ok(cold > 0);
  lookup();
  assert.equal(visits, cold);
});
