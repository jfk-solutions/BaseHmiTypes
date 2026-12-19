namespace BaseHmiTypes.Screens.Base;

public abstract class HmiLayoutContainerBase : HmiPaintedScreenItemBase
{
    public HmiChildCoordinateSpace ChildCoordinateSpace { get; set; } = HmiChildCoordinateSpace.ParentRelative;

    // Fixed design origin for absolute children when the container moves at runtime.
    public double? ChildOriginX { get; set; }
    public double? ChildOriginY { get; set; }

    public IList<HmiScreenItemBase> Items { get; } = new List<HmiScreenItemBase>();
}
