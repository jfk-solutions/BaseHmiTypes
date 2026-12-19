using BaseHmiTypes.Converters.Html;
using BaseHmiTypes.Screens;
using BaseHmiTypes.Screens.Base;
using BaseHmiTypes.Screens.Shapes;

namespace BaseHmiTypes.Tests;

[TestClass]
public class SurfaceBitmapHtmlTests
{
    [TestMethod]
    [DataRow(false)]
    [DataRow(true)]
    public async Task BitmapMarksFollowNativePaletteAndTransparentSurfacesRemainEmpty(bool circle)
    {
        var screen = new HmiScreen();
        var layer = new HmiLayer();
        screen.Layers.Add(layer);
        HmiShapeBase shape = circle ? new HmiCircle() : new HmiRectangle();
        shape.Name = "Sample";
        shape.Width = 64;
        shape.Height = 64;
        shape.X = 3;
        shape.Y = 5;
        shape.FillPattern = HmiFillPattern.Dots;
        shape.BackgroundColor = HmiColor.FromArgb(255, 12, 34, 56);
        shape.PatternColor = HmiColor.FromArgb(255, 0, 255, 255);
        shape.SourceProperties["WinCC.BitmapPatternRows"] = "7FFFFFFFFFFFFFFE";
        layer.Items.Add(shape);

        async Task<string> Render()
        {
            var html = await new HmiScreenToHtmlConverter().ConvertAsync(screen);
            return Uri.UnescapeDataString(html.Substring(html.LastIndexOf("id=\"Sample\"", StringComparison.Ordinal)));
        }

        var output = await Render();
        StringAssert.Contains(output, "M0 0h1v1h-1ZM7 7h1v1h-1Z");
        StringAssert.Contains(output, "fill=\"#00FFFF\"");
        StringAssert.Contains(output, "#0C2238");
        StringAssert.Contains(output, circle ? "x=\"-3\" y=\"-5\"" : "background-position: -3px -5px");
        shape.FillPattern = HmiFillPattern.Transparent;
        Assert.IsFalse((await Render()).Contains("M0 0h1v1h-1Z"));
        shape.FillPattern = HmiFillPattern.GradientHorizontal;
        Assert.IsFalse((await Render()).Contains("radial-gradient"));
    }
}
