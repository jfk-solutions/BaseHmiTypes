using BaseHmiTypes.Common;
using BaseHmiTypes.Converters.Html;
using BaseHmiTypes.Converters.WinCcMl;
using BaseHmiTypes.Screens;
using BaseHmiTypes.Screens.Base;
using BaseHmiTypes.Screens.Shapes;
using BaseHmiTypes.Screens.Widgets;
using BaseHmiTypes.Scripts;
using BaseHmiTypes.Tags;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace BaseHmiTypes.Tests;

[TestClass]
public sealed class WinCcMlConverterTests
{
    [TestMethod]
    public void StructureYamlPreservesNullLikeStringsAndWhitespace()
    {
        using var stream = typeof(WinCcMlConverterTests).Assembly
            .GetManifestResourceStream("BaseHmiTypes.Tests.Fixtures.wincc-ml-yaml.json")!;
        using var fixture = System.Text.Json.JsonDocument.Parse(stream);
        var root = fixture.RootElement;
        var members = root.GetProperty("members").EnumerateObject()
            .Select(m => new KeyValuePair<string, string?>(m.Name, m.Value.GetString()));

        var yaml = WinCcMlConverter.WriteType(root.GetProperty("name").GetString()!, members);
        Assert.AreEqual(root.GetProperty("expected").GetString(), yaml);
    }

    [TestMethod]
    public async Task PreviewFlashesTheSelectedMultiBitRow()
    {
        const ulong high = 1UL << 63;
        var table = new HmiValueMappingTable { ConditionType = "Bitmask" };
        var upper = new HmiValueMappingEntry
        {
            BitDynamizationType = "MultiBit", Condition = high, Relevant = high | 4,
            Value = new HmiColor(255, 0, 128, 0), AlternateValue = new HmiColor(255, 255, 0, 0),
            Flashing = true, FlashingRate = "Fast"
        };
        var lower = new HmiValueMappingEntry
        {
            BitDynamizationType = "MultiBit", Condition = 4, Relevant = high | 4,
            Value = new HmiColor(255, 0, 0, 255), AlternateValue = new HmiColor(255, 255, 0, 0),
            Flashing = false, BlinkIntervalMilliseconds = 125
        };
        table.Entries.Add(upper);
        table.Entries.Add(lower);
        Assert.IsTrue(table.TryEvaluate(high | 1, out var match));
        Assert.AreSame(upper, match);
        Assert.IsTrue(table.TryEvaluate(high | 4, out match));
        Assert.IsNull(match);
        Assert.IsTrue(table.TryEvaluate(high | 1, HmiMultiBitSelection.LowestSetBit, out match));
        Assert.IsNull(match);
        Assert.IsTrue(table.TryEvaluate(high | 4, HmiMultiBitSelection.LowestSetBit, out match));
        Assert.AreSame(lower, match);
        Assert.IsTrue(table.TryEvaluate(long.MinValue, HmiMultiBitSelection.LowestSetBit, out match));
        Assert.AreSame(upper, match);
        Assert.AreEqual(2000d, new HmiValueMappingEntry { Flashing = true, FlashingRate = "Slow" }.GetFlashPeriodMilliseconds());
        Assert.AreEqual(1000d, new HmiValueMappingEntry { Flashing = true }.GetFlashPeriodMilliseconds());
        Assert.IsNull(lower.GetFlashPeriodMilliseconds());

        var screen = new HmiScreen { Name = "Screen", Width = 400, Height = 200 };
        var layer = new HmiLayer();
        layer.Items.Add(new HmiButton
        {
            Name = "Button", Width = 100, Height = 50,
            BackgroundColor = new HmiTagProperty<HmiColor>
            {
                TagName = "Flags",
                BindingSettings = new HmiPropertyBindingSettings { ValueConverter = new HmiValueConverter { MappingTable = table } }
            }
        });
        screen.Layers.Add(layer);
        var values = new Dictionary<string, object?> { ["Flags"] = high | 1 };
        var options = new HmiHtmlConvertOptions { TagValues = values };
        var renderer = new HmiScreenToHtmlConverter();
        var html = await renderer.ConvertAsync(screen, options: options);
        StringAssert.Contains(html, "hmi-background-color-flash 0.5s");
        StringAssert.Contains(html, "--hmi-background-color-off:");
        StringAssert.Contains(html, "--hmi-background-color-on:");

        options.MultiBitSelection = HmiMultiBitSelection.LowestSetBit;
        Assert.IsFalse((await renderer.ConvertAsync(screen, options: options)).Contains("hmi-background-color-flash 0.5s"));
        values["Flags"] = high | 4;
        Assert.IsFalse((await renderer.ConvertAsync(screen, options: options)).Contains("hmi-background-color-flash 0.25s"));
        upper.BlinkIntervalMilliseconds = 125;
        values["Flags"] = high;
        StringAssert.Contains(await renderer.ConvertAsync(screen, options: options), "hmi-background-color-flash 0.25s");
    }

