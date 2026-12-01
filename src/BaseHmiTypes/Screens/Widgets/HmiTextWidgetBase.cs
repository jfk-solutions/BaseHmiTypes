using BaseHmiTypes.Common;
using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Screens.Widgets;

public abstract class HmiTextWidgetBase : HmiWidgetBase
{
    /// <summary>Keeps the field opaque until its configured opacity reaches zero.</summary>
    public bool KeepFieldOpaqueUnderPartialTransparency { get; set; }

    public HmiProperty<string>? ProcessValue { get; set; }
    public HmiProperty<string>? IOFieldType { get; set; }
    public HmiInputBehavior? InputBehavior { get; set; }

    public HmiProperty<HmiMultilingualText>? Text { get; set; }

    public HmiProperty<HmiMultilingualText>? AlternateText { get; set; }

    public HmiProperty<bool>? ReadOnly { get; set; }

    public HmiProperty<string>? OutputFormat { get; set; }

    public HmiProperty<string>? FormatPattern { get; set; }

    public HmiProperty<int>? FieldLength { get; set; }

    public HmiProperty<bool>? FitToLargest { get; set; }

    public HmiProperty<bool>? Resizable { get; set; }

    public HmiProperty<double>? ExtraHeightOffset { get; set; }

    public HmiProperty<HmiColor>? AboveUpperLimitColor { get; set; }

    public HmiProperty<HmiColor>? BelowLowerLimitColor { get; set; }
}
