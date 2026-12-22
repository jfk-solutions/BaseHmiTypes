using BaseHmiTypes.Converters.Html;
using BaseHmiTypes.Screens;
using BaseHmiTypes.Screens.Base;
using BaseHmiTypes.Screens.Widgets;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace BaseHmiTypes.Tests;

[TestClass]
public sealed class IconFontTests
{
    [TestMethod]
    public async Task EmbedOnlyOnScreensUsingIconFont()
    {
        var screen = new HmiScreen();
        var layer = new HmiLayer();
        screen.Layers.Add(layer);
        var font = new HmiFont { Name = "Arial" };
        layer.Items.Add(new HmiButton { Font = font });
        layer.Items.Add(new HmiButton { Font = font });
        var converter = new HmiScreenToHtmlConverter();
        Assert.IsFalse((await converter.ConvertAsync(screen)).Contains("data:font/woff2"));
        font.Name = "FontAwesome";
        var html = await converter.ConvertAsync(screen);
        Assert.AreEqual(2, html.Split("data:font/woff2;base64,d09GM").Length);
        StringAssert.Contains(html, "SIL OPEN FONT LICENSE");
    }
}
