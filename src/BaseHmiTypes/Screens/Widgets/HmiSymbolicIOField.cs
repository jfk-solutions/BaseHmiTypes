using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Screens.Widgets;

public class HmiSymbolicIOField : HmiTextWidgetBase
{
    public HmiProperty<string>? ResourceList { get; set; }
    public HmiProperty<string>? GraphicListReference { get; set; }
    /// <summary>Shows an icon when a manually configured picture state has no picture to display.</summary>
    public bool ShowMissingPicturePlaceholder { get; set; }
    /// <summary>For unmatched inline values, use the closest lower configured value or the lowest configured value.</summary>
    public bool UsePrecedingInlineState { get; set; }
    /// <summary>Overrides flashing for inline picture states when configured.</summary>
    public HmiProperty<bool>? PictureFlashEnabled { get; set; }
    /// <summary>Overrides the flash rate for inline picture states when configured.</summary>
    public HmiProperty<HmiBlinkRate>? PictureFlashRate { get; set; }
    public HmiProperty<int>? SelectedIndex { get; set; }
    public HmiSymbolicIOField()
    {
        HmiObjectType = BaseHmiTypes.Screens.Base.HmiObjectType.HmiSymbolicIOField;
    }

    public IList<HmiState> States { get; } = new List<HmiState>();

    /// <summary>Configured dropdown entries and their range/bit selection policy.</summary>
    public BaseHmiTypes.TextGraphicLists.HmiTextList? TextList { get; set; }

    /// <summary>
    /// Gets or sets the number of configured states, excluding any error state.
    /// </summary>
    public HmiProperty<int>? ConfiguredStateCount { get; set; }

    public HmiProperty<HmiStateTriggerMode>? StateTriggerMode { get; set; }
    /// <summary>Bit index used by the single-bit state trigger. Bit zero is the default.</summary>
    public HmiProperty<int>? StateBitNumber { get; set; }

    public HmiProperty<double>? Value { get; set; }
    /// <summary>Caption to display when the current value matches neither a state nor a default.</summary>
    public string? UnmatchedValueText { get; set; }

    public HmiProperty<string>? MessageFile { get; set; }

    public HmiProperty<bool>? UseVariableMessageFile { get; set; }

    public HmiProperty<bool>? UseEchoMessage { get; set; }

    public HmiProperty<string>? EchoMessage { get; set; }

    public HmiProperty<int>? Mode { get; set; }

    public HmiProperty<bool>? ShowDropDownButton { get; set; }

    public HmiProperty<bool>? ShowDropDownList { get; set; }
    public HmiProperty<int>? VisibleRowCount { get; set; }
    public HmiProperty<HmiTextListSort>? TextListSort { get; set; }

    public HmiProperty<HmiColor>? SelectionForegroundColor { get; set; }
    public HmiProperty<HmiColor>? SelectionBackgroundColor { get; set; }
    public HmiProperty<HmiColor>? ListForegroundColor { get; set; }
    public HmiProperty<HmiColor>? ListBackgroundColor { get; set; }
    public HmiProperty<HmiListDividerStyle>? ListDividerStyle { get; set; }
    public HmiProperty<int>? ListDividerWidth { get; set; }
    public HmiProperty<HmiColor>? ListDividerColor { get; set; }
    public HmiProperty<HmiColor>? ListDividerBackgroundColor { get; set; }

    /// <summary>Draws borders wider than one pixel inside the frame when true, or centered on it when false.</summary>
    public HmiProperty<bool>? DrawStrokeInsideFrame { get; set; }
}
