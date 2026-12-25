namespace BaseHmiTypes.Screens.Base;

public class HmiCustomWidgetContainer : HmiLayoutContainerBase
{
    public IReadOnlyDictionary<string, object>? WidgetValues { get; set; }
    public HmiSceneAsset? Scene3D { get; set; }
    public HmiProperty<HmiSceneState>? SceneState { get; set; }
    public bool? ScriptDiagnostics { get; set; }

    public HmiCustomWidgetContainer()
    {
        HmiObjectType = BaseHmiTypes.Screens.Base.HmiObjectType.HmiCustomWidgetContainer;
    }

    public HmiProperty<bool>? Resizable { get; set; }
    public HmiProperty<bool>? Movable { get; set; }
    public HmiProperty<bool>? ShowWindowBorder { get; set; }
    public HmiProperty<bool>? ShowCaption { get; set; }
    public HmiProperty<bool>? ShowMaximizeButton { get; set; }
    public HmiProperty<bool>? ShowCloseButton { get; set; }
    public HmiProperty<bool>? AlwaysOnTop { get; set; }
    public HmiProperty<string>? HostedApplication { get; set; }
    public HmiProperty<string>? HostedTemplate { get; set; }
}

public sealed record HmiWidgetParameter(string Name, string Type);
public sealed record HmiWidgetEvent(string Description, IReadOnlyList<HmiWidgetParameter> Parameters);
public sealed record HmiWidgetContract(IReadOnlyDictionary<string, HmiWidgetEvent> Events,
    IReadOnlyDictionary<string, object> Defaults);

public sealed record HmiSceneAsset(string FileName, string DataUri, bool? AutoLoad = null,
    bool? EnableBackground = null, bool? DisableUserClick = null);
public sealed record HmiSceneState(IReadOnlyDictionary<string, HmiSceneObject> Objects, HmiSceneCamera? Camera = null);
public sealed record HmiSceneObject(HmiSceneBlink? Blink = null,
    IReadOnlyDictionary<string, HmiSceneMaterial>? Materials = null, double[]? Rotation = null);
public sealed record HmiSceneBlink(double Interval, string Color, string? OffColor = null);
public sealed record HmiSceneMaterial(string Color, bool Transparent, double Opacity);
public sealed record HmiSceneCamera(double[] Position, double[] Rotation, double[] Scale,
    double Fov, double Near, double Far, double Duration);
