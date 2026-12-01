namespace BaseHmiTypes.Screens.Base;

using BaseHmiTypes.Common;
using BaseHmiTypes.Scripts;
using BaseHmiTypes.Screens.Widgets;

public abstract class HmiScreenItemBase : HmiScreenModelBase
{
    public string? Description { get; set; }

    public bool? IsWallpaper { get; set; }

    /// <summary>Indicates that this item stores screen data and has no visual representation.</summary>
    public virtual bool IsNonVisual => false;

    public bool? IsReferenceObject { get; set; }

    public HmiReferenceObjectSettings? ReferenceObject { get; set; }

    /// <summary>Gets the global-object parameter definitions declared by this base object.</summary>
    public IList<HmiScreenParameter> Parameters { get; } = new List<HmiScreenParameter>();

    /// <summary>Gets the source connections assigned directly to this object.</summary>
    public IList<HmiObjectConnection> Connections { get; } = new List<HmiObjectConnection>();

    public HmiScriptExposureMode? ScriptExposureMode { get; set; }

    public string? SourceFormat { get; set; }

    public byte[]? SourceData { get; set; }

    public Dictionary<string, string> SourceProperties { get; } = [];

    public HmiProperty<double> X { get; set; } = 0;

    public HmiProperty<double> Y { get; set; } = 0;

    public HmiProperty<double> Width { get; set; } = 0;

    public HmiProperty<double> Height { get; set; } = 0;

    public HmiProperty<bool> Visible { get; set; } = true;

    public HmiProperty<bool> Enabled { get; set; } = true;

    /// <summary>
    /// Gets or sets the source polarity for an optional enabled-state expression.
    /// A value of true means that a true expression enables the object.
    /// </summary>
    public bool? EnabledWhenExpressionIsTrue { get; set; }

    public HmiProperty<double>? Opacity { get; set; }
    /// <summary>Transparency binding expressed as a percentage from opaque to invisible.</summary>
    public HmiProperty<double>? TransparencyPercent { get; set; }

    /// <summary>
    /// Gets or sets whether the object's border adapts to the size of its rendered content.
    /// </summary>
    public HmiProperty<bool>? AdaptBorderToContent { get; set; }

    public HmiProperty<double>? RotationAngle { get; set; }

    public HmiProperty<double>? RotationCenterX { get; set; }

    public HmiProperty<double>? RotationCenterY { get; set; }
    /// <summary>Horizontal pivot binding measured from the left edge in percent.</summary>
    public HmiProperty<double>? RotationCenterXPercent { get; set; }
    /// <summary>Vertical pivot binding measured from the top edge in percent.</summary>
    public HmiProperty<double>? RotationCenterYPercent { get; set; }

    public HmiRangeAnimation? HorizontalPositionAnimation { get; set; }

    public HmiRangeAnimation? VerticalPositionAnimation { get; set; }

    public HmiRangeAnimation? WidthAnimation { get; set; }

    public HmiRangeAnimation? HeightAnimation { get; set; }

    public HmiRangeAnimation? RotationAnimation { get; set; }

    public HmiSliderAnimation? HorizontalSliderAnimation { get; set; }

    public HmiSliderAnimation? VerticalSliderAnimation { get; set; }

    public HmiAffineTransform? Transform { get; set; }

    public HmiProperty<int>? TabIndex { get; set; }

    public string? SecurityCode { get; set; }

    public HmiProperty<bool>? KeyNavigation { get; set; }

    public HmiProperty<HmiMultilingualText>? ToolTipText { get; set; }

    public HmiProperty<bool>? CanBeGrouped { get; set; }

    public HmiElectronicSignatureSettings? ElectronicSignature { get; set; }

    public HmiVariableConfirmationSettings? VariableConfirmation { get; set; }

    public HmiTouchAreaShape? TouchAreaShape { get; set; }

    public HmiConfirmationDialogSettings? TouchConfirmationDialog { get; set; }

    public IList<HmiEventBinding> Events { get; } = new List<HmiEventBinding>();
    public HmiProperty<string>? Authorization { get; set; }

    public HmiProperty<bool>? RequireExplicitUnlock { get; set; }

    public HmiProperty<string>? CurrentQuality { get; set; }

    public HmiProperty<string>? RotationCenterPlacement { get; set; }

    public HmiProperty<bool>? ShowFocusVisual { get; set; }

    public HmiProperty<string>? StyleItemClass { get; set; }

    public HmiProperty<bool>? VisualizeQuality { get; set; }

}
