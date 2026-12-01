using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Screens.Widgets;

public abstract class HmiSelectionGroupBase : HmiWidgetBase
{
    public IList<HmiState> States { get; } = new List<HmiState>();

    /// <summary>
    /// Gets or sets the number of configured states, excluding any error state.
    /// </summary>
    public HmiProperty<int>? ConfiguredStateCount { get; set; }

    public HmiProperty<HmiStateTriggerMode>? StateTriggerMode { get; set; }

    public HmiProperty<double>? Value { get; set; }

    /// <summary>
    /// Gets or sets the read-only runtime value that selects a state while the control is remotely operated.
    /// </summary>
    public HmiProperty<double>? Indicator { get; set; }

    public IList<HmiSelectionGroupItem> Items { get; } = new List<HmiSelectionGroupItem>();
    public HmiProperty<string>? TextListReference { get; set; }
    public HmiProperty<double>? TextListOutputValue { get; set; }
    public HmiProperty<HmiTextListSort>? TextListSort { get; set; }

    public HmiProperty<int>? SelectedIndex { get; set; }

    /// <summary>The one-based row number supplied by a native selection binding.</summary>
    public HmiProperty<double>? SelectedRowNumber { get; set; }

    public HmiProperty<int>? SelectionMode { get; set; }

    public HmiProperty<bool>? WrapAround { get; set; }

    public HmiProperty<bool>? WriteOnEnter { get; set; }

    /// <summary>
    /// Gets or sets the read-only runtime connection that selects remote control.
    /// A nonzero value enables remote control; zero leaves control with the operator.
    /// </summary>
    public HmiProperty<double>? RemoteAccess { get; set; }

    /// <summary>
    /// Gets or sets the write target that receives the value of the first visible state when the list scrolls.
    /// </summary>
    public HmiProperty<double>? TopPosition { get; set; }

    /// <summary>
    /// Gets or sets the array write target that receives the values of all visible states when the list scrolls.
    /// </summary>
    public HmiProperty<IReadOnlyList<double>>? VisibleStates { get; set; }

    public HmiEnterHandshakeSettings? EnterHandshake { get; set; }

    public HmiProperty<bool>? FlatIndicators { get; set; }
    public HmiProperty<double>? SelectionItemHeight { get; set; }

    public HmiProperty<HmiColor>? SelectionBackgroundColor { get; set; }

    public HmiProperty<HmiColor>? SelectionForegroundColor { get; set; }

    public HmiProperty<HmiColor>? EvenRowBackgroundColor { get; set; }

    public HmiProperty<HmiColor>? SelectionBorderColor { get; set; }

    public HmiProperty<double>? SelectionBorderWidth { get; set; }
}

public class HmiSelectionGroupItem
{
    public string? Text { get; set; }

    public HmiImageSource? Image { get; set; }

    public string? ImageName { get; set; }
}
