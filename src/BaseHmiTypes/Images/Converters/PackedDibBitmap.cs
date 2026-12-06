using System.Buffers.Binary;

namespace BaseHmiTypes.Images.Converters;

public static class PackedDibBitmap
{
    public static bool HasDibExtension(string? name) =>
        name?.EndsWith(".dib", StringComparison.OrdinalIgnoreCase) == true;

    public static byte[]? Wrap(byte[] dib)
    {
        const int fileHeaderSize = 14;
        const int infoHeaderSize = 40;
        const int v4HeaderSize = 108;
        const int v5HeaderSize = 124;
        const uint rgb = 0;
        const uint bitFields = 3;
        if (dib.Length < infoHeaderSize || dib.Length > int.MaxValue - fileHeaderSize)
            return null;
        var headerSize = U32(dib, 0);
        if (headerSize is not (infoHeaderSize or v4HeaderSize or v5HeaderSize) || headerSize > dib.Length || U16(dib, 12) != 1)
            return null;

        var width = BinaryPrimitives.ReadInt32LittleEndian(dib.AsSpan(4, 4));
        var height = Math.Abs((long)BinaryPrimitives.ReadInt32LittleEndian(dib.AsSpan(8, 4)));
        var bitCount = U16(dib, 14);
        if (width <= 0 || height == 0 || bitCount is not (1 or 4 or 8 or 16 or 24 or 32))
            return null;

        var compression = U32(dib, 16);
        var maskSize = 0;
        if (compression == bitFields)
        {
            maskSize = headerSize == infoHeaderSize ? 3 * sizeof(uint) : 0;
            var alpha = headerSize == infoHeaderSize ? 0u : U32(dib, 52);
            if (bitCount is not (16 or 32) || dib.Length < headerSize + maskSize ||
                !HasValidMasks(dib, infoHeaderSize, bitCount, alpha))
                return null;
        }
        else if (compression != rgb)
        {
            return null;
        }

        var colorsUsed = U32(dib, 32);
        if (bitCount <= 8)
        {
            var maximumColors = 1u << bitCount;
            if (colorsUsed > maximumColors) return null;
            if (colorsUsed == 0) colorsUsed = maximumColors;
        }

        var pixelOffset = headerSize + maskSize + 4L * colorsUsed;
        var stride = ((long)width * bitCount + 31) / 32 * 4;
        var available = dib.Length - pixelOffset;
        if (available < stride || height > available / stride)
            return null;
        var declaredSize = U32(dib, 20);
        var pixelSize = stride * height;
        if (declaredSize != 0 && declaredSize != pixelSize)
            return null;
        if (headerSize == v5HeaderSize && !HasSupportedColorProfile(dib, pixelOffset + pixelSize))
            return null;

        var bmp = new byte[fileHeaderSize + dib.Length];
        bmp[0] = (byte)'B';
        bmp[1] = (byte)'M';
        BinaryPrimitives.WriteUInt32LittleEndian(bmp.AsSpan(2, 4), (uint)bmp.Length);
        BinaryPrimitives.WriteUInt32LittleEndian(bmp.AsSpan(10, 4), (uint)(fileHeaderSize + pixelOffset));
        dib.CopyTo(bmp, fileHeaderSize);
        return bmp;
    }

    private static bool HasSupportedColorProfile(byte[] dib, long pixelEnd)
    {
        const uint profileLinked = 0x4C494E4B;
        const uint profileEmbedded = 0x4D424544;
        var colorSpace = U32(dib, 56);
        if (colorSpace == profileLinked) return false;
        if (colorSpace != profileEmbedded) return true;

        var offset = U32(dib, 112);
        var size = U32(dib, 116);
        return offset >= pixelEnd && size > 0 && (long)offset + size <= dib.Length;
    }

    private static bool HasValidMasks(byte[] dib, int offset, int bitCount, uint alpha)
    {
        var red = U32(dib, offset);
        var green = U32(dib, offset + 4);
        var blue = U32(dib, offset + 8);
        var combined = red | green | blue;
        return (bitCount == 32 || (combined | alpha) <= ushort.MaxValue) &&
            (red & green) == 0 && (red & blue) == 0 && (green & blue) == 0 &&
            (alpha == 0 || (alpha & combined) == 0 && IsContiguous(alpha)) &&
            IsContiguous(red) && IsContiguous(green) && IsContiguous(blue);
    }

    private static bool IsContiguous(uint mask)
    {
        if (mask == 0) return false;
        // Adding the lowest set bit clears a contiguous run of ones.
        var lowestBit = mask & unchecked(0u - mask);
        return (mask & unchecked(mask + lowestBit)) == 0;
    }

    private static uint U32(byte[] bytes, int offset) => BinaryPrimitives.ReadUInt32LittleEndian(bytes.AsSpan(offset, 4));
    private static ushort U16(byte[] bytes, int offset) => BinaryPrimitives.ReadUInt16LittleEndian(bytes.AsSpan(offset, 2));
}
