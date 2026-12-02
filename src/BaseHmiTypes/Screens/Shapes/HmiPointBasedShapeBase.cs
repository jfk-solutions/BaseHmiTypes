using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Screens.Shapes;

public abstract class HmiPointBasedShapeBase : HmiSurfaceShapeBase
{
    public HmiPointCoordinateSpace PointCoordinateSpace { get; set; } = HmiPointCoordinateSpace.ItemRelative;
    public HmiLineJoin? LineJoin { get; set; }
    public double? StrokeMiterLimit { get; set; }

    public IList<HmiPoint> Points { get; } = new List<HmiPoint>();
}
