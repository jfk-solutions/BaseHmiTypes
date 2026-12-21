import { HmiScreenItemBase } from "../base/HmiScreenItemBase.js";

const missing = Symbol("missing property default");

export class HmiDefaultProfile {
  private readonly values = new Map<string, unknown>();

  // Only inheritance is shared. The explicit HMI type can differ per instance.
  #inherited?: WeakMap<object, Map<string, unknown>>;

  constructor(readonly name: string) {}

  set<T>(objectType: string, propertyName: string, value: T | undefined): void {
    this.values.set(getKey(objectType, propertyName), value);
    this.#inherited = undefined;
  }

  tryGet<T>(item: HmiScreenItemBase, propertyName: string): { found: true; value: T | undefined } | { found: false } {
    if (!this.values.size) return { found: false };
    if (item.hmiObjectType?.trim()) {
      const key = getKey(item.hmiObjectType, propertyName);
      if (this.values.has(key)) {
        return { found: true, value: this.values.get(key) as T | undefined };
      }
    }

    const prototype = Object.getPrototypeOf(item);
    if (!prototype) return { found: false };
    const inherited = this.#inherited ??= new WeakMap<object, Map<string, unknown>>();
    let defaults = inherited.get(prototype);
    if (!defaults) {
      defaults = new Map<string, unknown>();
      inherited.set(prototype, defaults);
    }

    // A configured undefined value is distinct from a missing property.
    if (!defaults.has(propertyName)) {
      let value: unknown = missing;
      for (let base = prototype; base; base = Object.getPrototypeOf(base)) {
        const name = base.constructor?.name;
        if (name === undefined || name === "Object") continue;
        const key = getKey(name, propertyName);
        if (this.values.has(key)) {
          value = this.values.get(key);
          break;
        }
      }
      defaults.set(propertyName, value);
    }

    const value = defaults.get(propertyName);
    return value === missing ? { found: false } : { found: true, value: value as T | undefined };
  }
}

function getKey(objectType: string, propertyName: string): string {
  return `${objectType}\0${propertyName}`;
}
