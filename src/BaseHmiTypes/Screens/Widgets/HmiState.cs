using BaseHmiTypes.Common;
using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Screens.Widgets;

public sealed class HmiState
{
    /// <summary>Gets or sets the parser-specific format of <see cref="SourceData"/>.</summary>
    public string? SourceFormat { get; set; }

    /// <summary>Gets or sets the exact parser-specific source record when retained.</summary>
    public byte[]? SourceData { get; set; }

    /// <summary>Gets parser-specific state properties that have no neutral semantic representation.</summary>
    public Dictionary<string, string> SourceProperties { get; } = [];

    public string? Name { get; set; }

    public double? Value { get; set; }
    /// <summary>One-sided comparison against Value, when configured.</summary>
    public HmiStateValueComparison? ValueComparison { get; set; }

    /// <summary>Inclusive upper bound for a range state; omitted for an exact value.</summary>
    public double? MaximumValue { get; set; }

    /// <summary>Used when no configured value or range matches.</summary>
    public bool IsDefault { get; set; }

    public HmiStateAccess? Access { get; set; }

    public HmiMultilingualText? Text { get; set; }

    public HmiFont? Font { get; set; }

    public string? TargetDisplay { get; set; }

    public string? ParameterFile { get; set; }

    public string? ParameterList { get; set; }

    public HmiDisplayParameterSource? ParameterSource { get; set; }

    public bool? PositionEnabled { get; set; }

    public double? PositionX { get; set; }

    public double? PositionY { get; set; }

    public bool? CaptionUsesDisplayName { get; set; }

    public string? ImageName { get; set; }

    public HmiImageSource? Image { get; set; }

    public string? AlternateImageName { get; set; }

    public HmiImageSource? AlternateImage { get; set; }

    public bool? ImageScaled { get; set; }

    public HmiColor? ImageColor { get; set; }

    public HmiColor? ImageBackgroundColor { get; set; }

    public bool? ImageBackgroundTransparent { get; set; }

    /// <summary>RGB key for the alternate/flashing picture, independent of the base image.</summary>
    public HmiColor? AlternateImageBackgroundColor { get; set; }

    public bool? AlternateImageBackgroundTransparent { get; set; }
    /// <summary>Transparency key for the basic picture, separate from background paint.</summary>
    public HmiPictureColorKey? ImageColorKey { get; set; }
    /// <summary>Transparency key for the flash picture, separate from background paint.</summary>
    public HmiPictureColorKey? AlternateImageColorKey { get; set; }

    public HmiHorizontalAlignment? ImageHorizontalAlignment { get; set; }

    public HmiVerticalAlignment? ImageVerticalAlignment { get; set; }

    public HmiColor? CaptionColor { get; set; }

    public HmiColor? CaptionBackgroundColor { get; set; }

    public HmiHorizontalAlignment? CaptionHorizontalAlignment { get; set; }

    public HmiVerticalAlignment? CaptionVerticalAlignment { get; set; }

    public bool? CaptionWordWrap { get; set; }

    public HmiColor? ForegroundColor { get; set; }

    public HmiColor? BackgroundColor { get; set; }

    public HmiColor? EndColor { get; set; }

    public double? GradientStop { get; set; }

    public string? GradientAxis { get; set; }

    public HmiGradientDirection? GradientDirection { get; set; }

    public HmiFillPattern? FillPattern { get; set; }

    public HmiColor? PatternColor { get; set; }

    public HmiColor? BorderColor { get; set; }

    public bool Blink { get; set; }

    public bool CaptionBlink { get; set; }

    public bool? CaptionBackgroundTransparent { get; set; }

    public bool ImageBlink { get; set; }

    public HmiBlinkRate? ImageBlinkRate { get; set; }
}
