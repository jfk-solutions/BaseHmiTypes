export interface HmiFaceplateInterfaceValue {
  name?: string;
  value?: unknown;
  /** Interface member on the containing faceplate that supplies this input. */
  sourceInterfaceName?: string;
  /** Project lookup ID of the bound text list. Value retains its script-visible name. */
  textListId?: string;
  tagName?: string;
  tagId?: string;
}
