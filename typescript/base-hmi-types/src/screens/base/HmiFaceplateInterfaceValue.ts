export interface HmiFaceplateInterfaceValue {
  name?: string;
  value?: unknown;
  /** Evaluated on the container in its parent screen, once per instance. */
  dynamic?: import("./HmiProperty.js").HmiScriptProperty<unknown>;
  /** Interface member on the containing faceplate that supplies this input. */
  sourceInterfaceName?: string;
  /** Project lookup ID of the bound text list. Value retains its script-visible name. */
  textListId?: string;
  tagName?: string;
  tagId?: string;
  /** Diagnostic path of an unavailable tag. Never use as a runtime binding. */
  unresolvedTagName?: string;
}
