export interface HmiColor {
  alpha: number;
  red: number;
  green: number;
  blue: number;
}

export function hmiColorFromArgb(alpha: number, red: number, green: number, blue: number): HmiColor {
  return { alpha, red, green, blue };
}

// Use a fixed Windows palette so imported controls and running scripts agree
// even when the viewer has no access to the originating desktop's theme.
const oleSystemColors: Readonly<Record<number, number>> = {
  0: 0xc8c8c8, 1: 0x000000, 2: 0x99b4d1, 3: 0xbfcddb,
  4: 0xf0f0f0, 5: 0xffffff, 6: 0x646464, 7: 0x000000,
  8: 0x000000, 9: 0x000000, 10: 0xb4b4b4, 11: 0xf4f7fc,
  12: 0xababab, 13: 0x0078d7, 14: 0xffffff, 15: 0xf0f0f0,
  16: 0xa0a0a0, 17: 0x6d6d6d, 18: 0x000000, 19: 0x000000,
  20: 0xffffff, 21: 0x696969, 22: 0xe3e3e3, 23: 0x000000,
  24: 0xffffe1, 26: 0x0066cc, 27: 0xb9d1ea, 28: 0xd7e4f2,
  29: 0x3399ff, 30: 0xf0f0f0,
};

export function hmiColorFromOleSystem(value: number): HmiColor | undefined {
  if (!Number.isInteger(value) || value < -0x80000000 || value > 0xffffffff ||
      ((value & 0xffffff00) >>> 0) !== 0x80000000) return undefined;
  const rgb = oleSystemColors[value & 0xff];
  return rgb === undefined ? undefined : hmiColorFromArgb(255, rgb >>> 16, (rgb >>> 8) & 255, rgb & 255);
}
