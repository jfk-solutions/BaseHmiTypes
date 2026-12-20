namespace BaseHmiTypes.Screens.Base;

public abstract class HmiPaintedScreenItemBase : HmiScreenItemBase
{
    /// <summary>Eight screen-anchored rows as 16 hex digits, MSB left. Zero bits paint PatternColor and one bits use the background or bar value color.</summary>
    public HmiProperty<string>? BitmapPatternRows { get; set; }

    public HmiProperty<HmiColor>? ForegroundColor { get; set; }

    public HmiProperty<HmiColor>? AlternateForegroundColor { get; set; }

    public HmiProperty<HmiColor>? DisabledForegroundColor { get; set; }

    public HmiProperty<HmiColor>? DisabledForegroundShadowColor { get; set; }

    public HmiProperty<bool>? UseDisabledForegroundColor { get; set; }

    public HmiProperty<HmiColor>? BackgroundColor { get; set; }

    public HmiProperty<HmiColor>? AlternateBackgroundColor { get; set; }

    /// <summary>
    /// Gets or sets the foreground color used by a patterned background fill.
    /// </summary>
    public HmiProperty<HmiColor>? PatternColor { get; set; }

    public HmiProperty<HmiColor>? BorderColor { get; set; }

    public HmiProperty<HmiColor>? BorderBackgroundColor { get; set; }

    /// <summary>
    /// Gets or sets whether the background color is also used for the object's border.
    /// </summary>
    public HmiProperty<bool>? BorderUsesBackgroundColor { get; set; }

    public HmiProperty<HmiColor>? AlternateBorderColor { get; set; }

    public HmiProperty<double>? BorderWidth { get; set; }

    public HmiProperty<int>? BorderStyle { get; set; }

    public HmiProperty<bool>? FocusHighlight { get; set; }

    public HmiProperty<bool>? PointerHighlight { get; set; }

    public HmiProperty<bool>? BackgroundBlink { get; set; }

    /// <summary>Configured fill percentage, readable even when the fill animation is disabled.</summary>
    public HmiProperty<int>? FillPercent { get; set; }

    public HmiFillAnimation? FillAnimation { get; set; }

    public HmiColorAnimation? ColorAnimation { get; set; }

    public HmiThickness? Margin { get; set; }

    public HmiThickness? Padding { get; set; }
}
