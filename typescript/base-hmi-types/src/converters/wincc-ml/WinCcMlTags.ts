import type { HmiTag } from "../../tags/HmiTag.js";
import type { HmiTagTable } from "../../tags/HmiTagTable.js";
import { fields, section, set, writeYaml, type YamlFields } from "./WinCcMlYaml.js";

const typeLengths: Readonly<Record<string, number>> = {
  Bool: 1, Byte: 1, Char: 1, SInt: 1, USInt: 1, Int: 2, UInt: 2, Word: 2, WChar: 2,
  DInt: 4, UDInt: 4, DWord: 4, Real: 4, Time: 4, LInt: 8, ULInt: 8, LWord: 8, LReal: 8,
  LTime: 8, String: 254, WString: 254,
};

export function writeTags(table: HmiTagTable): Readonly<Record<string, string>> {
  const document = new Map<string, YamlFields>();
  const definitions = fields();
  const tags = new Map<string, HmiTag>();
  for (const tag of table.tags) if (tag.name && !tags.has(tag.name)) tags.set(tag.name, tag);
  const children = new Map<string, HmiTag[]>();
  const roots: HmiTag[] = [];
  for (const [name, tag] of tags) {
    let parent = Math.max(name.lastIndexOf("."), name.lastIndexOf("["));
    while (parent > 0 && !tags.has(name.slice(0, parent))) {
      const prefix = name.slice(0, parent);
      parent = Math.max(prefix.lastIndexOf("."), prefix.lastIndexOf("["));
    }
    if (parent <= 0) roots.push(tag);
    else {
      const parentName = name.slice(0, parent);
      if (!children.has(parentName)) children.set(parentName, []);
      children.get(parentName)!.push(tag);
    }
  }
  for (const tag of roots) {
    const target = fields();
    const group = populateTag(target, tag, false);
    if (!document.has(group)) document.set(group, fields());
    document.get(group)!.set(tag.name!, target);
  }
  if (!document.size) document.set("SimpleTags", fields());
  const result: Record<string, string> = { ".hmi.yml": tagYaml(document) };
  if (definitions.size) result[".def.hmi.yml"] = writeYaml(fields({ StructureTagTypes: definitions }));
  return result;

  function populateTag(target: YamlFields, tag: HmiTag, isMember: boolean, inherited = false): string {
    const name = tag.name!;
    const dataType = tag.dataType;
    const members = children.get(name);
    const array = (tag.elementCount ?? 0) > 1 ||
      members?.some(member => member.name!.slice(name.length).replace(/^\.+/, "").startsWith("[")) === true;
    const internalMember = inherited && !members && !array && !tag.connection;
    const delayDataType = internalMember && dataType !== "Int";
    const exportedType = dataType === "WString" && !tag.connection ? "String" : dataType;
    target.set("ObjectType", array ? "HmiArrayTag" : members ? "HmiStructureTag" : isMember ? "HmiSimpleTagMember" : "HmiSimpleTag");
    if (array) {
      const elementType = members?.[0]?.dataType ?? dataType;
      if (elementType == null) throw new Error(`WinCC ML export could not identify the element type of ${name}.`);
      set(target, "DataType", elementType.endsWith("Array") ? elementType : elementType + "Array");
      set(target, "Length", tag.elementCount ?? members?.length);
    } else if (members) {
      target.set("DataType", "Struct");
      if (tag.comment != null) target.set("Comment", tag.comment || null);
      const type = tag.structureType ?? (dataType == null || dataType === "Struct" ? name + "_Type" : dataType);
      target.set("StructureType", type);
      if (tag.structureType == null && !definitions.has(type)) {
        const memberDefinitions = new Map(members.map(member =>
          [member.name!.slice(name.length + 1), fields({ DataType: member.dataType ?? "" })]));
        definitions.set(type, fields({ Members: memberDefinitions }));
      }
    } else if (!delayDataType) set(target, "DataType", exportedType);

    if (!members || array) {
      set(target, "Scope", tag.scope);
      target.set("AcquisitionCycle", isMember && !tag.connection ? "" : tag.acquisitionCycle ?? "T1s");
      const absolute = (isMember && !tag.connection) || tag.address?.startsWith("%");
      target.set("AccessMode", absolute ? "AbsoluteAccess" : "SymbolicAccess");
      if (delayDataType) set(target, "DataType", exportedType);
      if (tag.externalReferenceCount == null || tag.externalReferenceCount === 0) target.set("Active", "False");
      if (tag.connection) {
        set(target, "Address", tag.address);
        set(target, "Connection", tag.connection);
        set(target, "ControllerDataType", tag.nativeValueType);
        if (absolute) set(target, "SymbolicAddress", tag.address);
      }
    }
    set(target, "InitialMinValue", tag.minimumValue);
    set(target, "InitialMaxValue", tag.maximumValue);
    set(target, "MaxLength", tag.stringLength ?? tag.elementSize ??
      (dataType && !(dataType === "Int" && internalMember) && Object.hasOwn(typeLengths, dataType) ? typeLengths[dataType] : undefined));
    const initial = tag.initialValue;
    set(target, "InitialValue", dataType === "Bool" && initial === "0" ? "False"
      : dataType === "Bool" && initial === "1" ? "True" : initial);
    set(target, "PlcTag", tag.plcTag);
    const thresholds = fields();
    if (tag.upper1) thresholds.set("Upper Threshold", fields({ ObjectType: "HmiThreshold", Mode: "HighLimit", InitialValue: tag.upper1 }));
    if (tag.lower1) thresholds.set("Lower Threshold", fields({ ObjectType: "HmiThreshold", Mode: "LowLimit", InitialValue: tag.lower1 }));
    if (thresholds.size) target.set("Thresholds", thresholds);
    for (const member of members ?? []) {
      const properties = fields();
      populateTag(properties, member, true, inherited || tag.structureType != null);
      const suffix = member.name!.slice(name.length);
      const index = suffix.replace(/^\.+/, "");
      target.set(index.startsWith("[") ? "." + index.replace(/^\[+|\]+$/g, "") : suffix, properties);
    }
    return array ? "ArrayTags" : members ? "StructureTags" : "SimpleTags";
  }
}

export function writeType(name: string, members: Iterable<readonly [string, string | null | undefined]>): string {
  const definitions = fields();
  for (const [name, type] of members) {
    const property = fields();
    set(property, "DataType", type);
    if (definitions.has(name)) throw new Error(`Duplicate member ${name}.`);
    definitions.set(name, property);
  }
  return writeYaml(section("StructureTagTypes", name, fields({ Members: definitions })));
}

function tagYaml(document: YamlFields): string {
  let previousTag = false;
  return writeYaml(document).split("\r\n").map(line => {
    const separator = previousTag && (/^\S/.test(line) || /^ {2}\S/.test(line));
    if (!line || /^\S/.test(line)) previousTag = false;
    else if (/^ {2}\S/.test(line)) previousTag = true;
    return separator ? "\r\n" + line : line;
  }).join("\r\n");
}
