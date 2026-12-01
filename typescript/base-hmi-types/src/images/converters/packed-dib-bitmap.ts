export function hasDibExtension(name: string | undefined): boolean {
  return name?.toLowerCase().endsWith(".dib") === true;
}

export function wrapPackedDib(dib: Uint8Array): Uint8Array | undefined {
  const fileHeaderSize = 14;
  const infoHeaderSize = 40;
  const rgb = 0;
  const bitFields = 3;
  if (dib.length < infoHeaderSize || dib.length > 0x7fffffff - fileHeaderSize) return undefined;
  const header = new DataView(dib.buffer, dib.byteOffset, dib.byteLength);
  if (header.getUint32(0, true) !== infoHeaderSize || header.getUint16(12, true) !== 1) return undefined;

  const width = header.getInt32(4, true);
  const height = Math.abs(header.getInt32(8, true));
  const bitCount = header.getUint16(14, true);
  if (width <= 0 || height === 0 || ![1, 4, 8, 16, 24, 32].includes(bitCount)) return undefined;

  const compression = header.getUint32(16, true);
  let maskSize = 0;
  if (compression === bitFields) {
    maskSize = 3 * Uint32Array.BYTES_PER_ELEMENT;
    if ((bitCount !== 16 && bitCount !== 32) || dib.length < infoHeaderSize + maskSize ||
        !hasValidRgbMasks(header, infoHeaderSize, bitCount)) return undefined;
  } else if (compression !== rgb) {
    return undefined;
  }

  let colorsUsed = header.getUint32(32, true);
  if (bitCount <= 8) {
    const maximumColors = 1 << bitCount;
    if (colorsUsed > maximumColors) return undefined;
    if (colorsUsed === 0) colorsUsed = maximumColors;
  }

  const pixelOffset = infoHeaderSize + maskSize + 4 * colorsUsed;
  const stride = Math.floor((width * bitCount + 31) / 32) * 4;
  const available = dib.length - pixelOffset;
  if (available < stride || height > Math.floor(available / stride)) return undefined;
  const declaredSize = header.getUint32(20, true);
  if (declaredSize !== 0 && declaredSize !== stride * height) return undefined;

  const bmp = new Uint8Array(fileHeaderSize + dib.length);
  bmp[0] = 0x42;
  bmp[1] = 0x4d;
  const fileHeader = new DataView(bmp.buffer);
  fileHeader.setUint32(2, bmp.length, true);
  fileHeader.setUint32(10, fileHeaderSize + pixelOffset, true);
  bmp.set(dib, fileHeaderSize);
  return bmp;
}

function hasValidRgbMasks(header: DataView, offset: number, bitCount: number): boolean {
  const red = header.getUint32(offset, true);
  const green = header.getUint32(offset + 4, true);
  const blue = header.getUint32(offset + 8, true);
  const combined = (red | green | blue) >>> 0;
  return (bitCount === 32 || combined <= 0xffff) &&
    (red & green) === 0 && (red & blue) === 0 && (green & blue) === 0 &&
    isContiguous(red) && isContiguous(green) && isContiguous(blue);
}

function isContiguous(mask: number): boolean {
  if (mask === 0) return false;
  const lowBits = mask / ((mask & -mask) >>> 0);
  return (lowBits & (lowBits + 1)) === 0;
}