    [TestMethod]
    public async Task PreviewUsesOrderedMappingRowsAndTypedDefault()
    {
        const ulong high = 1UL << 63;
        var first = new HmiValueMappingEntry
        {
            RangeType = "Range", From = high, To = high, Value = "Mapped caption",
            AlternateValue = "Alternate caption", Flashing = true, BlinkIntervalMilliseconds = 125
        };
        var table = new HmiValueMappingTable { ConditionType = "Range" };
        table.Entries.Add(first);
        table.Entries.Add(new HmiValueMappingEntry { RangeType = "From", From = high, Value = "Open range caption" });
        table.Entries.Add(new HmiValueMappingEntry { RangeType = "To", To = 0, Value = "Lower range caption" });
        Assert.IsTrue(table.TryEvaluate((double)high, out var match));
        Assert.AreSame(first, match);
        Assert.AreEqual(125d, match!.BlinkIntervalMilliseconds);
        Assert.IsTrue(table.TryEvaluate(high + 1, out match));
        Assert.AreSame(table.Entries[1], match);
        Assert.IsTrue(table.TryEvaluate(0, out match));
        Assert.AreSame(table.Entries[2], match);
        var bitTable = new HmiValueMappingTable { ConditionType = "Singlebit" };
        bitTable.Entries.Add(new HmiValueMappingEntry { BitDynamizationType = "SingleBit", Relevant = high, Condition = high, Value = false });
        Assert.IsTrue(bitTable.TryEvaluate(high + 1, out match));
        Assert.AreSame(bitTable.Entries[0], match);
        Assert.IsTrue(bitTable.TryEvaluate(1, out match));
        Assert.IsNull(match);

        var screen = new HmiScreen { Name = "Screen", Width = 400, Height = 200 };
        var layer = new HmiLayer();
        layer.Items.Add(new HmiButton
        {
            Name = "Button", Width = 100, Height = 50,
            Visible = new HmiTagProperty<bool>
            {
                TagName = "Visibility", StaticValue = true,
                BindingSettings = new HmiPropertyBindingSettings
                {
                    ValueConverter = new HmiValueConverter { MappingTable = bitTable, DefaultValue = true }
                }
            },
            Text = new HmiTagProperty<HmiMultilingualText>
            {
                TagName = "Status",
                StaticValue = HmiMultilingualText.FromText("Static caption"),
                BindingSettings = new HmiPropertyBindingSettings
                {
                    ValueConverter = new HmiValueConverter { MappingTable = table, DefaultValue = "Default caption" }
                }
            }
        });
        screen.Layers.Add(layer);

        var renderer = new HmiScreenToHtmlConverter();
        var values = new Dictionary<string, object?>();
        var options = new HmiHtmlConvertOptions { TagValues = values };
        StringAssert.Contains(await renderer.ConvertAsync(screen, options: options), ">Static caption<");
        values["Status"] = high;
        StringAssert.Contains(await renderer.ConvertAsync(screen, options: options), ">Mapped caption<");
        values["Status"] = 1;
        StringAssert.Contains(await renderer.ConvertAsync(screen, options: options), ">Default caption<");
        values["Visibility"] = high;
        Assert.IsFalse((await renderer.ConvertAsync(screen, options: options)).Contains(">Default caption<"));
    }

    [TestMethod]
    public void WritesLegacyPanelScreenAndMultilingualTextFromSharedModel()
    {
        var screen = new HmiScreen { Name = "Overview", Width = 640, Height = 480, SourceFormat = "WinCC flexible" };
        var text = HmiMultilingualText.FromText("Start: motor #1", 1033);
        text.Texts[1031] = "Motor 1 starten";
        var layer = new HmiLayer { Name = "Controls" };
        layer.Items.Add(new HmiButton { Name = "Start", X = 15, Y = 20, Width = 100, Height = 50, Text = text });
        screen.Layers.Add(layer);

        var result = WinCcMlConverter.WriteScreen(screen, "Overview");

        StringAssert.Contains(result[".screen.hmi.yml"], "ObjectType: HmiButton");
        StringAssert.Contains(result[".screen.hmi.yml"], "Text: TextLibrary.Text_1");
        StringAssert.Contains(result[".screen.TextLibrary.hmi.yml"], "Motor 1 starten");
        StringAssert.Contains(result[".screen.TextLibrary.hmi.yml"], "Start: motor #1");
    }

