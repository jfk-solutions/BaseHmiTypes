namespace BaseHmiTypes.Screens.Base;

public class HmiFillAnimation
{
    /// <summary>Controls whether filling is enabled. When omitted, filling is enabled.</summary>
    public HmiProperty<bool>? Enabled { get; set; }

    public string? Expression { get; set; }
    /// <summary>Identifies the tag when the fill expression is a direct tag reference.</summary>
    public string? ExpressionTagName { get; set; }

    /// <summary>Gets or sets the static value used to preview a dynamic expression.</summary>
    public double? ExpressionFallback { get; set; }

    public HmiAnimationRangeSource? RangeSource { get; set; }

    public double? ExpressionMinimum { get; set; }

    public double? ExpressionMaximum { get; set; }

    public string? ExpressionMinimumTag { get; set; }

    public string? ExpressionMaximumTag { get; set; }

    public double? FillMinimum { get; set; }

    public double? FillMaximum { get; set; }

    public HmiFillDirection? Direction { get; set; }
    /// <summary>Overrides the saved direction when the binding supplies a value.</summary>
    public HmiProperty<HmiFillDirection>? DirectionBinding { get; set; }

    public bool? InsideOnly { get; set; }
}
