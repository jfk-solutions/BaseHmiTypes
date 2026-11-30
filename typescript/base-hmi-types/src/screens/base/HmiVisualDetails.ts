/** Source settings retained alongside the normalized screen model. */
export class HmiVisualDetails {
  sourceTypeName?: string;
  sourceOrder?: number;
  /** Null records a setting supplied by the source style or defaults. */
  readonly properties: Record<string, unknown> = Object.create(null);
}

export class HmiVisualPart {
  readonly properties: Record<string, unknown> = Object.create(null);
  constructor(readonly typeName: string) {}
}

export class HmiVisualPartEntry {
  isDefault = false;
  constructor(readonly name: string | undefined, readonly part: HmiVisualPart) {}
}

export enum HmiVisualResourceKind {
  PaletteColor = "PaletteColor",
  Graphic = "Graphic",
}

export class HmiVisualResourceReference {
  constructor(readonly kind: HmiVisualResourceKind, readonly collectionName: string, readonly name: string) {}
}