    [TestMethod]
    public void MigratesLegacyScreenAndReportsUnsupportedBehavior()
    {
        var screen = new HmiScreen { Name = "Overview", SourceFormat = "WinCC flexible" };
        var layer = new HmiLayer { Name = "Controls" };
        var text = new HmiText { Name = "Title", Text = HmiMultilingualText.FromText("Production", 1033) };
        var button = new HmiButton { Name = "Start", Visible = new HmiTagProperty<bool> { TagName = "Ready" } };
        button.Events.Add(new HmiEventBinding
        {
            EventName = "Click",
            Action = new HmiTextScriptAction { Language = HmiScriptLanguage.VBScript, SourceCode = "StartMotor" }
        });
        layer.Items.Add(text);
        layer.Items.Add(button);
        screen.Layers.Add(layer);
        var diagnostics = new List<string>();

        var files = WinCcMlConverter.WriteScreenForMigration(screen, "Overview", diagnostics.Add);

        StringAssert.Contains(files[".screen.hmi.yml"], "ObjectType: HmiTextItem");
        StringAssert.Contains(files[".screen.hmi.yml"], "Tag: Ready");
        StringAssert.Contains(files[".screen.TextLibrary.hmi.yml"], "Production");
        Assert.IsFalse(files.ContainsKey(".screen.VirtualEventModule.hmi.js"));
        StringAssert.Contains(diagnostics.Single(), "Click on Start");
    }

    [TestMethod]
    public void WritesV21DirectExportTagTableWithScopeAndUnusedTag()
    {
        var table = new HmiTagTable();
        table.Tags.Add(new HmiTag { Name = "Enabled", DataType = "Bool", Scope = "Session", InitialValue = "0", ExternalReferenceCount = 1 });
        table.Tags.Add(new HmiTag { Name = "Unused", DataType = "Int", ExternalReferenceCount = 0 });

        var expected = """
            #Version: 2.0
            #DirectExport

            SimpleTags:
              Enabled:
                ObjectType: HmiSimpleTag
                DataType: Bool
                Scope: Session
                AcquisitionCycle: T1s
                AccessMode: SymbolicAccess
                MaxLength: 1
                InitialValue: False

              Unused:
                ObjectType: HmiSimpleTag
                DataType: Int
                AcquisitionCycle: T1s
                AccessMode: SymbolicAccess
                Active: False
                MaxLength: 2
            """;
        Assert.AreEqual(expected.ReplaceLineEndings("\r\n") + "\r\n\r\n", WinCcMlConverter.WriteTags(table)[".hmi.yml"]);
    }

    [TestMethod]
    public void WritesInheritedInternalTagMembersAndExplicitEmptyComment()
    {
        var table = new HmiTagTable();
        table.Tags.Add(new HmiTag { Name = "Drive", StructureType = "DriveType", Comment = "" });
        table.Tags.Add(new HmiTag {
            Name = "Drive.Speed", DataType = "Int", ExternalReferenceCount = 1, MinimumValue = 10, Lower1 = "15"
        });
        table.Tags.Add(new HmiTag { Name = "Drive.Enabled", DataType = "Bool", ExternalReferenceCount = 0 });

        var expected = """
            #Version: 2.0
            #DirectExport

            StructureTags:
              Drive:
                ObjectType: HmiStructureTag
                DataType: Struct
                Comment: _
                StructureType: DriveType
                .Speed:
                  ObjectType: HmiSimpleTagMember
                  DataType: Int
                  AcquisitionCycle: ''
                  AccessMode: AbsoluteAccess
                  InitialMinValue: 10
                  Thresholds:
                    Lower Threshold:
                      ObjectType: HmiThreshold
                      Mode: LowLimit
                      InitialValue: 15
                .Enabled:
                  ObjectType: HmiSimpleTagMember
                  AcquisitionCycle: ''
                  AccessMode: AbsoluteAccess
                  DataType: Bool
                  Active: False
                  MaxLength: 1
            """;
        Assert.AreEqual(expected.Replace("Comment: _", "Comment: ").ReplaceLineEndings("\r\n") + "\r\n\r\n",
            WinCcMlConverter.WriteTags(table)[".hmi.yml"]);
    }

