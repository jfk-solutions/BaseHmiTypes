namespace BaseHmiTypes.Screens.Base;

public struct HmiColor
{
    public HmiColor(byte alpha, byte red, byte green, byte blue)
    {
        Alpha = alpha;
        Red = red;
        Green = green;
        Blue = blue;
    }

    public byte Alpha { get; set; }

    public byte Red { get; set; }

    public byte Green { get; set; }

    public byte Blue { get; set; }

    public static HmiColor FromArgb(byte alpha, byte red, byte green, byte blue)
    {
        return new HmiColor(alpha, red, green, blue);
    }

    /// <summary>Resolve signed or unsigned OLE system colors against the shared Windows palette.</summary>
    public static HmiColor? FromOleSystem(long value)
    {
        if (value < int.MinValue || value > uint.MaxValue || (value & 0xffffff00L) != 0x80000000L)
            return null;
        var rgb = (value & 255) switch
        {
            0 => 0xc8c8c8,
            1 => 0x000000,
            2 => 0x99b4d1,
            3 => 0xbfcddb,
            4 => 0xf0f0f0,
            5 => 0xffffff,
            6 => 0x646464,
            7 => 0x000000,
            8 => 0x000000,
            9 => 0x000000,
            10 => 0xb4b4b4,
            11 => 0xf4f7fc,
            12 => 0xababab,
            13 => 0x0078d7,
            14 => 0xffffff,
            15 => 0xf0f0f0,
            16 => 0xa0a0a0,
            17 => 0x6d6d6d,
            18 => 0x000000,
            19 => 0x000000,
            20 => 0xffffff,
            21 => 0x696969,
            22 => 0xe3e3e3,
            23 => 0x000000,
            24 => 0xffffe1,
            26 => 0x0066cc,
            27 => 0xb9d1ea,
            28 => 0xd7e4f2,
            29 => 0x3399ff,
            30 => 0xf0f0f0,
            _ => -1
        };
        return rgb < 0 ? null : FromArgb(255, (byte)(rgb >> 16), (byte)(rgb >> 8), (byte)rgb);
    }
}
