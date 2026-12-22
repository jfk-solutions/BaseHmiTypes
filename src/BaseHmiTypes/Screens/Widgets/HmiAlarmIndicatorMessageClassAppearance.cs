using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Screens.Widgets;

public class HmiAlarmIndicatorMessageClassAppearance
{
    public string? Label { get; set; }
    public Dictionary<HmiAlarmIndicatorState, HmiAlarmIndicatorColors>? States { get; set; }

    public int Index { get; set; }

    public HmiProperty<bool>? IsTextFlashingRequired { get; set; }

    public HmiProperty<bool>? IsBackgroundFlashingRequired { get; set; }
}

public sealed record HmiAlarmIndicatorColors(
    HmiColor Foreground, HmiColor Background,
    HmiColor? AlternateForeground, HmiColor? AlternateBackground);
