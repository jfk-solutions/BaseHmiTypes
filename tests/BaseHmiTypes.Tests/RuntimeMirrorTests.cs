using System.Net;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using BaseHmiTypes.Converters.Html;
using BaseHmiTypes.Projects;
using BaseHmiTypes.Screens;
using BaseHmiTypes.Screens.Base;
using BaseHmiTypes.Screens.Controls;
using BaseHmiTypes.Screens.Widgets;
using BaseHmiTypes.Tags;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace BaseHmiTypes.Tests;

[TestClass]
public class RuntimeMirrorTests
{
    private static async Task<string> Render(HmiHtmlConvertOptions options, params HmiScreenItemBase[] items)
    {
        var screen = new HmiScreen();
        var layer = new HmiLayer();
        screen.Layers.Add(layer);
        foreach (var item in items) layer.Items.Add(item);
        var html = await new HmiScreenToHtmlConverter().ConvertAsync(screen, options: options);
        return html.Substring(html.LastIndexOf("</script>", StringComparison.Ordinal) + 9);
    }

    private static JsonElement Attribute(string html, string name)
    {
        var match = Regex.Match(html, " " + name + "=\"([^\"]*)\"");
        Assert.IsTrue(match.Success, name);
        return JsonSerializer.Deserialize<JsonElement>(WebUtility.HtmlDecode(match.Groups[1].Value));
    }

    [TestMethod]
    public void MetadataKeepsUnsignedColorsAndOrderedRanges()
    {
        var device = new HmiDeviceInfo
        {
            DefaultColorPalette = [new(1, "Black", 0xff000000)],
            RootScreenMapping = new("Area", [new(0, 3, "Overview"), new(4, 5, "Detail")])
        };
        var copy = JsonSerializer.Deserialize<HmiDeviceInfo>(JsonSerializer.Serialize(device))!;
        Assert.AreEqual(0xff000000u, copy.DefaultColorPalette![0].Argb);
        Assert.AreEqual("Detail", copy.RootScreenMapping!.Ranges[1].Screen);
        Assert.AreEqual("001", new HmiTag { SimulationDefault = "001" }.SimulationDefault);
        Assert.AreEqual(HmiColor.FromArgb(255, 0, 120, 215), HmiColor.FromOleSystem(0x8000000d));
        Assert.AreEqual(HmiColor.FromOleSystem(0x8000000d), HmiColor.FromOleSystem(unchecked((int)0x8000000d)));
        Assert.IsNull(HmiColor.FromOleSystem(0x80000019));
        Assert.IsNull(HmiColor.FromOleSystem(0x180000000));
    }

    [TestMethod]
    public async Task SnapshotsPreserveEmptySeriesAndCaseSensitiveAlarmCells()
    {
        var html = await Render(new()
        {
            TrendSnapshot = _ => new(2, 4, false, []),
            AlarmSnapshot = _ => new()
            {
                Page = new(0, 3), ToolbarRequest = new(1, "Filter", 1033),
                Rows = [new() { Cells = new Dictionary<string, string> { ["MessageText"] = "<unsafe>" } }]
            }
        }, new HmiTrendControl(), new HmiAlarmControl(), new HmiAlarmLineControl());
        Assert.AreEqual(0, Attribute(html, "runtime-data").GetProperty("series").GetArrayLength());
        Assert.HasCount(2, Regex.Matches(html, " data-hmi-alarms="));
        var alarms = Attribute(html, "data-hmi-alarms");
        Assert.AreEqual("Filter", alarms.GetProperty("toolbarRequest").GetProperty("command").GetString());
        Assert.AreEqual("<unsafe>", alarms.GetProperty("rows")[0].GetProperty("cells").GetProperty("MessageText").GetString());
        Assert.DoesNotContain("<unsafe>", html);
    }

    [TestMethod]
    public async Task WidgetContentIsEscapedAndImagesStayIsolated()
    {
        var svg = Encoding.UTF8.GetBytes("<svg><script>bad()</script></svg>");
        var html = await Render(new()
        {
            SimulatedWidgetSvg = _ => svg,
            ScriptTrace = () => ["<trace>"],
            SimulatedWidgetEvents = (widget, _) => new(widget.Name == "events"
                ? new Dictionary<string, HmiWidgetEvent> { ["Start"] = new("<start>", [new("id", "number")]) }
                : new Dictionary<string, HmiWidgetEvent>())
        }, new HmiCustomWidgetContainer { Name = "events" }, new HmiCustomWidgetContainer(),
            new HmiCustomWidgetContainer { ScriptDiagnostics = true },
            new HmiCustomWidgetContainer
            {
                Scene3D = new("scene", "data:model/gltf-binary;base64,AA==", DisableUserClick: true),
                SceneState = new HmiSceneState(new Dictionary<string, HmiSceneObject> { ["Arm"] = new(Rotation: [0, 1, 0]) })
            });
        StringAssert.Contains(html, "data:image/svg+xml;base64," + Convert.ToBase64String(svg));
        StringAssert.Contains(html, "&lt;trace&gt;");
        StringAssert.Contains(html, "&lt;start&gt;");
        Assert.AreEqual("number", Attribute(html, "data-widget-parameters")[0].GetProperty("type").GetString());
        Assert.AreEqual(1, Attribute(html, "data-state").GetProperty("objects").GetProperty("Arm").GetProperty("rotation")[1].GetInt32());
        Assert.DoesNotContain("bad()", html);
    }

