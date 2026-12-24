using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Screens;

public class HmiScreenWindow : HmiWindowBase
{
    public HmiScreenWindow()
    {
        HmiObjectType = BaseHmiTypes.Screens.Base.HmiObjectType.HmiScreenWindow;
    }

    public HmiProperty<string>? ScreenId { get; set; }

    public HmiProperty<string>? ScreenName { get; set; }

    /// <summary>Device that owns the configured screen when it belongs to another runtime.</summary>
    public string? ScreenDeviceId { get; set; }
    public string? ScreenDeviceName { get; set; }

    /// <summary>Set to false to keep an unresolved screen ID from falling back to the display name.</summary>
    public bool? AllowScreenNameFallback { get; set; }
    /// <summary>Omits the window from the preview when it has no configured screen.</summary>
    public bool HideWhenScreenUnconfigured { get; set; }
    /// <summary>Prefix applied to tag values read by the referenced screen.</summary>
    public HmiProperty<string>? ScreenTagPrefix { get; set; }

    public HmiProperty<bool>? TabIntoWindow { get; set; }

    public HmiProperty<int>? StartupPosition { get; set; }

    public HmiProperty<int>? WindowState { get; set; }

    public HmiProperty<bool>? IsModal { get; set; }

    public HmiProperty<double>? OffsetLeft { get; set; }

    public HmiProperty<double>? OffsetTop { get; set; }

    /// <summary>
    /// Gets or sets whether the referenced screen is stretched to fill the configured window.
    /// </summary>
    public HmiProperty<bool>? FitScreenToWindow { get; set; }

    /// <summary>
    /// Gets or sets whether the window is resized to the referenced screen.
    /// </summary>
    public HmiProperty<bool>? FitWindowToScreen { get; set; }

    /// <summary>
    /// Gets or sets whether scroll bars are shown when the referenced screen exceeds the window.
    /// </summary>
    public HmiProperty<bool>? ShowScrollBars { get; set; }

    /// <summary>
    /// Gets or sets the referenced screen zoom as a percentage.
    /// </summary>
    public HmiProperty<double>? ZoomPercent { get; set; }
    public HmiProperty<bool>? InteractiveZooming { get; set; }

    /// <summary>
    /// Gets or sets the initial horizontal scroll position in pixels.
    /// </summary>
    public HmiProperty<double>? ScrollPositionLeft { get; set; }

    /// <summary>
    /// Gets or sets the initial vertical scroll position in pixels.
    /// </summary>
    public HmiProperty<double>? ScrollPositionTop { get; set; }
}