    [TestMethod]
    public void WritesVisualDetailsAndScreenScriptContextFromTheModel()
    {
        var screen = new HmiScreen { Name = "Overview",
            ScriptContext = new HmiScreenScriptContext { TriggerGlobalCode = "let cycle = 1;" } };
        var layer = new HmiLayer { Name = "Controls" };
        var first = new HmiButton { Name = "First", VisualDetails = new HmiVisualDetails { SourceOrder = 0 } };
        var second = new HmiButton { Name = "Second", VisualDetails = new HmiVisualDetails { SourceOrder = 1 } };
        first.VisualDetails.Properties["BackColor"] =
            new HmiVisualResourceReference(HmiVisualResourceKind.PaletteColor, "Plant", "Ready");
        var padding = new HmiVisualPart("HmiPaddingPart");
        padding.Properties["Left"] = 8;
        first.VisualDetails.Properties["Padding"] = padding;
        layer.Items.Add(second);
        layer.Items.Add(first);
        screen.Layers.Add(layer);

        var files = WinCcMlConverter.WriteScreen(screen, "Overview");
        var yaml = files[".screen.hmi.yml"];

        Assert.IsTrue(yaml.IndexOf("First:", StringComparison.Ordinal) < yaml.IndexOf("Second:", StringComparison.Ordinal));
        StringAssert.Contains(yaml, "BackColor AS Ref: Plant.Ready");
        StringAssert.Contains(yaml, "ObjectType: HmiPaddingPart\r\n              Left: 8");
        StringAssert.StartsWith(files[".screen.VirtualTriggerModule.hmi.js"], "let cycle = 1;");
    }

    [TestMethod]
    public void WritesGlobalScriptDescriptorAndPreservesFunctionBody()
    {
        var script = new HmiScript { Name = "Control", Language = HmiScriptLanguage.JavaScript };
        var action = new HmiTextScriptAction { FunctionName = "ReadState", SourceCode = "\n  return enabled;", Async = true };
        script.Module = new HmiScriptModule { GlobalCode = "let enabled = false;\n" };
        script.Module.Functions.Add(action);

        var result = WinCcMlConverter.WriteObject(script, "Control");

        const string descriptor = "#Version: 2.0\r\n#DirectExport\r\n\r\nScriptModules:\r\n" +
            "  Control:\r\n    ObjectType: HmiScriptModule\r\n    ScriptFile: Control.hmi.js\r\n\r\n";
        Assert.AreEqual(descriptor, result[".hmi.yml"]);
        StringAssert.StartsWith(result[".hmi.js"], "let enabled = false;\r\n/*<auto-generated>");
        StringAssert.EndsWith(result[".hmi.js"], "export async function ReadState() {\r\n  return enabled;\r\n}\r\n");
    }

    [TestMethod]
    public void WritesScreenItemsAndTextReferencesInDocumentOrder()
    {
        var screen = new HmiScreen { Name = "Overview" };
        var layer = new HmiLayer { Name = "Layer_0" };
        layer.Items.Add(new HmiButton { Id = "10", Name = "Second", Text = HmiMultilingualText.FromText("Second button", 1033) });
        layer.Items.Add(new HmiButton { Id = "20", Name = "First", Text = HmiMultilingualText.FromText("First button", 1033) });
        screen.Layers.Add(layer);
        var order = new Dictionary<string, int> { ["20"] = 0, ["10"] = 1 };
        var fields = new Dictionary<string, IReadOnlyDictionary<string, object>>
        {
            ["20"] = new Dictionary<string, object> { ["BackColor AS Ref"] = "DefaultColorPalette.Basic 100" }
        };

        var files = WinCcMlConverter.WriteScreen(screen, "Overview", itemOrder: order, documentProperties: fields);
        var yaml = files[".screen.hmi.yml"];
        var texts = files[".screen.TextLibrary.hmi.yml"];
        Assert.IsTrue(yaml.IndexOf("First:", StringComparison.Ordinal) < yaml.IndexOf("Second:", StringComparison.Ordinal));
        StringAssert.Contains(yaml, "ObjectType: HmiButton\r\n            BackColor AS Ref: DefaultColorPalette.Basic 100");
        Assert.IsTrue(texts.IndexOf("First button", StringComparison.Ordinal) < texts.IndexOf("Second button", StringComparison.Ordinal));
    }
}