    [TestMethod]
    [DataRow("pie", "<path")]
    [DataRow("bar", "<rect")]
    [DataRow("radar", "<polygon")]
    public async Task OfficeContentIsLocalAndEscaped(string kind, string shape)
    {
        var html = await Render(new(), new HmiOcxControl
        {
            OfficeChart = new(kind, ["A", "B", "C"], [new([1, 2, 3], Color: "url(https://invalid.invalid)")], "<chart>")
        }, new HmiOcxControl { OfficeSheet = [["<cell>"]] });
        StringAssert.Contains(html, shape);
        StringAssert.Contains(html, "&lt;chart&gt;");
        StringAssert.Contains(html, "&lt;cell&gt;");
        Assert.DoesNotContain("invalid.invalid", html);
    }

    [TestMethod]
    public async Task RuntimeControlsAreIndexedAndProjectOnlyUrlsNeverNavigate()
    {
        var models = new Dictionary<string, object>();
        var combo = new HmiOcxControl { ComboBox = new HmiComboBoxState(["A", "B"], 1) };
        combo.Events.Add(new() { EventName = "PressRight" });
        var html = await Render(new() { ModelsByKey = models },
            combo, new HmiWebControl { ProjectDocumentsOnly = true, Url = "https://invalid.invalid" },
            new HmiOcxControl { PickerMode = "time", PickerValue = "2026-01-02T03:04:05" });
        Assert.IsTrue(models.ContainsValue(combo));
        StringAssert.Contains(html, "data-hmi-right-button=\"true\"");
        StringAssert.Contains(html, "selected=\"selected\">B");
        StringAssert.Contains(html, "value=\"03:04:05\"");
        Assert.DoesNotContain("<iframe", html);
    }

    [TestMethod]
    public async Task FittedFaceplateAndGraphUseHostData()
    {
        var html = await Render(new()
        {
            FaceplateResolver = (_, _) => new(new HmiFaceplateType { Width = 100, Height = 50 }),
            GraphSnapshot = _ => new("Graph", "Connected", 150, [new("<row>", Active: true)], true, "<svg/>")
        }, new HmiFaceplateContainer { Width = 200, Height = 150, FitToContainer = true },
            new HmiProcessDiagnosisGraphOverviewControl());
        StringAssert.Contains(html, "transform:scale(2,3)");
        StringAssert.Contains(html, "data-graph-open");
        StringAssert.Contains(html, "&lt;row&gt;");
        StringAssert.Contains(html, "data:image/svg+xml;base64,");
    }

    [TestMethod]
    public async Task SelectionAndDiagnosisHonorEmptyAndExplicitHostData()
    {
        var table = new HmiOnlineTableControl { SelectedId = 1 };
        table.Columns.Add(new() { Name = "ID" });
        var diagnosis = new HmiSystemDiagnosisControl
        {
            ConfiguredRows = [new Dictionary<string, string> { ["Text"] = "<diagnostic>" }]
        };
        diagnosis.ColumnDefinitions.Add(new() { SourceType = "Text" });
        var html = await Render(new()
        {
            OnlineTableRows = _ => [new Dictionary<string, object?> { ["ID"] = 1 }, new Dictionary<string, object?> { ["ID"] = 2 }],
            ArchiveSelection = _ => [2]
        }, table, diagnosis);
        StringAssert.Contains(html, "data-archive-id=\"1\" aria-selected=\"false\"");
        StringAssert.Contains(html, "data-archive-id=\"2\" aria-selected=\"true\"");
        StringAssert.Contains(html, "&lt;diagnostic&gt;");
        diagnosis.ConfiguredRows = [];
        Assert.DoesNotContain("Diagnostic data not loaded", (await Render(new(), diagnosis)));
    }

    [TestMethod]
    public async Task NullMeasurementsAndBreakMarkersReachTheRuntime()
    {
        var html = await Render(new()
        {
            TrendSnapshot = _ => new(1, 2, true, [new(1, [new(1, null), new(2, 5, BreakBefore: true)])])
        }, new HmiTrendControl());
        var points = Attribute(html, "runtime-data").GetProperty("series")[0].GetProperty("points");
        Assert.AreEqual(JsonValueKind.Null, points[0].GetProperty("value").ValueKind);
        Assert.IsTrue(points[1].GetProperty("breakBefore").GetBoolean());
    }

