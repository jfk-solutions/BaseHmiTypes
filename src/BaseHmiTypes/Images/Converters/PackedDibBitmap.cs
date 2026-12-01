using System.Buffers.Binary;
using System.Numerics;

namespace BaseHmiTypes.Images.Converters;

public static class PackedDibBitmap
{
    public static bool HasDibExtension(string? name) =>
        name?.EndsWith(".dib", StringComparison.OrdinalIgnoreCase) == true;

    public static byte[]? Wrap(byte[] dib)
    {
        const int fileHeaderSize = 14;
        const int infoHeaderSize = 40;
        const uint rgb = 0;
        const uint bitFields = 3;
        if (dib.Length < infoHeaderSize || dib.Length > int.MaxValue - fileHeaderSize ||
            U32(dib, 0) != infoHeaderSize || U16(dib, 12) != 1)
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
            maskSize = 3 * sizeof(uint);
            if (bitCount is not (16 or 32) || dib.Length < infoHeaderSize + maskSize ||
                !HasValidRgbMasks(dib, infoHeaderSize, bitCount))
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

        var pixelOffset = infoHeaderSize + maskSize + 4L * colorsUsed;
        var stride = ((long)width * bitCount + 31) / 32 * 4;
        var available = dib.Length - pixelOffset;
        if (available < stride || height > available / stride)
            return null;
        var declaredSize = U32(dib, 20);
        if (declaredSize != 0 && declaredSize != stride * height)
            return null;

        var bmp = new byte[fileHeaderSize + dib.Length];
        bmp[0] = (byte)'B';
        bmp[1] = (byte)'M';
        BinaryPrimitives.WriteUInt32LittleEndian(bmp.AsSpan(2, 4), (uint)bmp.Length);
        BinaryPrimitives.WriteUInt32LittleEndian(bmp.AsSpan(10, 4), (uint)(fileHeaderSize + pixelOffset));
        dib.CopyTo(bmp, fileHeaderSize);
        return bmp;
    }

    private static bool HasValidRgbMasks(byte[] dib, int offset, int bitCount)
    {
        var red = U32(dib, offset);
        var green = U32(dib, offset + 4);
        var blue = U32(dib, offset + 8);
        var combined = red | green | blue;
        return (bitCount == 32 || combined <= ushort.MaxValue) &&
            (red & green) == 0 && (red & blue) == 0 && (green & blue) == 0 &&
            IsContiguous(red) && IsContiguous(green) && IsContiguous(blue);
    }

    private static bool IsContiguous(uint mask)
    {
        if (mask == 0) return false;
        var lowBits = mask >> BitOperations.TrailingZeroCount(mask);
        return (lowBits & unchecked(lowBits + 1)) == 0;
    }

    private static uint U32(byte[] bytes, int offset) => BinaryPrimitives.ReadUInt32LittleEndian(bytes.AsSpan(offset, 4));
    private static ushort U16(byte[] bytes, int offset) => BinaryPrimitives.ReadUInt16LittleEndian(bytes.AsSpan(offset, 2));
}