    [TestMethod]
    public async Task ClassicSliderIsInteractiveOnlyForIndexedProcessEvents()
    {
        var slider = new HmiSlider { SourceFormat = "WinCC Classic PDL" };
        slider.Events.Add(new() { EventName = "ProcessChanged" });
        slider.SourceProperties["WinCC.Slider.ContinuousChange"] = "true";
        Assert.DoesNotContain("data-hmi-continuous", (await Render(new(), slider)));
        StringAssert.Contains(await Render(new() { ModelsByKey = new Dictionary<string, object>() }, slider),
            "data-hmi-continuous=\"true\"");
    }

    private sealed class History : IHmiPerformanceHistory
    {
        public bool Attached => true;
        public HmiHistoryWindow Window(HmiPerformanceGanttTimeframe frame) => new(1, 10);
        public HmiStateChanges StateChanges(string source, IReadOnlyList<HmiHistoryState> states, HmiHistoryWindow? range)
            => new([2, 3], 8, 1, 0);
        public IReadOnlyList<HmiHistorySource> Sources(string tag, HmiHistoryWindow? range) => [new(tag, 1, 10, 9, 0, 0, 1, 1)];
    }

    [TestMethod]
    public async Task PerformanceHistorySumsOnlyExplicitCounters()
    {
        var view = new HmiPerformanceSelection
        {
            Equipment = [new("Machine", null, true)], Kpis = [new("Cycles", null, true)],
            Timeframes = [new("Shift", true, 2, null, null, 8, 2)],
            Indicators = [new("Machine", "Cycles",
                [new("Machine", "Run", "operand", "Speed", [new("Low", 0, 0), new("High", 1, 1)])],
                Formula: "Run.Low.Counter + Run.High.Counter", Outputs: [new("Hour", "Total")])]
        };
        var html = await Render(new() { PerformanceHistory = new History() }, new HmiOcxControl { Performance = view });
        StringAssert.Contains(html, "data-performance-counter-sum>5");
        StringAssert.Contains(html, "data-performance-result");
        StringAssert.Contains(html, "Shift");
    }

    private sealed class Project : HmiProjectBase, IHmiProjectDocumentProvider
    {
        public ValueTask<HmiProjectDocument?> GetProjectDocumentAsync(string name, CancellationToken cancellationToken)
            => new(new HmiProjectDocument("application/pdf", [1, 2, 3]));
    }

    [TestMethod]
    public async Task ForeignWindowsKeepSeparateModelsAndDetectInstanceCycles()
    {
        var parent = new HmiScreen { Id = "Main" };
        var child = new HmiScreen { Id = "Main" };
        var project = new Project();
        var parentModels = new Dictionary<string, object>();
        var childModels = new Dictionary<string, object>();
        var options = new HmiHtmlConvertOptions { ModelsByKey = parentModels };
        var childOptions = new HmiHtmlConvertOptions();
        options.ScreenWindowRuntime = (_, _) => new(new HmiScreenWindowRuntime(child, project, childOptions, childModels));
        childOptions.ScreenWindowRuntime = (_, _) => new(new HmiScreenWindowRuntime(parent, project, options, parentModels));
        parent.Layers.Add(new HmiLayer { Items = { new HmiScreenWindow() } });
        child.Layers.Add(new HmiLayer { Items =
        {
            new HmiWebControl { ProjectDocumentsOnly = true, Url = "report.pdf" },
            new HmiScreenWindow()
        } });
        var html = await new HmiScreenToHtmlConverter().ConvertAsync(parent, options: options);
        StringAssert.Contains(html, "data-hmi-report-pdf=\"AQID\"");
        StringAssert.Contains(html, "data-hmi-recursive-screen=\"Main\"");
        Assert.IsTrue(childModels.ContainsValue(child));
        Assert.IsFalse(parentModels.ContainsValue(child));
        Assert.IsFalse(parentModels.Keys.Intersect(childModels.Keys).Any());
        Assert.IsNull(childOptions.ModelsByKey);
    }

    [TestMethod]
    public async Task DateInputNeverOverridesMaskedText()
    {
        var calls = 0;
        var html = await Render(new()
        {
            CultureLcid = 1031,
            DateTimeInput = (_, locale) =>
            {
                calls++;
                Assert.AreEqual("de-DE", locale);
                return new("01.02.2026", "date", "2026-02-01");
            }
        }, new HmiIOField { MaskInput = true }, new HmiIOField { MaskInput = false });
        Assert.AreEqual(1, calls);
        StringAssert.Contains(html, "value=\"01.02.2026\"");
    }
}
