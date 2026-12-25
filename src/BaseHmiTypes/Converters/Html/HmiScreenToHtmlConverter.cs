using System.Globalization;
using System.Net;
using System.Text;
using BaseHmiTypes.Common;
using BaseHmiTypes.Images;
using BaseHmiTypes.Images.Converters;
using BaseHmiTypes.Projects;
using BaseHmiTypes.Screens;
using BaseHmiTypes.Screens.Base;
using BaseHmiTypes.Screens.Controls;
using BaseHmiTypes.Screens.Defaults;
using BaseHmiTypes.Screens.Shapes;
using BaseHmiTypes.Screens.Widgets;
using BaseHmiTypes.TextGraphicLists;

namespace BaseHmiTypes.Converters.Html;

public partial class HmiScreenToHtmlConverter
{
    private static readonly DateTimeOffset UnixEpoch = DateTimeOffset.FromUnixTimeSeconds(0);

    private static bool IsFinite(double value) => !double.IsNaN(value) && !double.IsInfinity(value);

    private static double Clamp(double value, double min, double max)
    {
        if (min > max)
            throw new ArgumentException("The minimum must not exceed the maximum.");

        return value < min ? min : value > max ? max : value;
    }

    private static int Clamp(int value, int min, int max)
    {
        if (min > max)
            throw new ArgumentException("The minimum must not exceed the maximum.");

        return value < min ? min : value > max ? max : value;
    }

    public async ValueTask<string> ConvertAsync(
        HmiScreenBase screen,
        IHmiProject? project = null,
        HmiHtmlConvertOptions? options = null,
        CancellationToken cancellationToken = default)
    {
        options ??= new HmiHtmlConvertOptions();
        var context = new HmiHtmlConvertContext(options, new HmiEffectivePropertyResolver(ResolveDefaultProfile(project)), new HashSet<string>(StringComparer.Ordinal));
        return await ConvertCoreAsync(screen, project, context, true, new List<HmiScreenBase>(), cancellationToken).ConfigureAwait(false);
    }

    private static HmiDefaultProfile ResolveDefaultProfile(IHmiProject? project)
    {
        switch (project?.Info.HmiProjectSoftwareType)
        {
            case HmiProjectSoftwareType.WinCCAdvanced:
                return HmiDefaultProfiles.WinCcAdvancedV21;
            case HmiProjectSoftwareType.WinCCUnified:
                return HmiDefaultProfiles.WinCcUnifiedV21;
            default:
                return HmiDefaultProfiles.Neutral;
        }
    }

    private async ValueTask<string> ConvertCoreAsync(
        HmiScreenBase screen,
        IHmiProject? project,
        HmiHtmlConvertContext context,
        bool includeRuntime,
        IList<HmiScreenBase> screenStack,
        CancellationToken cancellationToken,
        double zoomPercent = 100d)
    {
        if (includeRuntime && screen is HmiFaceplateType faceplateType)
            context = context.WithFaceplateInterfaceValues(Array.Empty<HmiFaceplateInterfaceValue>(), faceplateType.InterfaceProperties);

        if (screen is HmiCharacterScreen characterScreen)
            return ConvertCharacterScreen(characterScreen, context.Options);

        cancellationToken.ThrowIfCancellationRequested();
        if (context.Options.AncestorScreens.Any(active => ReferenceEquals(active, screen)) ||
            IsScreenInStack(screen, screenStack, project as IHmiScreenScopeProvider))
        {
            var placeholder = new StringBuilder("<div");
            AppendAttribute(placeholder, "class", context.Options.MissingScreenPlaceholderCssClass);
            AppendAttribute(placeholder, "data-hmi-recursive-screen", screen.Id ?? screen.Name ?? "anonymous");
            placeholder.Append(">Recursive screen reference: ")
                .Append(WebUtility.HtmlEncode(screen.Name ?? screen.Id ?? "Unnamed screen"))
                .Append("</div>");
            return placeholder.ToString();
        }

        screenStack.Add(screen);

        try
        {
            var html = new StringBuilder();
            if (includeRuntime && context.Options.IncludeMetaCharset)
                html.Append("<meta charset=\"utf-8\">");
            if (includeRuntime)
                AppendGlobalStyle(html);
            if (includeRuntime)
                AppendRuntimeModule(html);

            var backgroundImageUri = await ResolveImageUriAsync(screen.BackgroundImage, project, cancellationToken, context.Options.CultureLcid).ConfigureAwait(false);
            html.Append("<div");
            AppendAttribute(html, "id", screen.Name);
            AppendRuntimeKey(html, screen, context);
            AppendAttribute(html, "data-background-image", screen.BackgroundImage?.ImageName ?? screen.BackgroundImage?.ImageId);
            AppendStaticAttribute(html, "data-background-image-layout", screen.BackgroundImageLayout);
            AppendStaticAttribute(html, "data-fill-pattern-alignment", screen.FillPatternAlignment);
            html.Append(" style=\"position: relative; overflow: hidden;");
            AppendSize(html, screen.Width.GetStaticValueOrDefault(), screen.Height.GetStaticValueOrDefault());
            AppendScreenStyle(html, screen, backgroundImageUri);
            html.Append('"');
            AppendAttribute(html, "data-hmi-screen", "true");
            html.Append('>');

            var template = await ResolveTemplateAsync(screen, project, screenStack, cancellationToken, context.Options).ConfigureAwait(false);
            if (template != null)
                html.Append(await ConvertCoreAsync(template, project, context, false, screenStack, cancellationToken, zoomPercent).ConfigureAwait(false));

            foreach (var layer in screen.Layers)
            {
                var visibility = context.Options.UseRuntimeLayerVisibility ? layer.RuntimeVisible ?? layer.Visible : layer.Visible;
                var visible = visibility == null || ResolveStaticValue(visibility, context);
                if (context.Options.UseRuntimeLayerVisibility && (screen.SourceFormat == "TIA WinCC Unified" ||
                    screen.SourceProperties.TryGetValue("WinCC.Picture.ExtendedZoomingEnable", out var extended) && extended == "true"))
                    visible &= zoomPercent >= layer.VisibilityMinZoom.GetStaticValueOrDefault()
                        && zoomPercent <= layer.VisibilityMaxZoom.GetStaticValueOrDefault(double.PositiveInfinity);
                if (!context.Options.IncludeInvisibleItems && !visible)
                    continue;

                html.Append("<div");
                AppendAttribute(html, "id", layer.Name);
                AppendAttribute(html, "data-hmi-layer", "true");
                AppendRuntimeKey(html, layer, context);
                html.Append(" style=\"position: absolute; inset: 0; pointer-events: none;");
                if (context.Options.IncludeInvisibleItems && !visible)
                    html.Append("opacity: 0.5;");
                html.Append("\">");
                foreach (var item in layer.Items)
                    await AppendItemAsync(html, item, project, context, screenStack, cancellationToken).ConfigureAwait(false);
                html.Append("</div>");
            }

            html.Append("</div>");
            var result = html.ToString();
            if (includeRuntime && result.IndexOf("font-family: FontAwesome;", StringComparison.OrdinalIgnoreCase) >= 0)
                result = result.Insert(result.IndexOf("</style>", StringComparison.Ordinal), IconFont.Value);
            return result;
        }
        finally
        {
            screenStack.RemoveAt(screenStack.Count - 1);
        }
    }

    private static string ConvertCharacterScreen(HmiCharacterScreen screen, HmiHtmlConvertOptions options)
    {
        var html = new StringBuilder();
        if (options.IncludeMetaCharset) html.Append("<meta charset=\"utf-8\">");
        html.Append("<section class=\"hmi-character-screen\" aria-label=\"")
            .Append(WebUtility.HtmlEncode(screen.Name)).Append("\">");
        foreach (var entry in screen.Entries)
        {
            var text = options.CultureLcid is int lcid && entry.Text.Texts.TryGetValue(lcid, out var translated)
                ? translated : entry.Text.GetDefaultText();
            html.Append("<figure><figcaption>Entry ").Append(WebUtility.HtmlEncode(entry.Id))
                .Append("</figcaption><pre style=\"white-space:pre;overflow:auto;font:16px/1.4 monospace;padding:1em;background:#dce5bc;color:#182018;\">")
                .Append(WebUtility.HtmlEncode(text).Replace("\uFFFC", "<span title=\"Unresolved field\">&#9633;</span>"))
                .Append("</pre></figure>");
        }
        return html.Append("</section>").ToString();
    }

    private async ValueTask AppendItemAsync(
        StringBuilder html,
        HmiScreenItemBase item,
        IHmiProject? project,
        HmiHtmlConvertContext context,
        IList<HmiScreenBase> screenStack,
        CancellationToken cancellationToken)
    {
        if (item.IsNonVisual)
        {
            ReportItemDiagnostic(item, context, "NonVisual");
            return;
        }

        var canShowAutomatically = item is HmiTrendCompanion { AutoShow: { } autoShow } &&
            ResolveStaticValue(autoShow, context);
        if (!context.Options.IncludeInvisibleItems && item.Visible != null && !ResolveStaticValue(item.Visible, context) && !canShowAutomatically)
        {
            ReportItemDiagnostic(item, context, "Hidden");
            return;
        }

        context = context.WithSourceFormat(item.SourceFormat);
        var materializedReference = item.ReferenceObject?.MaterializedObject;
        if (materializedReference is not null && !ReferenceEquals(materializedReference, item))
        {
            ReportItemDiagnostic(item, context, "ReferenceObject");
            html.Append("<div");
            AppendCommonAttributes(html, item, context, additionalStyle: "overflow: hidden;");
            AppendAttribute(html, "class", "hmi-reference-object");
            AppendAttribute(html, "data-hmi-reference-source", item.ReferenceObject?.Source);
            html.Append(">");
            var childContext = context.WithPositionOffset(
                -materializedReference.X.GetStaticValueOrDefault() - context.PositionOffsetX,
                -materializedReference.Y.GetStaticValueOrDefault() - context.PositionOffsetY);
            await AppendItemAsync(
                html, materializedReference, project, childContext, screenStack, cancellationToken).ConfigureAwait(false);
            html.Append("</div>");
            return;
        }

        switch (item)
        {
            case HmiToggleSwitch toggleSwitch:
                ReportItemDiagnostic(item, context, "HmiToggleSwitch", false);
                await AppendToggleSwitchAsync(html, toggleSwitch, project, context, cancellationToken).ConfigureAwait(false);
                break;
            case HmiCheckBoxGroup checkBoxGroup:
                ReportItemDiagnostic(item, context, "HmiCheckBoxGroup", false);
                await AppendSelectionGroupAsync(html, "hmi-checkbox-group", checkBoxGroup, project, screenStack[screenStack.Count - 1], context, cancellationToken).ConfigureAwait(false);
                break;
            case HmiRadioButtonGroup radioButtonGroup:
                ReportItemDiagnostic(item, context, "HmiRadioButtonGroup", false);
                await AppendSelectionGroupAsync(html, "hmi-radio-button-group", radioButtonGroup, project, screenStack[screenStack.Count - 1], context, cancellationToken).ConfigureAwait(false);
                break;
            case HmiComboBox comboBox:
                ReportItemDiagnostic(item, context, "HmiComboBox", false);
                await AppendSelectionListAsync(html, comboBox, project, screenStack[screenStack.Count - 1], context, cancellationToken).ConfigureAwait(false);
                break;
            case HmiListBox listBox:
                ReportItemDiagnostic(item, context, "HmiListBox", false);
                await AppendSelectionListAsync(html, listBox, project, screenStack[screenStack.Count - 1], context, cancellationToken).ConfigureAwait(false);
                break;
            case HmiButton button:
                ReportItemDiagnostic(item, context, "HmiButton", false);
                await AppendButtonAsync(html, button, project, context, cancellationToken).ConfigureAwait(false);
                break;
            case HmiIOField ioField:
                ReportItemDiagnostic(item, context, "HmiIOField", false);
                AppendInput(html, ioField, context);
                break;
            case HmiSymbolicIOField symbolicIoField:
                ReportItemDiagnostic(item, context, "HmiSymbolicIOField", false);
                await AppendSymbolicInputAsync(html, symbolicIoField, project, screenStack[screenStack.Count - 1], context, cancellationToken).ConfigureAwait(false);
                break;
            case HmiTextBox textBox:
                ReportItemDiagnostic(item, context, "HmiTextBox", false);
                AppendTextBox(html, textBox, context);
                break;
            case HmiLabel label:
                ReportItemDiagnostic(item, context, "HmiLabel", false);
                AppendTextBlock(html, label, label.Text, context);
                break;
            case HmiText text:
                ReportItemDiagnostic(item, context, "HmiText", false);
                AppendTextBlock(html, text, text.Text, context);
                break;
            case HmiGraphicView graphicView:
                ReportItemDiagnostic(item, context, "HmiGraphicView", false);
                await AppendGraphicViewAsync(html, graphicView, project, context, cancellationToken).ConfigureAwait(false);
                break;
            case HmiRectangle rectangle:
                ReportItemDiagnostic(item, context, "HmiRectangle", false);
                AppendRectangle(html, rectangle, context);
                break;
            case HmiLine line:
                ReportItemDiagnostic(item, context, "HmiLine", false);
                AppendLine(html, line, context);
                break;
            case HmiPolyline polyline:
                ReportItemDiagnostic(item, context, "HmiPolyline", false);
                AppendPointShape(html, polyline, "polyline", false, context);
                break;
            case HmiPolygon polygon:
                ReportItemDiagnostic(item, context, "HmiPolygon", false);
                AppendPointShape(html, polygon, "polygon", true, context);
                break;
            case HmiCircleSegment circleSegment:
                ReportItemDiagnostic(item, context, "HmiCircleSegment", false);
                AppendCircularSegment(html, circleSegment, context);
                break;
            case HmiEllipseSegment ellipseSegment:
                ReportItemDiagnostic(item, context, "HmiEllipseSegment", false);
                AppendEllipticalSegment(html, ellipseSegment, context);
                break;
            case HmiCircularArc circularArc:
                ReportItemDiagnostic(item, context, "HmiCircularArc", false);
                AppendCircularArc(html, circularArc, context);
                break;
            case HmiEllipticalArc ellipticalArc:
                ReportItemDiagnostic(item, context, "HmiEllipticalArc", false);
                AppendEllipticalArc(html, ellipticalArc, context);
                break;
            case HmiCircle circle:
                ReportItemDiagnostic(item, context, "HmiCircle", false);
                AppendCircle(html, circle, context);
                break;
            case HmiEllipse ellipse:
                ReportItemDiagnostic(item, context, "HmiEllipse", false);
                AppendEllipse(html, ellipse, context);
                break;
            case HmiDynamicSvg dynamicSvg:
                ReportItemDiagnostic(item, context, "HmiDynamicSvg", false);
                AppendDynamicSvg(html, dynamicSvg, context);
                break;
            case HmiSlider slider:
                ReportItemDiagnostic(item, context, "HmiSlider", false);
                AppendSlider(html, slider, context);
                break;
            case HmiBar bar:
                ReportItemDiagnostic(item, context, "HmiBar", false);
                AppendBar(html, bar, context);
                break;
            case HmiScale scale:
                ReportItemDiagnostic(item, context, "HmiScale", false);
                AppendScale(html, scale, context);
                break;
            case HmiDateTimeField dateTimeField:
                ReportItemDiagnostic(item, context, "HmiDateTimeField", false);
                AppendDateTimeField(html, dateTimeField, context);
                break;
            case HmiClock clock:
                ReportItemDiagnostic(item, context, "HmiClock", false);
                AppendClock(html, clock, context);
                break;
            case HmiArrowIndicator arrowIndicator:
                ReportItemDiagnostic(item, context, "HmiArrowIndicator", false);
                AppendArrowIndicator(html, arrowIndicator, context);
                break;
            case HmiAlarmIndicator alarmIndicator:
                ReportItemDiagnostic(item, context, "HmiAlarmIndicator", false);
                AppendAlarmIndicator(html, alarmIndicator, context);
                break;
            case HmiGauge gauge:
                ReportItemDiagnostic(item, context, "HmiGauge", false);
                AppendGauge(html, gauge, context);
                break;
            case HmiTrendCompanion companion:
                ReportItemDiagnostic(item, context, "HmiTrendCompanion", false);
                AppendTrendCompanion(html, companion, context);
                break;
            case HmiTrendControlBase trendControl:
                ReportItemDiagnostic(item, context, "HmiTrendControlBase", false);
                AppendTrendControl(html, trendControl, context);
                break;
            case HmiSymbolContainer symbolContainer:
                ReportItemDiagnostic(item, context, "HmiSymbolContainer", false);
                await AppendSymbolContainerAsync(html, symbolContainer, project, context, screenStack, cancellationToken).ConfigureAwait(false);
                break;
            case HmiSymbolLibraryControl symbolLibraryControl:
                ReportItemDiagnostic(item, context, "HmiSymbolLibraryControl", false);
                AppendSymbolLibraryControl(html, symbolLibraryControl, context);
                break;
            case HmiGroup group:
                ReportItemDiagnostic(item, context, "HmiGroup", false);
                if (group.IsLogicGrouping)
                {
                    foreach (var child in group.Items)
                        await AppendItemAsync(html, child, project, context, screenStack, cancellationToken).ConfigureAwait(false);
                }
                else
                {
                    await AppendContainerAsync(html, group, group.Items, project, context, screenStack, cancellationToken).ConfigureAwait(false);
                }
                break;
            case HmiOcxControl ocxControl:
                ReportItemDiagnostic(item, context, "HmiOcxControl", false);
                await AppendOcxControlAsync(html, ocxControl, project, context, screenStack, cancellationToken).ConfigureAwait(false);
                break;
            case HmiDotNetControlContainer dotNetControl:
                ReportItemDiagnostic(item, context, "HmiDotNetControlContainer", false);
                await AppendDotNetControlAsync(html, dotNetControl, project, context, screenStack, cancellationToken).ConfigureAwait(false);
                break;
            case HmiUserViewControl userView:
                ReportItemDiagnostic(item, context, "HmiUserViewControl", false);
                await AppendUserViewControlAsync(html, userView, project, context, screenStack, cancellationToken).ConfigureAwait(false);
                break;
            case HmiLayoutContainerBase layoutContainer:
                ReportItemDiagnostic(item, context, "HmiLayoutContainerBase", false);
                await AppendContainerAsync(html, layoutContainer, layoutContainer.Items, project, context, screenStack, cancellationToken).ConfigureAwait(false);
                break;
            case HmiFaceplateContainer faceplateContainer:
                ReportItemDiagnostic(item, context, "HmiFaceplateContainer", false);
                await AppendFaceplateContainerAsync(html, faceplateContainer, project, context, screenStack, cancellationToken).ConfigureAwait(false);
                break;
            case HmiContainerBase container:
                ReportItemDiagnostic(item, context, "HmiContainerBase", false);
                await AppendContainerAsync(html, container, container.Items, project, context, screenStack, cancellationToken).ConfigureAwait(false);
                break;
            case HmiScreenWindow screenWindow:
                ReportItemDiagnostic(item, context, "HmiScreenWindow", false);
                await AppendScreenWindowAsync(html, screenWindow, project, context, screenStack, cancellationToken).ConfigureAwait(false);
                break;
            case HmiOnlineTableControl onlineTable:
                ReportItemDiagnostic(item, context, "HmiOnlineTableControl", false);
                AppendOnlineTableControl(html, onlineTable, context);
                break;
            case HmiPerformanceGanttControl performanceGantt:
                ReportItemDiagnostic(item, context, "HmiPerformanceGanttControl", false);
                AppendPerformanceGanttControl(html, performanceGantt, context);
                break;
            case HmiDataGridControl dataGridControl:
                ReportItemDiagnostic(item, context, "HmiDataGridControl", false);
                AppendDataGridControl(html, dataGridControl, context);
                break;
            case HmiOverviewParameterControl overviewControl:
                ReportItemDiagnostic(item, context, "HmiOverviewParameterControl", false);
                await AppendOverviewParameterControl(html, overviewControl, context, project, cancellationToken).ConfigureAwait(false);
                break;
            case HmiDetailedParameterControl parameterControl:
                ReportItemDiagnostic(item, context, "HmiDetailedParameterControl", false);
                await AppendDetailedParameterControl(html, parameterControl, context, project, cancellationToken).ConfigureAwait(false);
                break;
            case HmiStatusForceControl statusForce:
                ReportItemDiagnostic(item, context, "HmiStatusForceControl", false);
                AppendStatusForceControl(html, statusForce, context);
                break;
            case HmiRecipeControl recipeControl:
                ReportItemDiagnostic(item, context, "HmiRecipeControl", false);
                AppendRecipeControl(html, recipeControl, context);
                break;
            case HmiAuditTrailControl auditTrailControl:
                ReportItemDiagnostic(item, context, "HmiAuditTrailControl", false);
                AppendAuditTrailControl(html, auditTrailControl, context);
                break;
            case HmiRadarChartControl radarChartControl:
                ReportItemDiagnostic(item, context, "HmiRadarChartControl", false);
                AppendRadarChartControl(html, radarChartControl, context);
                break;
            case HmiProcessDiagnosisOverviewControl overview:
                ReportItemDiagnostic(item, context, "HmiProcessDiagnosisOverviewControl", false);
                AppendProcessDiagnosisControl(html, overview, "Overview", "Process diagnosis overview", context);
                break;
            case HmiProcessDiagnosisPlcCodeViewerControl codeViewer:
                ReportItemDiagnostic(item, context, "HmiProcessDiagnosisPlcCodeViewerControl", false);
                AppendProcessDiagnosisControl(html, codeViewer, "PlcCodeViewer", "PLC code viewer", context);
                break;
            case HmiProcessDiagnosisCriteriaAnalysisControl criteria:
                ReportItemDiagnostic(item, context, "HmiProcessDiagnosisCriteriaAnalysisControl", false);
                AppendProcessDiagnosisControl(html, criteria, "CriteriaAnalysis", "Criteria analysis", context);
                break;
            case HmiProcessDiagnosisGraphOverviewControl graphOverview:
                ReportItemDiagnostic(item, context, "HmiProcessDiagnosisGraphOverviewControl", false);
                AppendGraphOverviewControl(html, graphOverview, context);
                break;
            case HmiSystemDiagnosisControl systemDiagnosisControl:
                ReportItemDiagnostic(item, context, "HmiSystemDiagnosisControl", false);
                AppendSystemDiagnosisControl(html, systemDiagnosisControl, context);
                break;
            case HmiMediaControl mediaControl:
                ReportItemDiagnostic(item, context, "HmiMediaControl", false);
                AppendMediaControl(html, mediaControl, context);
                break;
            case HmiNcPartProgramControl ncProgram:
                ReportItemDiagnostic(item, context, "HmiNcPartProgramControl", false);
                AppendNcPartProgramControl(html, ncProgram, context);
                break;
            case HmiNcKeyboardControl ncKeyboard:
                ReportItemDiagnostic(item, context, "HmiNcKeyboardControl", false);
                AppendNcKeyboardControl(html, ncKeyboard, context);
                break;
            case HmiWebControl webControl:
                ReportItemDiagnostic(item, context, "HmiWebControl", false);
                await AppendWebControlAsync(html, webControl, project, context, cancellationToken).ConfigureAwait(false);
                break;
            case HmiAlarmLineControl alarmLineControl:
                ReportItemDiagnostic(item, context, "HmiAlarmLineControl", false);
                AppendAlarmLineControl(html, alarmLineControl, context);
                break;
            case HmiAlarmControl alarmControl:
                ReportItemDiagnostic(item, context, "HmiAlarmControl", false);
                AppendAlarmControl(html, alarmControl, context);
                break;
            case HmiTouchArea touchArea:
                ReportItemDiagnostic(item, context, "HmiTouchArea", false);
                AppendDiv(html, touchArea, null, null, context);
                break;
            case HmiUnkown unkown:
                ReportItemDiagnostic(item, context, "UnknownPlaceholder", true);
                AppendDiv(html, unkown, null, "Unkown:" + (unkown.Type ?? ""), context);
                break;
            default:
                ReportItemDiagnostic(item, context, "UnsupportedPlaceholder", true);
                AppendDiv(html, item, context.Options.UnsupportedItemPlaceholderCssClass, item.GetType().Name, context);
                break;
        }
    }

    private static void ReportItemDiagnostic(HmiScreenItemBase item, HmiHtmlConvertContext context, string route, bool placeholder = false)
    {
        var observer = context.Options.ItemDiagnostic;
        if (observer == null) return;
        item.SourceProperties.TryGetValue("TiaTypeName", out var type);
        item.SourceProperties.TryGetValue("Subtype", out var subtype);
        item.SourceProperties.TryGetValue("WinCC.Object.ClassName", out var className);
        item.SourceProperties.TryGetValue("WinCC.Object.ClassId", out var classId);
        observer(new HmiHtmlItemDiagnostic
        {
            ItemId = item.Id,
            ItemName = item.Name,
            ModelType = item.GetType().Name,
            HmiObjectType = item.HmiObjectType,
            SourceFormat = item.SourceFormat,
            NativeTypeName = type,
            NativeSubtype = subtype,
            NativeClassName = className,
            NativeClassId = classId,
            RendererRoute = route,
            IsPlaceholder = placeholder,
            ChildCount = item is HmiContainerBase container ? container.Items.Count : item is HmiLayoutContainerBase layout ? layout.Items.Count : 0,
            SourcePropertyNames = item.SourceProperties.Keys.OrderBy(key => key, StringComparer.Ordinal).ToArray()
        });
    }

    private async ValueTask AppendContainerAsync(
        StringBuilder html,
        HmiScreenItemBase container,
        IEnumerable<HmiScreenItemBase> items,
        IHmiProject? project,
        HmiHtmlConvertContext context,
        IList<HmiScreenBase> screenStack,
        CancellationToken cancellationToken)
    {
        var itemList = items as IReadOnlyCollection<HmiScreenItemBase> ?? items.ToArray();
        var isEmptyCustomWidget = container is HmiCustomWidgetContainer && itemList.Count == 0;
        var customWidget = container as HmiCustomWidgetContainer;
        var hasWindowChrome = customWidget != null && HasHostedWindowSettings(customWidget);
        html.Append("<div");
        AppendCommonAttributes(
            html,
            container,
            context,
            additionalStyle: hasWindowChrome
                ? CreateHostedWindowStyle(customWidget!, context)
                : isEmptyCustomWidget
                ? "display: flex; align-items: center; justify-content: center; overflow: hidden;"
                : null);
        if (customWidget != null)
        {
            AppendAttribute(html, "data-hmi-custom-widget-type", container.GetType().Name);
            AppendStaticAttribute(html, "data-window-resizable", customWidget.Resizable, context);
            AppendStaticAttribute(html, "data-window-movable", customWidget.Movable, context);
            AppendStaticAttribute(html, "data-window-border", customWidget.ShowWindowBorder, context);
            AppendStaticAttribute(html, "data-window-caption", customWidget.ShowCaption, context);
            AppendStaticAttribute(html, "data-window-maximize", customWidget.ShowMaximizeButton, context);
            AppendStaticAttribute(html, "data-window-close", customWidget.ShowCloseButton, context);
            AppendStaticAttribute(html, "data-window-always-on-top", customWidget.AlwaysOnTop, context);
            AppendStaticAttribute(html, "data-hosted-application", customWidget.HostedApplication, context);
            AppendStaticAttribute(html, "data-hosted-template", customWidget.HostedTemplate, context);
        }
        html.Append(">");
        if (hasWindowChrome && ResolveStaticValue(customWidget!.ShowCaption, context))
            AppendHostedWindowCaption(html, customWidget, context);
        if (isEmptyCustomWidget && (!hasWindowChrome || customWidget!.Scene3D != null ||
            (customWidget.ScriptDiagnostics == true && context.Options.ScriptTrace != null)))
            await AppendWidgetContentAsync(html, customWidget!, context.Options, cancellationToken).ConfigureAwait(false);
        else if (isEmptyCustomWidget)
            html.Append("<div class=\"hmi-hosted-window-content\" style=\"flex: 1 1 auto; display: grid; place-items: center; min-height: 0; overflow: hidden;\">")
                .Append(WebUtility.HtmlEncode(GetHostedWindowTitle(customWidget!, context)))
                .Append("</div>");
        if (container is HmiLayoutContainerBase { ChildCoordinateSpace: HmiChildCoordinateSpace.ScreenAbsolute } layoutContainer)
        {
            var childContext = context.WithPositionOffset(
                -(layoutContainer.ChildOriginX ?? layoutContainer.X.GetStaticValueOrDefault()),
                -(layoutContainer.ChildOriginY ?? layoutContainer.Y.GetStaticValueOrDefault()));
            foreach (var child in itemList)
                await AppendItemAsync(html, child, project, childContext, screenStack, cancellationToken).ConfigureAwait(false);
        }
        else
        {
            foreach (var child in itemList)
                await AppendItemAsync(html, child, project, context, screenStack, cancellationToken).ConfigureAwait(false);
        }
        html.Append("</div>");
    }

    private static bool HasHostedWindowSettings(HmiCustomWidgetContainer container) =>
        container.Resizable != null || container.Movable != null || container.ShowWindowBorder != null ||
        container.ShowCaption != null || container.ShowMaximizeButton != null || container.ShowCloseButton != null ||
        container.AlwaysOnTop != null || container.HostedApplication != null || container.HostedTemplate != null;

    private static string CreateHostedWindowStyle(HmiCustomWidgetContainer container, HmiHtmlConvertContext context)
    {
        var style = new StringBuilder("display: flex; flex-direction: column; overflow: hidden;");
        style.Append(ResolveStaticValue(container.ShowWindowBorder, context)
            ? "border: 1px solid #6b7280;"
            : "border: none;");
        if (ResolveStaticValue(container.Resizable, context))
            style.Append("resize: both;");
        if (ResolveStaticValue(container.AlwaysOnTop, context))
            style.Append("z-index: 2147483647;");
        return style.ToString();
    }

    private static string? GetHostedWindowTitle(
        HmiCustomWidgetContainer container,
        HmiHtmlConvertContext context)
    {
        var template = ResolveStaticValue(container.HostedTemplate, context);
        if (!string.IsNullOrWhiteSpace(template))
            return template;
        var application = ResolveStaticValue(container.HostedApplication, context);
        return string.IsNullOrWhiteSpace(application) ? container.Name : application;
    }

    private static void AppendHostedWindowCaption(
        StringBuilder html,
        HmiCustomWidgetContainer container,
        HmiHtmlConvertContext context)
    {
        html.Append("<div class=\"hmi-hosted-window-caption\" style=\"flex: 0 0 auto; display: flex; align-items: center; min-height: 22px; padding: 2px 4px; background: #d7dce3; color: #111827;");
        if (ResolveStaticValue(container.Movable, context))
            html.Append("cursor: move;");
        html.Append("\"><span style=\"flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;\">")
            .Append(WebUtility.HtmlEncode(GetHostedWindowTitle(container, context))).Append("</span>");
        if (ResolveStaticValue(container.ShowMaximizeButton, context))
            html.Append("<button type=\"button\" aria-label=\"Maximize\" disabled style=\"flex: 0 0 auto;\">□</button>");
        if (ResolveStaticValue(container.ShowCloseButton, context))
            html.Append("<button type=\"button\" aria-label=\"Close\" disabled style=\"flex: 0 0 auto;\">×</button>");
        html.Append("</div>");
    }

    private async ValueTask AppendOcxControlAsync(
        StringBuilder html,
        HmiOcxControl ocxControl,
        IHmiProject? project,
        HmiHtmlConvertContext context,
        IList<HmiScreenBase> screenStack,
        CancellationToken cancellationToken)
    {
        if (AppendEmbeddedControl(html, ocxControl, context)) return;
        html.Append("<div");
        AppendCommonAttributes(html, ocxControl, context, additionalStyle: "display: flex; flex-direction: column; overflow: hidden;");

        AppendAttribute(html, "data-ocx-guid", ocxControl.OcxGuid);
        AppendAttribute(html, "data-ocx-name", ocxControl.OcxName);
        AppendAttribute(html, "data-ocx-program-id", ocxControl.OcxProgramId);
        AppendAttribute(html, "data-ocx-file-name", ocxControl.OcxFileName);
        AppendAttribute(html, "data-ocx-file-version", ocxControl.OcxFileVersion);
        AppendAttribute(html, "data-ocx-type-library", ocxControl.OcxTypeLibrary);
        AppendAttribute(html, "data-ocx-type-library-version", ocxControl.OcxTypeLibraryVersion);
        AppendAttribute(html, "data-state-format", ocxControl.OcxStateFormat);
        AppendAttribute(html, "data-state-length", ocxControl.OcxState?.Length.ToString(CultureInfo.InvariantCulture));
        html.Append("><div style=\"flex: 0 0 auto; padding: 2px 4px; border-bottom: 1px solid currentColor;\">ActiveX control</div>")
            .Append("<div style=\"flex: 1 1 auto; display: grid; place-items: center; overflow: hidden;\">")
            .Append(WebUtility.HtmlEncode(ocxControl.OcxName ?? ocxControl.OcxProgramId ?? ocxControl.OcxFileName ?? "State preserved"))
            .Append("</div>");
        foreach (var child in ocxControl.Items)
            await AppendItemAsync(html, child, project, context, screenStack, cancellationToken).ConfigureAwait(false);
        html.Append("</div>");
    }

    private async ValueTask AppendDotNetControlAsync(
        StringBuilder html,
        HmiDotNetControlContainer dotNetControl,
        IHmiProject? project,
        HmiHtmlConvertContext context,
        IList<HmiScreenBase> screenStack,
        CancellationToken cancellationToken)
    {
        html.Append("<div");
        AppendCommonAttributes(html, dotNetControl, context, additionalStyle: "display: flex; flex-direction: column; overflow: hidden;");
        AppendAttribute(html, "data-host-technology", dotNetControl.HostTechnology);
        AppendAttribute(html, "data-state-length", dotNetControl.StateLength?.ToString(CultureInfo.InvariantCulture));
        var technology = string.IsNullOrWhiteSpace(dotNetControl.HostTechnology) ? ".NET" : dotNetControl.HostTechnology;
        html.Append("><div style=\"flex: 0 0 auto; padding: 2px 4px; border-bottom: 1px solid currentColor;\">")
            .Append(WebUtility.HtmlEncode(technology)).Append(" control</div>")
            .Append("<div style=\"flex: 1 1 auto; display: grid; place-items: center; overflow: hidden;\">Metadata preserved</div>");
        foreach (var child in dotNetControl.Items)
            await AppendItemAsync(html, child, project, context, screenStack, cancellationToken).ConfigureAwait(false);
        html.Append("</div>");
    }

    private async ValueTask AppendFaceplateContainerAsync(
        StringBuilder html,
        HmiFaceplateContainer faceplateContainer,
        IHmiProject? project,
        HmiHtmlConvertContext context,
        IList<HmiScreenBase> screenStack,
        CancellationToken cancellationToken)
    {
        HmiFaceplateType? resolved = null;
        if (context.Options.FaceplateResolver != null)
            resolved = await context.Options.FaceplateResolver(faceplateContainer, cancellationToken).ConfigureAwait(false);
        else if (project != null && !string.IsNullOrWhiteSpace(faceplateContainer.FaceplateId))
            resolved = await project.GetFaceplateAsync(faceplateContainer.FaceplateId!, cancellationToken).ConfigureAwait(false);

        if (context.Options.FaceplateResolver == null && resolved == null &&
            project != null &&
            !string.IsNullOrWhiteSpace(faceplateContainer.FaceplateName) &&
            !string.IsNullOrWhiteSpace(faceplateContainer.FaceplateVersion))
        {
            resolved = await project.GetFaceplateAsync(
                faceplateContainer.FaceplateName!,
                faceplateContainer.FaceplateVersion!,
                cancellationToken).ConfigureAwait(false);
        }

        html.Append("<div");
        var fit = faceplateContainer.FitToContainer == true;
        AppendCommonAttributes(html, faceplateContainer, context, additionalStyle: fit ? "overflow:hidden;" : null);
        html.Append(">");
        if (faceplateContainer.ShowTitle is not null && ResolveStaticValue(faceplateContainer.ShowTitle, context))
        {
            var titleStyle = new StringBuilder("position:absolute;inset:0 0 auto;z-index:1;overflow:hidden;white-space:nowrap;pointer-events:none;");
            AppendFontStyle(titleStyle, faceplateContainer.HeaderFont?.GetForCulture(context.CultureInfo?.LCID));
            if (faceplateContainer.CaptionColor is not null)
                titleStyle.Append("color:").Append(ToCss(ResolveStaticValue(faceplateContainer.CaptionColor, context))).Append(';');
            if (faceplateContainer.CaptionBackgroundColor is not null)
                titleStyle.Append("background-color:").Append(ToCss(ResolveStaticValue(faceplateContainer.CaptionBackgroundColor, context))).Append(';');
            html.Append("<div data-faceplate-title");
            AppendAttribute(html, "style", titleStyle.ToString());
            html.Append('>').Append(WebUtility.HtmlEncode(faceplateContainer.Title?.GetText(context.CultureInfo))).Append("</div>");
        }

        if (resolved == null)
        {
            html.Append("<div");
            AppendAttribute(html, "class", context.Options.MissingScreenPlaceholderCssClass);
            html.Append(">");
            html.Append(WebUtility.HtmlEncode(faceplateContainer.FaceplateName ?? faceplateContainer.FaceplateId ?? "Missing faceplate"));
            html.Append("</div>");
        }
        else
        {
            var childContext = context.WithFaceplateInterfaceValues(faceplateContainer.InterfaceValues, resolved.InterfaceProperties);
            var width = faceplateContainer.Width.GetStaticValueOrDefault();
            var height = faceplateContainer.Height.GetStaticValueOrDefault();
            var nativeWidth = resolved.Width.GetStaticValueOrDefault();
            var nativeHeight = resolved.Height.GetStaticValueOrDefault();
            var scale = fit && width > 0 && height > 0 && nativeWidth > 0 && nativeHeight > 0 &&
                (width != nativeWidth || height != nativeHeight);
            if (scale)
                html.Append("<div style=\"transform-origin:top left;transform:scale(")
                    .Append(ToCss(width / nativeWidth)).Append(',').Append(ToCss(height / nativeHeight)).Append(");\">");
            html.Append(await ConvertCoreAsync(resolved, project, childContext, false, screenStack, cancellationToken).ConfigureAwait(false));
            if (scale) html.Append("</div>");
        }

        html.Append("</div>");
    }

    private async ValueTask AppendSymbolContainerAsync(
        StringBuilder html,
        HmiSymbolContainer symbolContainer,
        IHmiProject? project,
        HmiHtmlConvertContext context,
        IList<HmiScreenBase> screenStack,
        CancellationToken cancellationToken)
    {
        var image = symbolContainer.Image.GetStaticValue();
        var imageUri = await ResolveImageUriAsync(image, project, cancellationToken, context.Options.CultureLcid).ConfigureAwait(false);

        html.Append("<div");
        AppendSymbolAttributes(html, symbolContainer, context);
        html.Append(">");

        if (!string.IsNullOrWhiteSpace(imageUri))
            AppendSymbolImage(html, symbolContainer, image!, imageUri!);

        foreach (var child in symbolContainer.Items)
            await AppendItemAsync(html, child, project, context, screenStack, cancellationToken).ConfigureAwait(false);

        html.Append("</div>");
    }

    private static async ValueTask<string?> ResolveImageUriAsync(
        HmiImageSource? image,
        IHmiProject? project,
        CancellationToken cancellationToken,
        int? cultureLcid = null)
    {
        if (image == null)
            return null;

        var uri = cultureLcid is int locale && image.LocalizedUris.TryGetValue(locale, out var localized) ? localized : image.Uri;
        if (!string.IsNullOrWhiteSpace(uri))
        {
            const string tiff = "data:image/tiff;base64,";
            const string tif = "data:image/tif;base64,";
            var prefix = uri!.StartsWith(tiff, StringComparison.OrdinalIgnoreCase) ? tiff
                : uri.StartsWith(tif, StringComparison.OrdinalIgnoreCase) ? tif : null;
            if (prefix != null)
            {
                try { return await new TiffToPngRenderer().RenderAsync(Convert.FromBase64String(uri.Substring(prefix.Length)), ".tif").ConfigureAwait(false); }
                catch (FormatException) { return null; }
            }
            return ResolveMetafileDataUri(uri!) ?? uri;
        }

        if (project == null || string.IsNullOrWhiteSpace(image.ImageId))
            return null;

        var resolved = await project.GetImageAsync(image.ImageId!, cancellationToken).ConfigureAwait(false);
        var selected = cultureLcid is int culture && resolved?.LocalizedImages.TryGetValue(culture, out var variant) == true ? variant : resolved;
        if (selected != null && (selected.ImageType == HmiImageType.Tif ||
            string.Equals(selected.MimeType, "image/tiff", StringComparison.OrdinalIgnoreCase) ||
            string.Equals(selected.MimeType, "image/tif", StringComparison.OrdinalIgnoreCase)))
            return await new TiffToPngRenderer().RenderAsync(selected.Data, ".tif").ConfigureAwait(false);
        return ResolveImageUri(selected);
    }

    private static string? ResolveMetafileDataUri(string uri)
    {
        const string base64Marker = ";base64,";
        if (!uri.StartsWith("data:", StringComparison.OrdinalIgnoreCase))
            return null;

        var markerIndex = uri.IndexOf(base64Marker, StringComparison.OrdinalIgnoreCase);
        if (markerIndex < 0)
            return null;

        var mediaType = uri.Substring(5, markerIndex - 5);
        if (!IsMetafileMimeType(mediaType))
            return null;

        try
        {
            var data = Convert.FromBase64String(uri.Substring(markerIndex + base64Marker.Length));
            var extension = mediaType.IndexOf("wmf", StringComparison.OrdinalIgnoreCase) >= 0 ? ".wmf" : ".emf";
            var svg = new MetafileToSvgRenderer().Render(data, extension);
            return string.IsNullOrWhiteSpace(svg)
                ? null
                : "data:image/svg+xml;charset=utf-8," + Uri.EscapeDataString(svg!);
        }
        catch (FormatException)
        {
            return null;
        }
    }

    private static string? ResolveImageUri(HmiImage? image)
    {
        if (image == null || image.Data.Length == 0)
            return null;

        if ((PackedDibBitmap.HasDibExtension(image.Name) || PackedDibBitmap.HasDibExtension(image.Id)) &&
            PackedDibBitmap.Wrap(image.Data) is { } bitmap)
            return "data:image/bmp;base64," + Convert.ToBase64String(bitmap);

        if (IsMetafileImage(image))
        {
            var svg = new MetafileToSvgRenderer().Render(image.Data, GetImageExtension(image));
            if (!string.IsNullOrWhiteSpace(svg))
                return "data:image/svg+xml;charset=utf-8," + Uri.EscapeDataString(svg!);
        }

        var mimeType = string.IsNullOrWhiteSpace(image.MimeType) ? GetMimeType(image) : image.MimeType!;
        return "data:" + mimeType + ";base64," + Convert.ToBase64String(image.Data);
    }

    private static string? ResolveImageSvg(HmiImage? image)
    {
        if (image == null || image.Data.Length == 0)
            return null;

        if (IsMetafileImage(image))
            return new MetafileToSvgRenderer().Render(image.Data, GetImageExtension(image));

        if (image.ImageType == HmiImageType.Svg || string.Equals(image.MimeType, "image/svg+xml", StringComparison.OrdinalIgnoreCase))
            return Encoding.UTF8.GetString(image.Data);

        return null;
    }

    private static bool IsMetafileImage(HmiImage image)
    {
        return image.ImageType == HmiImageType.Emf
            || image.ImageType == HmiImageType.Wmf
            || IsMetafileMimeType(image.MimeType)
            || IsMetafileExtension(GetExtensionFromName(image.Name));
    }

    private static bool IsMetafileMimeType(string? mimeType)
    {
        return !string.IsNullOrWhiteSpace(mimeType)
            && (mimeType!.IndexOf("emf", StringComparison.OrdinalIgnoreCase) >= 0
                || mimeType.IndexOf("wmf", StringComparison.OrdinalIgnoreCase) >= 0
                || mimeType.IndexOf("metafile", StringComparison.OrdinalIgnoreCase) >= 0);
    }

    private static string? GetImageExtension(HmiImage image)
    {
        switch (image.ImageType)
        {
            case HmiImageType.Emf:
                return ".emf";
            case HmiImageType.Wmf:
                return ".wmf";
            default:
                return GetExtensionFromName(image.Name);
        }
    }

    private static string? GetExtensionFromName(string? name)
    {
        if (string.IsNullOrWhiteSpace(name))
            return null;

        var index = name!.LastIndexOf('.');
        return index >= 0 ? name.Substring(index).ToLowerInvariant() : null;
    }

    private static bool IsMetafileExtension(string? extension)
    {
        return extension == ".emf" || extension == ".wmf";
    }

    private static string GetMimeType(HmiImage image)
    {
        switch (image.ImageType)
        {
            case HmiImageType.Png:
                return "image/png";
            case HmiImageType.Bmp:
                return "image/bmp";
            case HmiImageType.Jpg:
                return "image/jpeg";
            case HmiImageType.Gif:
                return "image/gif";
            case HmiImageType.Svg:
                return "image/svg+xml";
            case HmiImageType.Emf:
                return "image/x-emf";
            case HmiImageType.Wmf:
                return "image/x-wmf";
            case HmiImageType.Ico:
                return "image/x-icon";
            case HmiImageType.Tif:
                return "image/tiff";
            default:
                return "application/octet-stream";
        }
    }

    private async ValueTask AppendScreenWindowAsync(
        StringBuilder html,
        HmiScreenWindow screenWindow,
        IHmiProject? project,
        HmiHtmlConvertContext context,
        IList<HmiScreenBase> screenStack,
        CancellationToken cancellationToken)
    {
        var runtime = context.Options.ScreenWindowRuntime is { } load
            ? await load(screenWindow, cancellationToken).ConfigureAwait(false) : null;
        HmiScreenBase? resolved = runtime?.Screen;
        if (runtime != null)
            project = runtime.Project;
        else if (context.Options.ScreenWindowResolver is { } resolver)
            resolved = await resolver(screenWindow, cancellationToken).ConfigureAwait(false);
        else if (project != null && !string.IsNullOrWhiteSpace(screenWindow.ScreenId?.StaticValue))
            resolved = await GetReferencedScreenAsync(screenWindow.ScreenId!.StaticValue!).ConfigureAwait(false);
        if (context.Options.ScreenWindowResolver is null && screenWindow.AllowScreenNameFallback != false &&
            resolved is null && project != null && !string.IsNullOrWhiteSpace(screenWindow.ScreenName?.StaticValue))
            resolved = await GetReferencedScreenAsync(screenWindow.ScreenName!.StaticValue!).ConfigureAwait(false);

        if (resolved is null && screenWindow.HideWhenScreenUnconfigured &&
            string.IsNullOrWhiteSpace(screenWindow.ScreenId?.StaticValue) && string.IsNullOrWhiteSpace(screenWindow.ScreenName?.StaticValue))
            return;

        html.Append("<div");
        AppendStaticAttribute(html, "data-fit-screen-to-window", screenWindow.FitScreenToWindow, context);
        AppendStaticAttribute(html, "data-fit-window-to-screen", screenWindow.FitWindowToScreen, context);
        AppendStaticAttribute(html, "data-show-scrollbars", screenWindow.ShowScrollBars, context);
        AppendNumber("data-zoom-percent", screenWindow.ZoomPercent);
        AppendStaticAttribute(html, "data-interactive-zooming", screenWindow.InteractiveZooming, context);
        AppendNumber("data-picture-offset-x", screenWindow.OffsetLeft);
        AppendNumber("data-picture-offset-y", screenWindow.OffsetTop);
        AppendNumber("data-scroll-position-x", screenWindow.ScrollPositionLeft);
        AppendNumber("data-scroll-position-y", screenWindow.ScrollPositionTop);
        AppendCommonAttributes(html, screenWindow, context, additionalStyle: CreateScreenWindowStyle(screenWindow, resolved, context));
        html.Append(">");

        if (resolved == null)
        {
            if (!string.IsNullOrEmpty(screenWindow.ScreenName?.StaticValue) || !string.IsNullOrEmpty(screenWindow.ScreenId?.StaticValue))
            {
                html.Append("<div");
                AppendAttribute(html, "class", context.Options.MissingScreenPlaceholderCssClass);
                html.Append(">");
                html.Append(WebUtility.HtmlEncode(screenWindow.ScreenName?.StaticValue ?? screenWindow.ScreenId?.StaticValue ?? string.Empty));
                html.Append("</div>");
            }
        }
        else
        {
            var childContext = runtime == null
                ? context.WithTagPrefix(ResolveTagSnapshotValue(screenWindow.ScreenTagPrefix, context, allowTypeConversion: false))
                : new HmiHtmlConvertContext(runtime.Options.ForWindow(runtime.ModelsByKey, context.Options, screenStack),
                    new HmiEffectivePropertyResolver(ResolveDefaultProfile(project)), new HashSet<string>(StringComparer.Ordinal));
            // IDs are local to the project. Cross-project cycles are checked by instance.
            var childStack = runtime == null ? screenStack : new List<HmiScreenBase>();
            var contentStyle = CreateScreenWindowContentStyle(screenWindow, resolved, context);
            if (contentStyle != null)
            {
                html.Append("<div class=\"hmi-screen-window-content\"");
                AppendAttribute(html, "style", contentStyle);
                html.Append("><div");
                AppendAttribute(html, "style", CreateScreenWindowTransformStyle(screenWindow, resolved, context));
                html.Append(">");
            }
            html.Append(await ConvertCoreAsync(resolved, project, childContext, false, childStack, cancellationToken,
                GetScreenWindowZoomPercent(screenWindow, context)).ConfigureAwait(false));
            if (contentStyle != null) html.Append("</div></div>");
        }

        html.Append("</div>");
        AppendScreenWindowScrollInitializer(html, screenWindow, context);

        void AppendNumber(string attribute, HmiProperty<double>? property)
        {
            if (property is not null)
                AppendAttribute(html, attribute, ToCss(ResolveFiniteTagSnapshotNumber(property, context)));
        }

        ValueTask<HmiScreenBase?> GetReferencedScreenAsync(string id) =>
            project is IHmiScopedScreenLookup scoped && screenStack.Count > 0
                ? scoped.GetReferencedScreenAsync(screenStack[screenStack.Count - 1], id, cancellationToken)
                : project!.GetScreenAsync(id, cancellationToken);
    }

    private static string CreateScreenWindowStyle(
        HmiScreenWindow screenWindow,
        HmiScreenBase? resolved,
        HmiHtmlConvertContext context)
    {
        var style = new StringBuilder("isolation: isolate;");
        var fitScreen = ResolveStaticValue(screenWindow.FitScreenToWindow, context);
        var fitWindow = ResolveStaticValue(screenWindow.FitWindowToScreen, context);
        var showScrollBars = ResolveStaticValue(screenWindow.ShowScrollBars, context);
        var zoom = GetScreenWindowZoom(screenWindow, context);

        if (fitWindow && !fitScreen && resolved != null)
        {
            var contentWidth = GetScreenWindowContentExtent(resolved.Width.GetStaticValueOrDefault(), screenWindow.OffsetLeft, context);
            var contentHeight = GetScreenWindowContentExtent(resolved.Height.GetStaticValueOrDefault(), screenWindow.OffsetTop, context);
            style.Append("width: ").Append(ToCss(contentWidth * zoom)).Append("px;")
                .Append("height: ").Append(ToCss(contentHeight * zoom)).Append("px;");
        }

        style.Append(showScrollBars && !fitScreen && !fitWindow ? "overflow: auto;" : "overflow: hidden;");
        if (screenWindow.InteractiveZooming != null) style.Append(ResolveStaticValue(screenWindow.InteractiveZooming, context) ? "touch-action: pan-x pan-y pinch-zoom;" : "touch-action: pan-x pan-y;");
        return style.ToString();
    }

    private static string? CreateScreenWindowContentStyle(
        HmiScreenWindow screenWindow,
        HmiScreenBase resolved,
        HmiHtmlConvertContext context)
    {
        var fitScreen = ResolveStaticValue(screenWindow.FitScreenToWindow, context);
        var zoom = GetScreenWindowZoom(screenWindow, context);
        var sourceWidth = resolved.Width.GetStaticValueOrDefault();
        var sourceHeight = resolved.Height.GetStaticValueOrDefault();
        var screenWidth = GetScreenWindowContentExtent(sourceWidth, screenWindow.OffsetLeft, context);
        var screenHeight = GetScreenWindowContentExtent(sourceHeight, screenWindow.OffsetTop, context);
        var windowWidth = screenWindow.Width.GetStaticValueOrDefault();
        var windowHeight = screenWindow.Height.GetStaticValueOrDefault();

        double scaleX;
        double scaleY;
        if (fitScreen && screenWidth > 0d && screenHeight > 0d)
        {
            scaleX = windowWidth / screenWidth;
            scaleY = windowHeight / screenHeight;
        }
        else if (Math.Abs(zoom - 1d) > 0.000001d || screenWidth < sourceWidth || screenHeight < sourceHeight)
        {
            scaleX = zoom;
            scaleY = zoom;
        }
        else
        {
            return null;
        }

        return "position: relative; width: " + ToCss(screenWidth * scaleX) + "px; height: " +
            ToCss(screenHeight * scaleY) + "px; overflow: hidden;";
    }

    private static string CreateScreenWindowTransformStyle(
        HmiScreenWindow screenWindow,
        HmiScreenBase resolved,
        HmiHtmlConvertContext context)
    {
        var fitScreen = ResolveStaticValue(screenWindow.FitScreenToWindow, context);
        var screenWidth = GetScreenWindowContentExtent(resolved.Width.GetStaticValueOrDefault(), screenWindow.OffsetLeft, context);
        var screenHeight = GetScreenWindowContentExtent(resolved.Height.GetStaticValueOrDefault(), screenWindow.OffsetTop, context);
        var scaleX = fitScreen && screenWidth > 0d
            ? screenWindow.Width.GetStaticValueOrDefault() / screenWidth
            : GetScreenWindowZoom(screenWindow, context);
        var scaleY = fitScreen && screenHeight > 0d
            ? screenWindow.Height.GetStaticValueOrDefault() / screenHeight
            : GetScreenWindowZoom(screenWindow, context);
        var offsetX = Clamp(ResolveFiniteTagSnapshotNumber(screenWindow.OffsetLeft, context), 0d, resolved.Width.GetStaticValueOrDefault());
        var offsetY = Clamp(ResolveFiniteTagSnapshotNumber(screenWindow.OffsetTop, context), 0d, resolved.Height.GetStaticValueOrDefault());
        return "position: absolute; left: " + ToCss(-offsetX * scaleX) + "px; top: " +
            ToCss(-offsetY * scaleY) + "px; transform-origin: top left; transform: scale(" +
            ToCss(scaleX) + ", " + ToCss(scaleY) + ");";
    }

    private static double GetScreenWindowZoom(HmiScreenWindow screenWindow, HmiHtmlConvertContext context)
    {
        return GetScreenWindowZoomPercent(screenWindow, context) / 100d;
    }

    private static double GetScreenWindowZoomPercent(HmiScreenWindow screenWindow, HmiHtmlConvertContext context)
    {
        var zoomPercent = ResolveFiniteTagSnapshotNumber(screenWindow.ZoomPercent, context);
        return zoomPercent > 0d ? zoomPercent : 100d;
    }

    private static double GetScreenWindowContentExtent(
        double screenExtent,
        HmiProperty<double>? offset,
        HmiHtmlConvertContext context) =>
        Math.Max(0d, screenExtent - Clamp(ResolveFiniteTagSnapshotNumber(offset, context), 0d, screenExtent));

    private static double ResolveFiniteTagSnapshotNumber(HmiProperty<double>? property, HmiHtmlConvertContext context)
    {
        var value = ResolveTagSnapshotValue(property, context);
        return IsFinite(value) ? value : ResolveStaticValue(property, context);
    }

    private static void AppendScreenWindowScrollInitializer(
        StringBuilder html,
        HmiScreenWindow screenWindow,
        HmiHtmlConvertContext context)
    {
        if (!ResolveStaticValue(screenWindow.ShowScrollBars, context)
            || ResolveStaticValue(screenWindow.FitScreenToWindow, context)
            || ResolveStaticValue(screenWindow.FitWindowToScreen, context))
            return;

        var scrollLeft = Math.Max(0d, ResolveFiniteTagSnapshotNumber(screenWindow.ScrollPositionLeft, context));
        var scrollTop = Math.Max(0d, ResolveFiniteTagSnapshotNumber(screenWindow.ScrollPositionTop, context));
        if (scrollLeft == 0d && scrollTop == 0d)
            return;

        html.Append("<script>(e=>{e.scrollLeft=").Append(ToCss(scrollLeft))
            .Append(";e.scrollTop=").Append(ToCss(scrollTop))
            .Append(";})(document.currentScript.previousElementSibling)</script>");
    }

    private static async ValueTask<HmiScreenBase?> ResolveTemplateAsync(
        HmiScreenBase screen,
        IHmiProject? project,
        IList<HmiScreenBase> screenStack,
        CancellationToken cancellationToken,
        HmiHtmlConvertOptions options)
    {
        if (project == null && options.TemplateResolver is null)
            return null;

        var templateId = screen.TemplateId.GetStaticValue();
        var templateName = screen.TemplateName.GetStaticValue();
        HmiScreenBase? template = null;

        if (options.TemplateResolver is { } resolver)
            template = await resolver(screen, cancellationToken).ConfigureAwait(false);
        else if (!string.IsNullOrWhiteSpace(templateId))
            template = await project!.GetScreenAsync(templateId!, cancellationToken).ConfigureAwait(false);

        if (options.TemplateResolver is null && template == null && !string.IsNullOrWhiteSpace(templateName))
            template = await project!.GetScreenAsync(templateName!, cancellationToken).ConfigureAwait(false);

        if (template == null || IsScreenInStack(template, screenStack, project as IHmiScreenScopeProvider))
            return null;

        return template;
    }

    private static bool IsScreenInStack(HmiScreenBase screen, IEnumerable<HmiScreenBase> screenStack, IHmiScreenScopeProvider? scopeProvider)
    {
        var scope = scopeProvider?.GetScreenScope(screen);
        foreach (var active in screenStack)
        {
            if (ReferenceEquals(active, screen))
                return true;
            if (scope is not null && scopeProvider!.GetScreenScope(active) is { } activeScope && !ReferenceEquals(activeScope, scope))
                continue;
            if (!string.IsNullOrWhiteSpace(screen.Id) && string.Equals(active.Id, screen.Id, StringComparison.OrdinalIgnoreCase))
                return true;
            if (string.IsNullOrWhiteSpace(screen.Id) && string.IsNullOrWhiteSpace(active.Id) &&
                !string.IsNullOrWhiteSpace(screen.Name) && active.Kind == screen.Kind &&
                string.Equals(active.Name, screen.Name, StringComparison.OrdinalIgnoreCase) &&
                string.Equals((active as HmiFaceplateType)?.Version, (screen as HmiFaceplateType)?.Version, StringComparison.OrdinalIgnoreCase))
                return true;
        }
        return false;
    }

    private static void AppendLine(StringBuilder html, HmiLine line, HmiHtmlConvertContext context)
    {
        var width = line.Width.GetStaticValueOrDefault();
        var height = line.Height.GetStaticValueOrDefault();
        var svgKey = context.AllocateSvgDefinitionKey(line);
        AppendSvgOpen(html, line, GetSvgWidth(line), GetSvgHeight(line), context);
        html.Append("<line");
        AppendSvgAttribute(html, "x1", ToSvgLineX(line, line.X1.GetStaticValueOrDefault()));
        AppendSvgAttribute(html, "y1", ToSvgLineY(line, line.Y1.GetStaticValueOrDefault()));
        AppendSvgAttribute(html, "x2", ToSvgLineX(line, line.X2.GetStaticValueOrDefault(width)));
        AppendSvgAttribute(html, "y2", ToSvgLineY(line, line.Y2.GetStaticValueOrDefault(height)));
        AppendStrokeAttributes(html, line, null, svgKey, context);
        html.Append("></line>");
        AppendSvgMarkerDefinitions(html, line, svgKey, context);
        html.Append("</svg>");
    }

    private static void AppendPointShape(StringBuilder html, HmiPointBasedShapeBase shape, string elementName, bool fill, HmiHtmlConvertContext context)
    {
        var svgKey = context.AllocateSvgDefinitionKey(shape);
        AppendSvgOpen(html, shape, GetSvgWidth(shape), GetSvgHeight(shape), context);
        html.Append('<').Append(elementName);
        AppendAttribute(html, "points", string.Join(" ", shape.Points.Select(point => ToSvgPoint(shape, point))));
        AppendAttribute(html, "stroke-linejoin", shape.LineJoin switch
        {
            HmiLineJoin.Round => "round",
            HmiLineJoin.Bevel => "bevel",
            HmiLineJoin.Miter => "miter",
            _ => null,
        });
        if (shape.LineJoin is HmiLineJoin.Miter && shape.StrokeMiterLimit is double limit && IsFinite(limit) && limit >= 1)
            AppendSvgAttribute(html, "stroke-miterlimit", limit);
        AppendStrokeAttributes(html, shape, fill ? GetFillColor(shape, context) : null, svgKey, context);
        html.Append("></").Append(elementName).Append('>');
        AppendSvgFillDefinition(html, shape, fill ? GetFillColor(shape, context) : null, svgKey, context);
        AppendSvgMarkerDefinitions(html, shape, svgKey, context);
        html.Append("</svg>");
    }

    private static void AppendCircle(StringBuilder html, HmiCircle circle, HmiHtmlConvertContext context)
    {
        var width = GetSvgWidth(circle);
        var height = GetSvgHeight(circle);
        var radius = circle.Radius.GetStaticValueOrDefault(Math.Min(width, height) / 2d);
        var svgKey = context.AllocateSvgDefinitionKey(circle);
        AppendSvgOpen(html, circle, width, height, context);
        var inside = AppendInsideStrokeClip(html, circle, svgKey,
            $"<circle cx=\"{ToCss(circle.CenterX.GetStaticValueOrDefault(width / 2d))}\" cy=\"{ToCss(circle.CenterY.GetStaticValueOrDefault(height / 2d))}\" r=\"{ToCss(radius)}\"></circle>", context);
        html.Append("<circle");
        AppendSvgAttribute(html, "cx", circle.CenterX.GetStaticValueOrDefault(width / 2d));
        AppendSvgAttribute(html, "cy", circle.CenterY.GetStaticValueOrDefault(height / 2d));
        AppendSvgAttribute(html, "r", radius);
        AppendStrokeAttributes(html, circle, GetFillColor(circle, context), svgKey, context, inside);
        html.Append("></circle>");
        AppendSvgFillDefinition(html, circle, GetFillColor(circle, context), svgKey, context);
        AppendSvgMarkerDefinitions(html, circle, svgKey, context);
        html.Append("</svg>");
    }

    private static void AppendEllipse(StringBuilder html, HmiEllipse ellipse, HmiHtmlConvertContext context)
    {
        var width = GetSvgWidth(ellipse);
        var height = GetSvgHeight(ellipse);
        var svgKey = context.AllocateSvgDefinitionKey(ellipse);
        AppendSvgOpen(html, ellipse, width, height, context);
        var inside = AppendInsideStrokeClip(html, ellipse, svgKey,
            $"<ellipse cx=\"{ToCss(ellipse.CenterX.GetStaticValueOrDefault(width / 2d))}\" cy=\"{ToCss(ellipse.CenterY.GetStaticValueOrDefault(height / 2d))}\" rx=\"{ToCss(ellipse.RadiusX.GetStaticValueOrDefault(width / 2d))}\" ry=\"{ToCss(ellipse.RadiusY.GetStaticValueOrDefault(height / 2d))}\"></ellipse>", context);
        html.Append("<ellipse");
        AppendSvgAttribute(html, "cx", ellipse.CenterX.GetStaticValueOrDefault(width / 2d));
        AppendSvgAttribute(html, "cy", ellipse.CenterY.GetStaticValueOrDefault(height / 2d));
        AppendSvgAttribute(html, "rx", ellipse.RadiusX.GetStaticValueOrDefault(width / 2d));
        AppendSvgAttribute(html, "ry", ellipse.RadiusY.GetStaticValueOrDefault(height / 2d));
        AppendStrokeAttributes(html, ellipse, GetFillColor(ellipse, context), svgKey, context, inside);
        html.Append("></ellipse>");
        AppendSvgFillDefinition(html, ellipse, GetFillColor(ellipse, context), svgKey, context);
        AppendSvgMarkerDefinitions(html, ellipse, svgKey, context);
        html.Append("</svg>");
    }

    private static void AppendCircularArc(StringBuilder html, HmiCircularArc arc, HmiHtmlConvertContext context)
    {
        var width = GetSvgWidth(arc);
        var height = GetSvgHeight(arc);
        var radius = arc.Radius.GetStaticValueOrDefault(Math.Min(width, height) / 2d);
        var cx = arc.CenterX.GetStaticValueOrDefault(width / 2d);
        var cy = arc.CenterY.GetStaticValueOrDefault(height / 2d);
        AppendArcPath(html, arc, cx, cy, radius, radius, arc.StartAngle.GetStaticValueOrDefault(), arc.SweepAngle.GetStaticValueOrDefault(), false, context);
    }

    private static void AppendEllipticalArc(StringBuilder html, HmiEllipticalArc arc, HmiHtmlConvertContext context)
    {
        var width = GetSvgWidth(arc);
        var height = GetSvgHeight(arc);
        var cx = arc.CenterX.GetStaticValueOrDefault(width / 2d);
        var cy = arc.CenterY.GetStaticValueOrDefault(height / 2d);
        AppendArcPath(
            html,
            arc,
            cx,
            cy,
            arc.RadiusX.GetStaticValueOrDefault(width / 2d),
            arc.RadiusY.GetStaticValueOrDefault(height / 2d),
            arc.StartAngle.GetStaticValueOrDefault(),
            arc.SweepAngle.GetStaticValueOrDefault(),
            false,
            context);
    }

    private static void AppendCircularSegment(StringBuilder html, HmiCircleSegment segment, HmiHtmlConvertContext context)
    {
        var width = GetSvgWidth(segment);
        var height = GetSvgHeight(segment);
        var radius = segment.Radius.GetStaticValueOrDefault(Math.Min(width, height) / 2d);
        var cx = segment.CenterX.GetStaticValueOrDefault(width / 2d);
        var cy = segment.CenterY.GetStaticValueOrDefault(height / 2d);
        AppendArcPath(html, segment, cx, cy, radius, radius, segment.StartAngle.GetStaticValueOrDefault(), segment.SweepAngle.GetStaticValueOrDefault(), true, context);
    }

    private static void AppendEllipticalSegment(StringBuilder html, HmiEllipseSegment segment, HmiHtmlConvertContext context)
    {
        var width = GetSvgWidth(segment);
        var height = GetSvgHeight(segment);
        var cx = segment.CenterX.GetStaticValueOrDefault(width / 2d);
        var cy = segment.CenterY.GetStaticValueOrDefault(height / 2d);
        AppendArcPath(
            html,
            segment,
            cx,
            cy,
            segment.RadiusX.GetStaticValueOrDefault(width / 2d),
            segment.RadiusY.GetStaticValueOrDefault(height / 2d),
            segment.StartAngle.GetStaticValueOrDefault(),
            segment.SweepAngle.GetStaticValueOrDefault(),
            true,
            context);
    }

    private static void AppendArcPath(
        StringBuilder html,
        HmiShapeBase item,
        double centerX,
        double centerY,
        double radiusX,
        double radiusY,
        double startAngle,
        double sweepAngle,
        bool segment,
        HmiHtmlConvertContext context)
    {
        var svgKey = context.AllocateSvgDefinitionKey(item);
        AppendSvgOpen(html, item, GetSvgWidth(item), GetSvgHeight(item), context);
        var path = CreateArcPath(centerX, centerY, radiusX, radiusY, startAngle, sweepAngle, segment);
        var inside = AppendInsideStrokeClip(html, item, svgKey, segment
            ? $"<path d=\"{path}\"></path>"
            : $"<ellipse cx=\"{ToCss(centerX)}\" cy=\"{ToCss(centerY)}\" rx=\"{ToCss(radiusX)}\" ry=\"{ToCss(radiusY)}\"></ellipse>", context);
        html.Append("<path");
        AppendAttribute(html, "d", path);
        AppendStrokeAttributes(html, item, segment ? GetFillColor(item, context) : null, svgKey, context, inside);
        html.Append("></path>");
        AppendSvgFillDefinition(html, item, segment ? GetFillColor(item, context) : null, svgKey, context);
        AppendSvgMarkerDefinitions(html, item, svgKey, context);
        html.Append("</svg>");
    }

    private static void AppendSvgOpen(StringBuilder html, HmiScreenItemBase item, double width, double height, HmiHtmlConvertContext context)
    {
        html.Append("<svg");
        AppendCommonAttributes(html, item, context, includePaintedStyle: false);
        AppendAttribute(html, "viewBox", "0 0 " + ToCss(Math.Max(width, 1)) + " " + ToCss(Math.Max(height, 1)));
        AppendAttribute(html, "xmlns", "http://www.w3.org/2000/svg");
        AppendAttribute(html, "overflow", "visible");
        html.Append(">");
        var tooltip = item.ToolTipText.GetStaticValue()?.GetPlainText(context.CultureInfo);
        if (!string.IsNullOrEmpty(tooltip))
            html.Append("<title>").Append(WebUtility.HtmlEncode(tooltip)).Append("</title>");
    }

    private static bool AppendInsideStrokeClip(StringBuilder html, HmiShapeBase item, string svgKey, string geometry, HmiHtmlConvertContext context)
    {
        if (item is not HmiCentricShapeBase shape || !ResolveStaticValue(shape.DrawStrokeInsideFrame, context) || GetStrokeWidth(item, context) <= 1d)
            return false;
        html.Append("<defs><clipPath");
        AppendAttribute(html, "id", GetFillGradientId(svgKey) + "-inside-stroke");
        AppendAttribute(html, "clipPathUnits", "userSpaceOnUse");
        html.Append('>').Append(geometry).Append("</clipPath></defs>");
        return true;
    }

    private static void AppendStrokeAttributes(StringBuilder html, HmiShapeBase item, HmiColor? fillColor, string svgKey, HmiHtmlConvertContext context, bool inside = false)
    {
        var lineStyle = GetLineStyle(item, context);
        var fillPattern = GetFillPattern(item, context);
        var colorGradient = GetColorGradient(item);
        var usesSolidFill = fillColor is not null && fillPattern != HmiFillPattern.Transparent &&
            !TryGetFillPercentage(item.FillAnimation, context, out _) && colorGradient is null &&
            fillPattern is null or HmiFillPattern.Solid;
        var fill = fillColor == null || fillPattern == HmiFillPattern.Transparent
            ? "none"
            : TryGetFillPercentage(item.FillAnimation, context, out _)
                ? $"url(#{GetFillGradientId(svgKey)})"
                : colorGradient is not null
                    ? $"url(#{GetColorGradientId(svgKey)})"
                : fillPattern is not null and not HmiFillPattern.Solid
                    ? $"url(#{GetFillPatternId(svgKey)})"
                    : ToCss(fillColor.Value);
        AppendAttribute(html, "fill", fill);
        var svgStyle = new StringBuilder();
        var svgAnimations = new List<string>();
        if (usesSolidFill && ResolveColorFlash(GetFillColorProperty(item, context), context) is { } fillBlink)
        {
            svgStyle.Append("--hmi-background-color-off: ").Append(ToCss(fillBlink.Primary)).Append(';')
                .Append("--hmi-background-color-on: ").Append(ToCss(fillBlink.Alternate)).Append(';');
            svgAnimations.Add($"hmi-background-color-flash {fillBlink.Duration}s steps(1, end) infinite");
        }
        var strokeColor = GetStrokeColorProperty(item, context);
        AppendAttribute(html, "stroke", lineStyle == HmiLineStyle.None
            ? "none"
            : ToCss(GetStrokeColor(item, context)));
        if (lineStyle != HmiLineStyle.None && ResolveColorFlash(strokeColor, context) is { } strokeBlink)
        {
            svgStyle.Append("--hmi-border-color-off: ").Append(ToCss(strokeBlink.Primary)).Append(';')
                .Append("--hmi-border-color-on: ").Append(ToCss(strokeBlink.Alternate)).Append(';');
            svgAnimations.Add($"hmi-border-color-flash {strokeBlink.Duration}s steps(1, end) infinite");
        }
        if (svgAnimations.Count > 0)
            svgStyle.Append("animation: ").Append(string.Join(", ", svgAnimations)).Append(';');
        if (svgStyle.Length > 0)
            AppendAttribute(html, "style", svgStyle.ToString());
        AppendSvgAttribute(html, "stroke-width", GetStrokeWidth(item, context) * (inside ? 2d : 1d));
        if (inside) AppendAttribute(html, "clip-path", $"url(#{GetFillGradientId(svgKey)}-inside-stroke)");
        var hasLineCap = context.EffectiveProperties.TryGetStaticValue(item, nameof(HmiShapeBase.LineCap), item.LineCap, out var lineCap);
        if (hasLineCap)
            AppendAttribute(html, "stroke-linecap", ToCss(lineCap));
        if (GetLineMarker(item, nameof(HmiShapeBase.StartMarker), item.StartMarker, context) is not HmiLineMarker.None)
            AppendAttribute(html, "marker-start", $"url(#{GetLineMarkerId(svgKey, true)})");
        if (GetLineMarker(item, nameof(HmiShapeBase.EndMarker), item.EndMarker, context) is not HmiLineMarker.None)
            AppendAttribute(html, "marker-end", $"url(#{GetLineMarkerId(svgKey, false)})");

        switch (lineStyle)
        {
            case HmiLineStyle.Dash:
                AppendAttribute(html, "stroke-dasharray", "6 4");
                break;
            case HmiLineStyle.Dot:
                AppendAttribute(html, "stroke-dasharray", "1 3");
                if (!hasLineCap)
                    AppendAttribute(html, "stroke-linecap", "round");
                break;
            case HmiLineStyle.DashDot:
                AppendAttribute(html, "stroke-dasharray", "6 3 1 3");
                if (!hasLineCap)
                    AppendAttribute(html, "stroke-linecap", "round");
                break;
            case HmiLineStyle.DashDotDot:
                AppendAttribute(html, "stroke-dasharray", "6 3 1 3 1 3");
                if (!hasLineCap)
                    AppendAttribute(html, "stroke-linecap", "round");
                break;
        }
    }

    private static void AppendSvgFillDefinition(
        StringBuilder html,
        HmiShapeBase item,
        HmiColor? fillColor,
        string svgKey,
        HmiHtmlConvertContext context)
    {
        if (fillColor is null || GetFillPattern(item, context) == HmiFillPattern.Transparent)
            return;

        if (!TryGetFillPercentage(item.FillAnimation, context, out var percentage))
        {
            if (GetColorGradient(item) is { } colorGradient)
            {
                AppendSvgColorGradientDefinition(html, svgKey, colorGradient);
                return;
            }
            AppendSvgPatternDefinition(html, item, fillColor.Value, svgKey, context);
            return;
        }

        var (x1, y1, x2, y2) = GetSvgFillVector(ResolveFillAnimationDirection(item.FillAnimation, context));
        html.Append("<defs><linearGradient");
        AppendAttribute(html, "id", GetFillGradientId(svgKey));
        AppendAttribute(html, "x1", x1);
        AppendAttribute(html, "y1", y1);
        AppendAttribute(html, "x2", x2);
        AppendAttribute(html, "y2", y2);
        html.Append("><stop");
        AppendAttribute(html, "offset", ToCss(percentage) + "%");
        AppendAttribute(html, "stop-color", ToCss(fillColor.Value));
        if (ResolveColorFlash(GetFillColorProperty(item, context), context) is { } blink)
            AppendAttribute(html, "style",
                $"--hmi-background-color-off: {ToCss(blink.Primary)};--hmi-background-color-on: {ToCss(blink.Alternate)};" +
                $"stop-color: var(--hmi-level-fill-color, {ToCss(blink.Primary)});animation: hmi-level-fill-color-flash {blink.Duration}s steps(1, end) infinite;");
        html.Append("></stop><stop");
        AppendAttribute(html, "offset", ToCss(percentage) + "%");
        AppendAttribute(html, "stop-color", "transparent");
        html.Append("></stop></linearGradient></defs>");
    }

    private static void AppendSvgColorGradientDefinition(StringBuilder html, string svgKey, ColorGradient gradient)
    {
        var (x1, y1, x2, y2) = GetSvgGradientVector(gradient.Direction);
        html.Append("<defs><linearGradient");
        AppendAttribute(html, "id", GetColorGradientId(svgKey));
        AppendAttribute(html, "x1", x1);
        AppendAttribute(html, "y1", y1);
        AppendAttribute(html, "x2", x2);
        AppendAttribute(html, "y2", y2);
        html.Append('>');
        foreach (var (color, offset) in gradient.Stops)
        {
            html.Append("<stop");
            AppendAttribute(html, "offset", ToCss(offset) + "%");
            AppendAttribute(html, "stop-color", ToCss(color));
            html.Append("></stop>");
        }
        html.Append("</linearGradient></defs>");
    }

    private static void AppendSvgPatternDefinition(
        StringBuilder html,
        HmiShapeBase item,
        HmiColor fillColor,
        string svgKey,
        HmiHtmlConvertContext context)
    {
        var pattern = GetFillPattern(item, context);
        if (pattern is null or HmiFillPattern.Transparent or HmiFillPattern.Solid)
            return;

        var patternColor = GetPatternColor(item, context);
        var bitmap = BitmapMarks(item, pattern.Value, ToCss(patternColor));
        var size = pattern switch
        {
            HmiFillPattern.DottedEvenOddFiner or HmiFillPattern.DiagonalCrossFiner or HmiFillPattern.CheckersFiner or HmiFillPattern.SmallBoxes => 4,
            HmiFillPattern.LargeBoxes or HmiFillPattern.Ovals or HmiFillPattern.Scales or HmiFillPattern.Waves => 12,
            _ => 8
        };
        html.Append("<defs><pattern");
        AppendAttribute(html, "id", GetFillPatternId(svgKey));
        if (bitmap != null)
        {
            AppendAttribute(html, "x", ToCss(-item.X.GetStaticValueOrDefault() - context.PositionOffsetX));
            AppendAttribute(html, "y", ToCss(-item.Y.GetStaticValueOrDefault() - context.PositionOffsetY));
        }
        AppendAttribute(html, "patternUnits", "userSpaceOnUse");
        AppendAttribute(html, "width", size.ToString(CultureInfo.InvariantCulture));
        AppendAttribute(html, "height", size.ToString(CultureInfo.InvariantCulture));
        html.Append("><rect width=\"100%\" height=\"100%\"");
        AppendAttribute(html, "fill", ToCss(fillColor));
        html.Append("></rect>");
        if (bitmap != null)
            html.Append(bitmap);
        else
            AppendSvgPatternMarks(html, pattern.Value, size, patternColor);
        html.Append("</pattern></defs>");
    }

    private static void AppendSvgMarkerDefinitions(
        StringBuilder html,
        HmiShapeBase item,
        string svgKey,
        HmiHtmlConvertContext context)
    {
        var start = GetLineMarker(item, nameof(HmiShapeBase.StartMarker), item.StartMarker, context);
        var end = GetLineMarker(item, nameof(HmiShapeBase.EndMarker), item.EndMarker, context);
        if (start == HmiLineMarker.None && end == HmiLineMarker.None)
            return;

        var color = ToCss(GetStrokeColor(item, context));
        html.Append("<defs>");
        if (start != HmiLineMarker.None)
            AppendSvgMarkerDefinition(html, GetLineMarkerId(svgKey, true), start, color);
        if (end != HmiLineMarker.None)
            AppendSvgMarkerDefinition(html, GetLineMarkerId(svgKey, false), end, color);
        html.Append("</defs>");
    }

    private static void AppendSvgMarkerDefinition(StringBuilder html, string id, HmiLineMarker marker, string color)
    {
        var reversed = marker == HmiLineMarker.FilledArrowReversed;
        html.Append("<marker");
        AppendAttribute(html, "id", id);
        AppendAttribute(html, "viewBox", "-1 -1 12 12");
        AppendAttribute(html, "markerWidth", "6");
        AppendAttribute(html, "markerHeight", "6");
        AppendAttribute(html, "refX", marker is HmiLineMarker.Circle or HmiLineMarker.FilledCircle or HmiLineMarker.Line ? "5" : reversed ? "0" : "10");
        AppendAttribute(html, "refY", "5");
        AppendAttribute(html, "orient", "auto-start-reverse");
        AppendAttribute(html, "markerUnits", "strokeWidth");
        html.Append('>');
        switch (marker)
        {
            case HmiLineMarker.Arrow:
                html.Append("<path d=\"M0 0L10 5L0 10\"");
                AppendAttribute(html, "fill", "none");
                AppendAttribute(html, "stroke", color);
                html.Append("></path>");
                break;
            case HmiLineMarker.FilledArrow:
            case HmiLineMarker.FilledArrowReversed:
                AppendMarkerPath(html, reversed ? "M10 0L0 5L10 10Z" : "M0 0L10 5L0 10Z", color, color);
                break;
            case HmiLineMarker.Line:
                AppendMarkerPath(html, "M5 0V10", "none", color);
                break;
            case HmiLineMarker.Circle:
            case HmiLineMarker.FilledCircle:
                html.Append("<circle cx=\"5\" cy=\"5\" r=\"4\"");
                AppendAttribute(html, "fill", marker == HmiLineMarker.FilledCircle ? color : "none");
                AppendAttribute(html, "stroke", color);
                html.Append("></circle>");
                break;
        }
        html.Append("</marker>");
    }

    private static void AppendMarkerPath(StringBuilder html, string data, string fill, string stroke)
    {
        html.Append("<path");
        AppendAttribute(html, "d", data);
        AppendAttribute(html, "fill", fill);
        AppendAttribute(html, "stroke", stroke);
        html.Append("></path>");
    }

    private static HmiLineMarker GetLineMarker(
        HmiShapeBase item,
        string propertyName,
        HmiProperty<HmiLineMarker>? property,
        HmiHtmlConvertContext context) =>
        context.EffectiveProperties.TryGetStaticValue(item, propertyName, property, out var marker)
            ? marker
            : HmiLineMarker.None;

    private static void AppendSvgPatternMarks(StringBuilder html, HmiFillPattern pattern, int size, HmiColor color)
    {
        var cssColor = ToCss(color);
        switch (pattern)
        {
            case HmiFillPattern.Checkers:
            case HmiFillPattern.CheckersFiner:
                html.Append("<path");
                AppendAttribute(html, "d", $"M0 0H{size / 2}V{size / 2}H0ZM{size / 2} {size / 2}H{size}V{size}H{size / 2}Z");
                AppendAttribute(html, "fill", cssColor);
                html.Append("></path>");
                break;
            case HmiFillPattern.Horizontal:
            case HmiFillPattern.HorizontalDifferentLines:
            case HmiFillPattern.WideHorizontal:
                AppendPatternPath(html, $"M0 1H{size} M0 {size / 2 + 1}H{size}", cssColor, pattern is HmiFillPattern.HorizontalDifferentLines or HmiFillPattern.WideHorizontal ? 2 : 1);
                break;
            case HmiFillPattern.Vertical:
            case HmiFillPattern.WideVertical:
                AppendPatternPath(html, $"M1 0V{size} M{size / 2 + 1} 0V{size}", cssColor, pattern == HmiFillPattern.WideVertical ? 2 : 1);
                break;
            case HmiFillPattern.Cross:
            case HmiFillPattern.SmallBoxes:
            case HmiFillPattern.MediumBoxes:
            case HmiFillPattern.LargeBoxes:
                AppendPatternPath(html, $"M0 0H{size}V{size}H0Z", cssColor, 1);
                break;
            case HmiFillPattern.DottedHorizontal:
            case HmiFillPattern.DottedEvenOdd:
            case HmiFillPattern.DottedEvenOddFiner:
            case HmiFillPattern.DottedEvenOddFinest:
            case HmiFillPattern.DottedHorizontalInverted:
            case HmiFillPattern.Dots:
                html.Append("<circle");
                AppendAttribute(html, "cx", (size / 4d).ToString(CultureInfo.InvariantCulture));
                AppendAttribute(html, "cy", (size / 4d).ToString(CultureInfo.InvariantCulture));
                AppendAttribute(html, "r", pattern == HmiFillPattern.DottedHorizontalInverted ? "2" : "1");
                AppendAttribute(html, "fill", cssColor);
                html.Append("></circle><circle");
                AppendAttribute(html, "cx", (size * 0.75d).ToString(CultureInfo.InvariantCulture));
                AppendAttribute(html, "cy", (size * 0.75d).ToString(CultureInfo.InvariantCulture));
                AppendAttribute(html, "r", pattern == HmiFillPattern.DottedHorizontalInverted ? "2" : "1");
                AppendAttribute(html, "fill", cssColor);
                html.Append("></circle>");
                break;
            case HmiFillPattern.Ovals:
                html.Append("<ellipse");
                AppendAttribute(html, "cx", (size / 2d).ToString(CultureInfo.InvariantCulture));
                AppendAttribute(html, "cy", (size / 2d).ToString(CultureInfo.InvariantCulture));
                AppendAttribute(html, "rx", (size / 3d).ToString(CultureInfo.InvariantCulture));
                AppendAttribute(html, "ry", (size / 4d).ToString(CultureInfo.InvariantCulture));
                AppendAttribute(html, "fill", "none");
                AppendAttribute(html, "stroke", cssColor);
                html.Append("></ellipse>");
                break;
            case HmiFillPattern.Diamonds:
                AppendPatternPath(html, $"M{size / 2} 0L{size} {size / 2}L{size / 2} {size}L0 {size / 2}Z", cssColor, 1);
                break;
            case HmiFillPattern.Scales:
                AppendPatternPath(html, $"M0 {size / 2}Q{size / 4} 0 {size / 2} {size / 2}T{size} {size / 2} M-{size / 2} {size}Q-{size / 4} {size / 2} 0 {size}T{size / 2} {size}", cssColor, 1);
                break;
            case HmiFillPattern.Waves:
                AppendPatternPath(html, $"M0 {size / 2}Q{size / 4} 0 {size / 2} {size / 2}T{size} {size / 2}", cssColor, 1);
                break;
            case HmiFillPattern.Bricks:
            case HmiFillPattern.BricksDiagonal:
                AppendPatternPath(html, $"M0 0H{size} M0 {size / 2}H{size} M{size / 2} 0V{size / 2} M0 {size / 2}V{size}", cssColor, 1);
                break;
            default:
                var leftToRight = pattern is HmiFillPattern.ForwardDiagonal or HmiFillPattern.DiagonalLeftToRight or HmiFillPattern.Diagonal or HmiFillPattern.DiagonalCross or HmiFillPattern.DiagonalCrossFiner or HmiFillPattern.DiagonalCrossBold or HmiFillPattern.WideDiagonalLeftToRight;
                var rightToLeft = pattern is HmiFillPattern.BackwardDiagonal or HmiFillPattern.DiagonalRightToLeft or HmiFillPattern.DiagonalCross or HmiFillPattern.DiagonalCrossFiner or HmiFillPattern.DiagonalCrossBold or HmiFillPattern.WideDiagonalRightToLeft;
                var lineWidth = pattern is HmiFillPattern.DiagonalCrossBold or HmiFillPattern.WideDiagonalLeftToRight or HmiFillPattern.WideDiagonalRightToLeft ? 2 : 1;
                if (leftToRight)
                    AppendPatternPath(html, $"M-{size / 4} {size / 4}L{size / 4} -{size / 4} M0 {size}L{size} 0 M{size * 3 / 4} {size + size / 4}L{size + size / 4} {size * 3 / 4}", cssColor, lineWidth);
                if (rightToLeft)
                    AppendPatternPath(html, $"M-{size / 4} {size * 3 / 4}L{size / 4} {size + size / 4} M0 0L{size} {size} M{size * 3 / 4} -{size / 4}L{size + size / 4} {size / 4}", cssColor, lineWidth);
                break;
        }
    }

    private static void AppendPatternPath(StringBuilder html, string data, string color, int width)
    {
        html.Append("<path");
        AppendAttribute(html, "d", data);
        AppendAttribute(html, "stroke", color);
        AppendAttribute(html, "stroke-width", width.ToString(CultureInfo.InvariantCulture));
        AppendAttribute(html, "fill", "none");
        html.Append("></path>");
    }

    private static HmiFillDirection? ResolveFillAnimationDirection(HmiFillAnimation? animation, HmiHtmlConvertContext context) =>
        animation?.DirectionBinding is { } binding ? ResolveTagSnapshotValue(binding, context, allowTypeConversion: false) : animation?.Direction;

    private static (string x1, string y1, string x2, string y2) GetSvgFillVector(HmiFillDirection? direction) => direction switch
    {
        HmiFillDirection.Up => ("0%", "100%", "0%", "0%"),
        HmiFillDirection.Down => ("0%", "0%", "0%", "100%"),
        HmiFillDirection.Left => ("100%", "0%", "0%", "0%"),
        _ => ("0%", "0%", "100%", "0%")
    };

    private static (string x1, string y1, string x2, string y2) GetSvgGradientVector(HmiGradientDirection direction) => direction switch
    {
        HmiGradientDirection.HorizontalFromRight => ("100%", "0%", "0%", "0%"),
        HmiGradientDirection.VerticalFromTop or HmiGradientDirection.VerticalFromCenter => ("0%", "0%", "0%", "100%"),
        HmiGradientDirection.VerticalFromBottom => ("0%", "100%", "0%", "0%"),
        HmiGradientDirection.DiagonalUp => ("0%", "100%", "100%", "0%"),
        HmiGradientDirection.DiagonalDown => ("0%", "0%", "100%", "100%"),
        _ => ("0%", "0%", "100%", "0%")
    };

    private static string GetFillGradientId(string svgKey) => "hmi-fill-" + svgKey;

    private static string GetFillPatternId(string svgKey) => "hmi-pattern-" + svgKey;

    private static string GetColorGradientId(string svgKey) => "hmi-color-gradient-" + svgKey;

    private static string GetLineMarkerId(string svgKey, bool start) =>
        (start ? "hmi-marker-start-" : "hmi-marker-end-") + svgKey;

    private static HmiFillPattern? GetFillPattern(HmiPaintedScreenItemBase item, HmiHtmlConvertContext context)
    {
        if (item is HmiShapeBase { FillPattern: null, BackFillPattern.StaticValue: 65536 }
            or HmiWidgetBase { FillPattern: null, BackFillPattern.StaticValue: 65536 }
            or HmiWindowBase { FillPattern: null, BackFillPattern.StaticValue: 65536 }) return HmiFillPattern.Transparent;
        return item switch
        {
            HmiDynamicSvg svg when context.EffectiveProperties.TryGetStaticValue(svg, nameof(HmiDynamicSvg.FillPattern), svg.FillPattern, out var pattern) => pattern,
            HmiShapeBase shape when context.EffectiveProperties.TryGetStaticValue(shape, nameof(HmiShapeBase.FillPattern), shape.FillPattern, out var pattern) => pattern,
            HmiAlarmIndicator indicator when context.EffectiveProperties.TryGetStaticValue(indicator, nameof(HmiAlarmIndicator.FillPattern), indicator.FillPattern, out var pattern) => pattern,
            HmiWidgetBase widget when context.EffectiveProperties.TryGetStaticValue(widget, nameof(HmiWidgetBase.FillPattern), widget.FillPattern, out var pattern) => pattern,
            HmiWindowBase window when context.EffectiveProperties.TryGetStaticValue(window, nameof(HmiWindowBase.FillPattern), window.FillPattern, out var pattern) => pattern,
            _ => null
        };
    }

    private static HmiColor GetPatternColor(HmiPaintedScreenItemBase item, HmiHtmlConvertContext context)
    {
        if (context.EffectiveProperties.Resolve(item, nameof(HmiPaintedScreenItemBase.PatternColor), item.PatternColor) is { } colorProperty)
            return ResolveStaticValue(colorProperty, context);
        if (item is HmiShapeBase shape)
            return GetStrokeColor(shape, context);
        if (context.EffectiveProperties.Resolve(item, nameof(HmiPaintedScreenItemBase.ForegroundColor), item.ForegroundColor) is { } foregroundProperty)
            return ResolveStaticValue(foregroundProperty, context);
        return HmiColor.FromArgb(255, 0, 0, 0);
    }

    private static bool TryGetFillPercentage(HmiFillAnimation? animation, HmiHtmlConvertContext context, out double percentage)
    {
        percentage = 0d;
        if (animation is null || (animation.Enabled is { } enabled && !ResolveTagSnapshotValue(enabled, context, allowTypeConversion: false)))
            return false;

        double value;
        if (!string.IsNullOrEmpty(animation.ExpressionTagName) &&
            context.TryGetTagValue(animation.ExpressionTagName, out var snapshot) &&
            snapshot is not (bool or string) && TryConvertPreviewValue<double>(snapshot, out var level) && IsFinite(level))
            value = level;
        else if (animation.ExpressionFallback is double fallback)
            value = fallback;
        else if (!double.TryParse(animation.Expression, NumberStyles.Float, CultureInfo.InvariantCulture, out value))
            return false;
        if (!IsFinite(value)) return false;

        var expressionMinimum = animation.ExpressionMinimum ?? 0d;
        var expressionMaximum = animation.ExpressionMaximum ?? 100d;
        var normalized = expressionMaximum == expressionMinimum
            ? 0d
            : (value - expressionMinimum) / (expressionMaximum - expressionMinimum);
        var fillMinimum = animation.FillMinimum ?? 0d;
        var fillMaximum = animation.FillMaximum ?? 100d;
        percentage = Math.Min(Math.Max(fillMinimum + (fillMaximum - fillMinimum) * normalized, 0d), 100d);
        return true;
    }

    private static string CreateArcPath(
        double centerX,
        double centerY,
        double radiusX,
        double radiusY,
        double startAngle,
        double sweepAngle,
        bool segment)
    {
        if (Math.Abs(sweepAngle) == 360d)
        {
            var first = GetEllipsePoint(centerX, centerY, radiusX, radiusY, startAngle);
            var opposite = GetEllipsePoint(centerX, centerY, radiusX, radiusY, startAngle + sweepAngle / 2d);
            var direction = sweepAngle > 0d ? 1 : 0;
            return $"M {ToCss(first.X)} {ToCss(first.Y)} A {ToCss(radiusX)} {ToCss(radiusY)} 0 0 {direction} {ToCss(opposite.X)} {ToCss(opposite.Y)} A {ToCss(radiusX)} {ToCss(radiusY)} 0 0 {direction} {ToCss(first.X)} {ToCss(first.Y)} Z";
        }
        var endAngle = startAngle + sweepAngle;
        var start = GetEllipsePoint(centerX, centerY, radiusX, radiusY, startAngle);
        var end = GetEllipsePoint(centerX, centerY, radiusX, radiusY, endAngle);
        var largeArc = Math.Abs(sweepAngle) > 180d ? 1 : 0;
        var sweep = sweepAngle >= 0d ? 1 : 0;

        var path = new StringBuilder();
        if (segment)
        {
            path.Append("M ").Append(ToCss(centerX)).Append(' ').Append(ToCss(centerY)).Append(' ');
            path.Append("L ").Append(ToCss(start.X)).Append(' ').Append(ToCss(start.Y)).Append(' ');
        }
        else
        {
            path.Append("M ").Append(ToCss(start.X)).Append(' ').Append(ToCss(start.Y)).Append(' ');
        }

        path.Append("A ")
            .Append(ToCss(radiusX)).Append(' ')
            .Append(ToCss(radiusY)).Append(" 0 ")
            .Append(largeArc).Append(' ')
            .Append(sweep).Append(' ')
            .Append(ToCss(end.X)).Append(' ')
            .Append(ToCss(end.Y));

        if (segment)
            path.Append(" Z");

        return path.ToString();
    }

    private static HmiPoint GetEllipsePoint(double centerX, double centerY, double radiusX, double radiusY, double angle)
    {
        var radians = angle * Math.PI / 180d;
        return new HmiPoint(
            centerX + Math.Cos(radians) * radiusX,
            centerY + Math.Sin(radians) * radiusY);
    }

    private static double GetSvgWidth(HmiScreenItemBase item)
    {
        return item.Width.GetStaticValueOrDefault(1d);
    }

    private static double GetSvgHeight(HmiScreenItemBase item)
    {
        return item.Height.GetStaticValueOrDefault(1d);
    }

    private static HmiProperty<HmiColor>? GetStrokeColorProperty(HmiShapeBase item, HmiHtmlConvertContext context)
    {
        var lineColor = context.EffectiveProperties.Resolve(item, nameof(HmiShapeBase.LineColor), item.LineColor);
        if (lineColor?.StaticValue is not null)
            return lineColor;
        var borderColor = context.EffectiveProperties.Resolve(item, nameof(HmiPaintedScreenItemBase.BorderColor), item.BorderColor);
        if (borderColor?.StaticValue is not null)
            return borderColor;
        var foregroundColor = context.EffectiveProperties.Resolve(item, nameof(HmiPaintedScreenItemBase.ForegroundColor), item.ForegroundColor);
        var useDisabledForegroundColor = !ResolveStaticValue(item.Enabled, context) &&
            ResolveStaticValue(item.UseDisabledForegroundColor, context);
        if (useDisabledForegroundColor)
        {
            foregroundColor = context.EffectiveProperties.Resolve(
                item,
                nameof(HmiPaintedScreenItemBase.DisabledForegroundColor),
                item.DisabledForegroundColor) ?? foregroundColor;
        }
        return foregroundColor?.StaticValue is not null ? foregroundColor : null;
    }

    private static HmiColor GetStrokeColor(HmiShapeBase item, HmiHtmlConvertContext context)
    {
        var property = GetStrokeColorProperty(item, context);
        return property is null ? HmiColor.FromArgb(255, 0, 0, 0) : ResolveStaticValue(property, context);
    }

    private static HmiColor? GetFillColor(HmiShapeBase item, HmiHtmlConvertContext context)
    {
        var property = GetFillColorProperty(item, context);
        return property is null ? null : ResolveStaticValue(property, context);
    }

    private static HmiProperty<HmiColor>? GetFillColorProperty(HmiShapeBase item, HmiHtmlConvertContext context) =>
        context.EffectiveProperties.Resolve(item, nameof(HmiPaintedScreenItemBase.BackgroundColor), item.BackgroundColor);

    private static double GetStrokeWidth(HmiShapeBase item, HmiHtmlConvertContext context)
    {
        if (context.EffectiveProperties.TryGetStaticValue(item, nameof(HmiShapeBase.LineWidth), item.LineWidth, out var lineWidth)
            && IsFinite(lineWidth) && lineWidth >= 0)
            return lineWidth;
        if (item is HmiPaintedScreenItemBase paintedItem
            && context.EffectiveProperties.TryGetStaticValue(paintedItem, nameof(HmiPaintedScreenItemBase.BorderWidth), paintedItem.BorderWidth, out var borderWidth)
            && IsFinite(borderWidth) && borderWidth >= 0)
            return borderWidth;

        return 1d;
    }

    private static HmiLineStyle GetLineStyle(HmiShapeBase item, HmiHtmlConvertContext context)
    {
        return context.EffectiveProperties.TryGetStaticValue(item, nameof(HmiShapeBase.DashType), item.DashType, out var dashType)
            ? (HmiLineStyle)dashType
            : HmiLineStyle.Solid;
    }

    private static bool TryGetStaticValue<T>(HmiProperty<T>? property, out T value)
    {
        if (property == null)
        {
            value = default!;
            return false;
        }

        value = property.StaticValue!;
        return true;
    }

    private static string ToSvgPoint(HmiPointBasedShapeBase shape, HmiPoint point)
    {
        var x = point.X;
        var y = point.Y;
        if (shape.PointCoordinateSpace == HmiPointCoordinateSpace.ScreenAbsolute)
        {
            x -= shape.X.GetStaticValueOrDefault();
            y -= shape.Y.GetStaticValueOrDefault();
        }

        return ToCss(x) + "," + ToCss(y);
    }

    private static double ToSvgLineX(HmiLine line, double x)
    {
        return line.PointCoordinateSpace == HmiPointCoordinateSpace.ScreenAbsolute
            ? x - line.X.GetStaticValueOrDefault()
            : x;
    }

    private static double ToSvgLineY(HmiLine line, double y)
    {
        return line.PointCoordinateSpace == HmiPointCoordinateSpace.ScreenAbsolute
            ? y - line.Y.GetStaticValueOrDefault()
            : y;
    }

    private static void AppendSvgAttribute(StringBuilder html, string name, double value)
    {
        AppendAttribute(html, name, ToCss(value));
    }

    private static void AppendRuntimeModule(StringBuilder html)
    {
        html.Append("<script type=\"module\">");
        html.Append(HmiHtmlRuntimeModule.Script);
        html.Append("</script>");
    }

    private static readonly Lazy<string> IconFont = new(() =>
    {
        using var stream = typeof(HmiScreenToHtmlConverter).Assembly.GetManifestResourceStream("BaseHmiTypes.FontAwesome.css")!;
        using var reader = new StreamReader(stream);
        return reader.ReadToEnd();
    });

    private static void AppendGlobalStyle(StringBuilder html)
    {
        html.Append("<style>");
        html.Append(HmiHtmlCommonStyle.Style);
        html.Append("</style>");
    }

    private static async ValueTask AppendButtonAsync(
        StringBuilder html,
        HmiButton button,
        IHmiProject? project,
        HmiHtmlConvertContext context,
        CancellationToken cancellationToken)
    {
        var stateValue = ResolveStaticValue(button.State, context);
        var state = button.States.FirstOrDefault(candidate => candidate.Value == stateValue)
            ?? button.States.FirstOrDefault();
        var mode = button.Mode?.StaticValue;
        var down = IsButtonDownVisual(button, context);
        var caption = state?.Text ?? (down ? ResolveStaticValue(button.AlternateText, context) : null)
            ?? ResolveStaticValue(button.Text, context);
        html.Append("<button");
        AppendCommonAttributes(html, button, context, additionalStyle: CreateButtonStyle(button, state, context) + (mode == HmiButtonType.Invisible ? "background: transparent !important; border: 0 !important; box-shadow: none !important;" : ""));
        AppendAttribute(html, "aria-label", caption?.GetPlainText(context.CultureInfo));
        if (button.Toggle is not null && ResolveStaticValue(button.Toggle, context))
            AppendAttribute(html, "aria-pressed", ResolveStaticValue(button.Pressed, context) ? "true" : "false");
        var enabled = button.Enabled is null || ResolveStaticValue(button.Enabled, context);
        if (!enabled)
            AppendAttribute(html, "disabled", "disabled");
        if (mode == HmiButtonType.Invisible)
        {
            html.Append("></button>");
            return;
        }
        var alternateImage = down ? ResolveStaticValue(button.AlternateImage, context) : null;
        var image = state?.Image ?? alternateImage
            ?? ResolveStaticValue(button.Image, context);
        HmiColor? imageKey = state?.Image is not null
            ? (state.ImageBackgroundTransparent ?? ResolveStaticValue(button.ImageBackgroundTransparent, context))
                ? state.ImageBackgroundColor ?? (button.ImageBackgroundColor is null ? null : ResolveStaticValue(button.ImageBackgroundColor, context)) : null
            : alternateImage is not null
                ? GetImageColorKey(button.AlternateImageBackgroundTransparent, button.AlternateImageBackgroundColor, context)
                : GetImageColorKey(button.ImageBackgroundTransparent, button.ImageBackgroundColor, context);
        var disabledImageMode = ResolveStaticValue(button.DisabledImageMode, context);
        var showDisabledAppearance = !enabled && button.ShowDisabledState is not null && ResolveStaticValue(button.ShowDisabledState, context);
        if (showDisabledAppearance && disabledImageMode is HmiDisabledImageMode.Reference or HmiDisabledImageMode.Imported)
        {
            var disabledImage = ResolveStaticValue(button.DisabledImage, context);
            image = disabledImage ?? (button.DisabledImageFallbackToNormal is null || ResolveStaticValue(button.DisabledImageFallbackToNormal, context) ? image : null);
            if (disabledImage is not null)
                imageKey = GetImageColorKey(button.DisabledImageBackgroundTransparent, button.DisabledImageBackgroundColor, context);
        }
        var imageUri = mode is HmiButtonType.Text or HmiButtonType.TextList or HmiButtonType.TextCheckBack ? null
            : await ResolveImageUriAsync(image, project, cancellationToken, context.Options.CultureLcid).ConfigureAwait(false);
        var hasImage = !string.IsNullOrWhiteSpace(imageUri);
        var imageFallback = mode == HmiButtonType.GraphicOrText && hasImage;
        var overlay = hasImage && ResolveStaticValue(button.OverlayContent, context);
        if (imageFallback)
            html.Append(" data-hmi-button-image-fallback");
        html.Append('>');
        if (hasImage)
        {
            if (overlay)
                html.Append("<span data-hmi-button-content data-hmi-button-overlay style=\"display: grid;grid-template-columns: minmax(0, 1fr);grid-template-rows: minmax(0, 1fr);width: 100%;height: 100%;min-width: 0;min-height: 0;overflow: hidden;\">")
                    .Append("<span data-hmi-button-graphic style=\"grid-area: 1 / 1;min-width: 0;min-height: 0;width: 100%;height: 100%;\">");
            else
                html.Append("<span data-hmi-button-content style=\"display: flex;flex-direction: column;width: 100%;height: 100%;min-width: 0;min-height: 0;align-items: center;justify-content: center;overflow: hidden;\">")
                    .Append("<span data-hmi-button-graphic style=\"flex: 1 1 0;min-width: 0;min-height: 0;width: 100%;\">");
            AppendButtonImage(html, button, imageUri, showDisabledAppearance && disabledImageMode == HmiDisabledImageMode.Grayscale, context, imageKey);
            html.Append("</span>");
        }
        if (mode is not (HmiButtonType.Graphic or HmiButtonType.GraphicList or HmiButtonType.GraphicCheckBack))
            AppendButtonCaption(html, button, state, caption, hasImage, imageFallback, overlay, context);
        if (hasImage)
            html.Append("</span>");
        html.Append("</button>");
    }

    private static bool IsButtonDownVisual(HmiButton button, HmiHtmlConvertContext context) =>
        ResolveStaticValue(button.Pressed, context) && !ResolveStaticValue(button.DownStateSameAsUp, context);

    private static double GetButtonPressedContentOffset(HmiButton button, HmiHtmlConvertContext context)
    {
        var offset = ResolveStaticValue(button.PressedContentOffset, context);
        return IsButtonDownVisual(button, context) && IsFinite(offset) && offset > 0 ? offset : 0;
    }

    private static void AppendButtonCaption(StringBuilder html, HmiButton button, HmiState? state,
        HmiMultilingualText? caption, bool boundedLayout, bool hidden, bool overlay, HmiHtmlConvertContext context)
    {
        var captionBlink = GetButtonCaptionBlink(button, state, context);
        var captionColor = state?.CaptionColor ?? state?.ForegroundColor ??
            (button.CaptionColor is null ? (HmiColor?)null : ResolveStaticValue(button.CaptionColor, context));
        var wrapped = boundedLayout || captionBlink is not null || captionColor is not null;
        if (wrapped)
        {
            html.Append("<span data-hmi-button-caption");
            if (hidden) html.Append(" hidden");
            html.Append(" style=\"");
            if (overlay) html.Append("grid-area: 1 / 1;z-index: 1;min-width: 0;min-height: 0;width: 100%;height: 100%;overflow: hidden;");
            else if (boundedLayout) html.Append("flex: 0 0 auto;width: 100%;max-width: 100%;");
            if (captionBlink is { } blink)
                html.Append("animation: hmi-caption-color-flash ").Append(blink.Duration).Append("s steps(1, end) infinite;");
            else if (captionColor is { } staticCaptionColor)
                html.Append("color: ").Append(ToCss(staticCaptionColor)).Append(';');
            html.Append("\">");
        }
        if (overlay)
        {
            var horizontal = button.HorizontalAlignment is null ? HmiHorizontalAlignment.Center : ResolveStaticValue(button.HorizontalAlignment, context);
            var vertical = button.VerticalAlignment is null ? HmiVerticalAlignment.Center : ResolveStaticValue(button.VerticalAlignment, context);
            // Keep display on an inner span so the outer hidden caption remains hidden.
            html.Append("<span data-hmi-button-caption-layout");
            if (ResolveStaticValue(button.AvoidImageCaptionOverlap, context) && button.ImageHorizontalAlignment is not null)
            {
                var imageHorizontal = ResolveStaticValue(button.ImageHorizontalAlignment, context);
                if (horizontal == imageHorizontal && horizontal is HmiHorizontalAlignment.Left or HmiHorizontalAlignment.Right)
                    AppendAttribute(html, "data-hmi-button-caption-avoid-image", horizontal == HmiHorizontalAlignment.Left ? "start" : "end");
            }
            html.Append(" style=\"display: flex;box-sizing: border-box;width: 100%;height: 100%;min-width: 0;min-height: 0;justify-content: ")
                .Append(ToFlexCss(horizontal)).Append(";align-items: ").Append(ToCss(vertical)).Append(";\">");
        }
        var offset = GetButtonPressedContentOffset(button, context);
        if (button.CaptionPadding is { } captionPadding)
        {
            html.Append("<span data-hmi-button-caption-padding style=\"display: inline-block;box-sizing: border-box;max-width: 100%;padding: ")
                .Append(ToCss(ResolveStaticValue(captionPadding.Top, context))).Append("px ")
                .Append(ToCss(ResolveStaticValue(captionPadding.Right, context))).Append("px ")
                .Append(ToCss(ResolveStaticValue(captionPadding.Bottom, context))).Append("px ")
                .Append(ToCss(ResolveStaticValue(captionPadding.Left, context))).Append("px;\">");
        }
        if (offset > 0)
            html.Append("<span data-hmi-button-pressed-caption style=\"display: inline-block;transform: translate(")
                .Append(ToCss(offset)).Append("px, ").Append(ToCss(offset)).Append("px);\">");
        AppendFormattedText(html, button, caption, context);
        if (offset > 0) html.Append("</span>");
        if (button.CaptionPadding is not null) html.Append("</span>");
        if (overlay) html.Append("</span>");
        if (wrapped)
            html.Append("</span>");
    }

    private static HmiColor? GetImageColorKey(HmiProperty<bool>? enabled, HmiProperty<HmiColor>? color, HmiHtmlConvertContext context) =>
        color is not null && ResolveStaticValue(enabled, context) ? ResolveStaticValue(color, context) : null;

    private static void AppendButtonImage(StringBuilder html, HmiButton button, string? imageUri, bool grayscale, HmiHtmlConvertContext context, HmiColor? imageKey)
    {
        HmiHorizontalAlignment? horizontal = button.ImageHorizontalAlignment is null ? null : ResolveStaticValue(button.ImageHorizontalAlignment, context);
        HmiVerticalAlignment? vertical = button.ImageVerticalAlignment is null ? null : ResolveStaticValue(button.ImageVerticalAlignment, context);
        var aligned = button.ImageHorizontalAlignment is not null || button.ImageVerticalAlignment is not null;
        if (aligned)
        {
            var x = horizontal switch { HmiHorizontalAlignment.Left => "start", HmiHorizontalAlignment.Center => "center", HmiHorizontalAlignment.Right => "end", _ => "stretch" };
            var y = vertical switch { HmiVerticalAlignment.Top => "start", HmiVerticalAlignment.Center => "center", HmiVerticalAlignment.Bottom => "end", _ => "stretch" };
            html.Append("<span data-hmi-button-image-layout");
            AppendAttribute(html, "data-image-horizontal", x);
            AppendAttribute(html, "data-image-vertical", y);
            html.Append(" style=\"display: grid;grid-template-columns: minmax(0, 1fr);grid-template-rows: minmax(0, 1fr);width: 100%;height: 100%;overflow: hidden;justify-items: ")
                .Append(x).Append(";align-items: ").Append(y).Append(";\">");
        }
        var offset = button.ImageHorizontalAlignment is not null && horizontal != HmiHorizontalAlignment.Stretch
            ? GetButtonPressedContentOffset(button, context) : 0;
        // Keep the native size in fresh markup, including after the runtime redraws it.
        var naturalSize = horizontal is not null and not HmiHorizontalAlignment.Stretch
            && vertical is not null and not HmiVerticalAlignment.Stretch;
        AppendInnerImage(html, imageUri, grayscale, offset, imageKey, button.GraphicStretchMode is null ? null : ResolveStaticValue(button.GraphicStretchMode, context), naturalSize);
        if (aligned) html.Append("</span>");
    }

    private static (HmiColor Primary, HmiColor Alternate, string Duration)? GetButtonCaptionBlink(
        HmiButton button, HmiState? state, HmiHtmlConvertContext context) =>
        (state?.CaptionColor ?? state?.ForegroundColor) is null ? ResolveColorFlash(button.CaptionColor, context) : null;

    private static string? CreateButtonStyle(
        HmiButton button,
        HmiState? state,
        HmiHtmlConvertContext context)
    {
        var hasPadding = button.Padding is { } padding && (padding.Top is not null || padding.Right is not null || padding.Bottom is not null || padding.Left is not null);
        var style = new StringBuilder(hasPadding ? "" : "padding: 0;");
        style.Append("display: flex;");
        if (context.EffectiveProperties.Resolve(button, "HorizontalAlignment", button.HorizontalAlignment) is null) style.Append("justify-content: center;text-align: center;");
        if (context.EffectiveProperties.Resolve(button, "VerticalAlignment", button.VerticalAlignment) is null) style.Append("align-items: center;");
        var stateHasCaptionColor = (state?.CaptionColor ?? state?.ForegroundColor) is not null;
        if (button.Shape is not null)
        {
            switch (ResolveStaticValue(button.Shape, context))
            {
                case HmiButtonShape.Rectangle:
                    style.Append("border-radius: 0px;");
                    break;
                case HmiButtonShape.Ellipse:
                    style.Append("border-radius: 50%;overflow: hidden;");
                    break;
            }
        }
        if (GetButtonCaptionBlink(button, state, context) is { } blinkColor)
        {
            style.Append("--hmi-caption-color-off: ").Append(ToCss(blinkColor.Primary)).Append(';')
                .Append("--hmi-caption-color-on: ").Append(ToCss(blinkColor.Alternate)).Append(';')
                .Append("color: ").Append(ToCss(blinkColor.Primary)).Append(';');
        }
        else if (!stateHasCaptionColor && button.CaptionColor is not null)
        {
            style.Append("color: ").Append(ToCss(ResolveStaticValue(button.CaptionColor, context))).Append(';');
        }
        style.Append(CreateStateStyle(state));
        var borderWidth = button.ThreeDBorderWidth is null
            ? 0d
            : ResolveStaticValue(button.ThreeDBorderWidth, context);
        if (borderWidth <= 0)
            return style.Length == 0 ? null : style.ToString();

        HmiColor? topColor = button.ThreeDBorderTopColor is null
            ? null
            : ResolveStaticValue(button.ThreeDBorderTopColor, context);
        HmiColor? bottomColor = button.ThreeDBorderBottomColor is null
            ? null
            : ResolveStaticValue(button.ThreeDBorderBottomColor, context);
        topColor ??= bottomColor;
        bottomColor ??= topColor;
        if (IsButtonDownVisual(button, context))
            (topColor, bottomColor) = (bottomColor, topColor);
        var top = topColor is null ? "currentColor" : ToCss(topColor.Value);
        var bottom = bottomColor is null ? "currentColor" : ToCss(bottomColor.Value);
        var width = ToCss(borderWidth);
        // The bevel is an inner paint layer, not a replacement for the normal frame.
        style.Append("box-shadow: inset ").Append(width).Append("px 0 0 ").Append(top)
            .Append(", inset 0 ").Append(width).Append("px 0 ").Append(top)
            .Append(", inset -").Append(width).Append("px 0 0 ").Append(bottom)
            .Append(", inset 0 -").Append(width).Append("px 0 ").Append(bottom).Append(';');
        style.Append("padding: ")
            .Append(ToCss(borderWidth + (button.Padding is null ? 2 : ResolveStaticValue(button.Padding.Top, context)))).Append("px ")
            .Append(ToCss(borderWidth + (button.Padding is null ? 6 : ResolveStaticValue(button.Padding.Right, context)))).Append("px ")
            .Append(ToCss(borderWidth + (button.Padding is null ? 2 : ResolveStaticValue(button.Padding.Bottom, context)))).Append("px ")
            .Append(ToCss(borderWidth + (button.Padding is null ? 6 : ResolveStaticValue(button.Padding.Left, context)))).Append("px;");
        return style.ToString();
    }

    private static string? CreateStateStyle(HmiState? state, bool includeForeground = true)
    {
        if (state is null)
            return null;

        var style = new StringBuilder();
        if (state.BackgroundColor is HmiColor backgroundColor)
            style.Append("background-color: ").Append(ToCss(backgroundColor)).Append(';');
        if (includeForeground && (state.CaptionColor ?? state.ForegroundColor) is HmiColor foregroundColor)
            style.Append("color: ").Append(ToCss(foregroundColor)).Append(';');
        if (state.BorderColor is HmiColor borderColor)
            style.Append("border-color: ").Append(ToCss(borderColor)).Append(';');
        return style.Length == 0 ? null : style.ToString();
    }

    private static void AppendInput(StringBuilder html, HmiIOField ioField, HmiHtmlConvertContext context)
    {
        var unitProperty = context.EffectiveProperties.Resolve(ioField, nameof(HmiIOField.EngineeringUnitText), ioField.EngineeringUnitText);
        var unit = ResolveTagSnapshotValue(unitProperty, context)?.GetText(context.CultureInfo);
        var hasUnit = !string.IsNullOrEmpty(unit);
        if (hasUnit)
        {
            html.Append("<div data-hmi-io-field-unit-container");
            AppendCommonAttributes(html, ioField, context,
                additionalStyle: "display: flex;align-items: center;gap: .25em;box-sizing: border-box;overflow: hidden;" + CreateFontWritingModeStyle(ioField.Font, context),
                includeInteractionAttributes: false);
            html.Append('>');
        }
        html.Append("<input");
        if (hasUnit)
        {
            AppendAttribute(html, "id", ioField.Name);
            AppendRuntimeKey(html, ioField, context);
            AppendStaticAttribute(html, "tabindex", ioField.TabIndex, context);
            AppendHotKeyAttributes(html, ioField, context);
            var hasFocusWidth = TryGetStaticValue(ioField.FocusWidth, out var focusWidth) && IsFinite(focusWidth) && focusWidth >= 0;
            if (TryGetStaticValue(ioField.FocusColor, out _) || hasFocusWidth) AppendAttribute(html, "data-hmi-focus-appearance", "true");
            AppendAttribute(html, "style", "flex: 1;min-width: 0;width: 0;height: 100%;box-sizing: border-box;border: 0;background: transparent;color: inherit;font: inherit;text-align: inherit;" +
                (UsesDisabledForeground(ioField, context) ? "text-shadow: inherit;" : ""));
            AppendAttribute(html, "aria-description", unit);
        }
        else AppendCommonAttributes(html, ioField, context, additionalStyle: CreateFontWritingModeStyle(ioField.Font, context));
        if (unitProperty is not null) html.Append(" data-engineering-unit=\"").Append(WebUtility.HtmlEncode(unit ?? string.Empty)).Append('"');
        if (unitProperty is HmiTagProperty<HmiMultilingualText> unitTag) AppendAttribute(html, "data-engineering-unit-tag", unitTag.TagName);
        if (!IsPreviewEnabled(ioField, context))
            AppendAttribute(html, "disabled", "disabled");
        var processValue = context.EffectiveProperties.Resolve(ioField, nameof(HmiIOField.ProcessValue), ioField.ProcessValue);
        var format = ResolveStaticValue(ioField.OutputFormat, context);
        var mode = ResolveFieldMode(ioField, context);
        var text = ResolveStaticValue(processValue, context) ?? ResolveIoFieldOutputSnapshot(ioField, format, mode, context)
            ?? ResolveStaticValue(ioField.Text, context)?.GetDisplayText(context.CultureInfo);
        if (string.IsNullOrWhiteSpace(text) && ioField.Text is HmiExpressionProperty<HmiMultilingualText> expression)
            text = expression.Expression;
        var integerFormat = System.Text.RegularExpressions.Regex.Match(format ?? "", @"^\{I(\d+)\}$");
        if (integerFormat.Success && int.TryParse(integerFormat.Groups[1].Value, out var digits) && digits is > 0 and <= 32 &&
            System.Text.RegularExpressions.Regex.IsMatch(text ?? "", @"^-?\d+$"))
            text = text!.StartsWith("-", StringComparison.Ordinal) ? "-" + text.Substring(1).PadLeft(digits, '0') : text.PadLeft(digits, '0');
        var maskInput = ioField.InputBehavior?.HiddenInput ?? ioField.MaskInput;
        var masked = ResolveTagSnapshotValue(maskInput, context, allowTypeConversion: false);
        var picker = masked ? null : context.Options.DateTimeInput?.Invoke(ioField, context.CultureInfo?.Name ?? "en");
        var readOnly = IsFieldReadOnly(ioField, mode, context);
        AppendAttribute(html, "value", picker?.Text ?? text);
        if (picker != null && !readOnly)
        {
            AppendAttribute(html, "data-date-part", picker.Part);
            AppendAttribute(html, "data-date-initial", picker.Initial);
            AppendAttribute(html, "aria-haspopup", "dialog");
        }
        if (picker != null || readOnly)
            AppendAttribute(html, "readonly", "readonly");
        if (mode != HmiInputOutputMode.Output && masked)
            AppendAttribute(html, "type", "password");
        if (ioField.FieldLength is not null)
            AppendAttribute(html, "maxlength", ResolveStaticValue(ioField.FieldLength, context).ToString(CultureInfo.InvariantCulture));
        html.Append(">");
        if (hasUnit)
        {
            html.Append("<span data-hmi-engineering-unit style=\"flex: 0 0 auto;max-width: 100%;overflow: hidden;white-space: pre;\">")
                .Append(WebUtility.HtmlEncode(unit)).Append("</span></div>");
        }
    }

    private static HmiInputOutputMode? ResolveFieldMode(HmiTextWidgetBase field, HmiHtmlConvertContext context)
    {
        if (field.InputBehavior?.FieldMode is not { } property)
            return null;
        if (TryGetFiniteNumberSnapshot(property, context, out var snapshot) && snapshot is 0 or 1 or 2)
            return (HmiInputOutputMode)snapshot;
        var saved = ResolveStaticValue(property, context);
        return saved is 0 or 1 or 2 ? (HmiInputOutputMode)saved : null;
    }

    private static bool IsFieldReadOnly(HmiTextWidgetBase field, HmiInputOutputMode? mode, HmiHtmlConvertContext context)
    {
        if (mode == HmiInputOutputMode.Output)
            return true;
        var writing = field.InputBehavior?.EnableWriting;
        if (TryResolveTagSnapshotValue(writing, context, allowTypeConversion: false, out var enabled))
            return !enabled;
        if (field.ReadOnly is null || (mode.HasValue && field.InputBehavior?.FieldMode?.StaticValue == (int)HmiInputOutputMode.Output))
            return writing is not null && !ResolveStaticValue(writing, context);
        return ResolveStaticValue(field.ReadOnly, context);
    }

    private static string? ResolveIoFieldOutputSnapshot(HmiIOField field, string? format, HmiInputOutputMode? mode,
        HmiHtmlConvertContext context)
    {
        var hasOutput = TryGetDirectTagSnapshot(field.Text, context, out var output);
        var hasMinimum = TryGetFiniteNumberSnapshot(field.MinimumValue, context, out var minimum);
        var hasMaximum = TryGetFiniteNumberSnapshot(field.MaximumValue, context, out var maximum);
        var savedOutputOnly = field.InputBehavior?.FieldMode?.StaticValue == (int)HmiInputOutputMode.Output;
        var modeChangedOutput = mode.HasValue && (mode == HmiInputOutputMode.Output) != savedOutputOnly;
        if (!hasOutput && !hasMinimum && !hasMaximum && !modeChangedOutput)
            return null;
        return field.FormatPreviewOutput(output, format,
            hasMinimum ? minimum : field.MinimumValue is null ? null : ResolveStaticValue(field.MinimumValue, context),
            hasMaximum ? maximum : field.MaximumValue is null ? null : ResolveStaticValue(field.MaximumValue, context),
            mode);
    }

    private static void AppendBar(StringBuilder html, HmiBar bar, HmiHtmlConvertContext context)
    {
        var (minimum, maximum) = ResolveScaleRange(bar, context);
        var value = ResolveScaleValue(bar, minimum, maximum, context);
        var direction = ResolveBarDirection(bar.FillDirection, context);
        var showScale = ResolveBarFlag(bar.ShowScale, context);
        var showThresholds = ResolveBarFlag(bar.ShowLimitRanges, context, fallback: true) &&
            bar.Thresholds.Any(threshold => IsBarThresholdMonitored(threshold, context));
        var (rawValue, below, above) = ResolveBarRangeIndicators(bar, context);
        if (showScale || showThresholds || below.HasValue || above.HasValue ||
            GetBarFillOrigin(bar, minimum, maximum, value, context) is not null)
        {
            var vertical = direction is HmiFillDirection.Up or HmiFillDirection.Down;
            var scaleAfter = ResolveBarFlag(bar.ScaleAfterBar, context, fallback: true);
            var scaleBefore = showScale && !scaleAfter;
            HmiTickDirection? markerSide = showThresholds && bar.ThresholdsUseSideArrows
                ? vertical ? (scaleAfter ? HmiTickDirection.Left : HmiTickDirection.Right)
                           : (scaleAfter ? HmiTickDirection.Up : HmiTickDirection.Down)
                : null;
            html.Append("<div");
            AppendCommonAttributes(
                html,
                bar,
                context,
                additionalStyle: showScale
                    ? vertical
                        ? "display: flex; flex-direction: row; align-items: stretch; gap: 4px;"
                        : "display: flex; flex-direction: column; align-items: stretch; gap: 2px;"
                    : "display: flex; align-items: stretch;");
            AppendAttribute(html, "data-hmi-bar", "true");
            AppendAttribute(html, "data-fill-direction", direction.ToString());
            if (showScale)
                AppendAttribute(html, "data-scale-side", vertical ? scaleBefore ? "Left" : "Right" : scaleBefore ? "Top" : "Bottom");
            html.Append('>');
            if (scaleBefore)
                AppendScaleMarks(html, bar, minimum, maximum, direction, vertical, false, context, false);
            AppendBarMeterRegion(html, bar, minimum, maximum, value, direction, vertical, markerSide,
                scaleAfter, (rawValue, below, above), context);
            if (showScale && !scaleBefore)
                AppendScaleMarks(html, bar, minimum, maximum, direction, vertical, true, context, false);
            html.Append("</div>");
            return;
        }

        html.Append("<meter");
        var standaloneStyle = new StringBuilder(GetBarDirectionStyle(direction));
        AppendBarFillOverrideStyle(standaloneStyle, bar, context);
        AppendCommonAttributes(html, bar, context, additionalStyle: standaloneStyle.ToString());
        AppendBarColorAttributes(html, bar, context);
        AppendAttribute(html, "data-fill-direction", direction.ToString());
        AppendAttribute(html, "min", ToCss(minimum));
        AppendAttribute(html, "max", ToCss(maximum));
        AppendAttribute(html, "value", ToCss(value));
        html.Append('>').Append(ToCss(value)).Append("</meter>");
    }

    private static void AppendBarMeterRegion(
        StringBuilder html,
        HmiBar bar,
        double minimum,
        double maximum,
        double value,
        HmiFillDirection direction,
        bool vertical,
        HmiTickDirection? markerSide,
        bool scaleAfter,
        (double RawValue, double? Below, double? Above) indicators,
        HmiHtmlConvertContext context)
    {
        var (rawValue, below, above) = indicators;
        var scaleSideIndicators = bar.ShowScaleRangeIndicators && (below.HasValue || above.HasValue);
        html.Append("<div");
        AppendAttribute(html, "data-hmi-bar-meter", "true");
        var style = "position: relative; display: flex; flex: 1; min-width: 0; min-height: 0;";
        if (!vertical && (markerSide.HasValue || scaleSideIndicators))
            style += " flex-direction: column;";
        AppendAttribute(html, "style", style);
        html.Append('>');
        if (scaleSideIndicators && !scaleAfter)
            AppendBarRangeIndicatorStrip(html, bar, direction, vertical, false, indicators, context);
        if (markerSide is HmiTickDirection.Left or HmiTickDirection.Up)
            AppendBarThresholdStrip(html, bar, minimum, maximum, direction, markerSide.Value, context);
        AppendBarMeter(html, bar, minimum, maximum, value, direction, vertical, context);
        if (markerSide is HmiTickDirection.Right or HmiTickDirection.Down)
            AppendBarThresholdStrip(html, bar, minimum, maximum, direction, markerSide.Value, context);
        else if (markerSide is null)
            AppendBarThresholds(html, bar, minimum, maximum, direction, context);
        if (scaleSideIndicators)
        {
            if (scaleAfter)
                AppendBarRangeIndicatorStrip(html, bar, direction, vertical, true, indicators, context);
        }
        else if (below is { } lower)
            AppendBarOutOfRangeArrow(html, direction, true, rawValue, lower, "#000000", 12);
        else if (above is { } upper)
            AppendBarOutOfRangeArrow(html, direction, false, rawValue, upper, "#000000", 12);
        html.Append("</div>");
    }

    private static void AppendBarThresholdStrip(StringBuilder html, HmiBar bar, double minimum, double maximum,
        HmiFillDirection direction, HmiTickDirection side, HmiHtmlConvertContext context)
    {
        html.Append("<div");
        AppendAttribute(html, "data-hmi-bar-threshold-strip", side switch
        {
            HmiTickDirection.Up => "Top",
            HmiTickDirection.Down => "Bottom",
            _ => side.ToString(),
        });
        AppendAttribute(html, "style", "position: relative; flex: 0 1 8px; min-width: 0; min-height: 0; overflow: hidden;");
        html.Append('>');
        AppendBarThresholds(html, bar, minimum, maximum, direction, context, side);
        html.Append("</div>");
    }

    private static void AppendBarMeter(
        StringBuilder html,
        HmiBar bar,
        double minimum,
        double maximum,
        double value,
        HmiFillDirection direction,
        bool vertical,
        HmiHtmlConvertContext context)
    {
        var origin = GetBarFillOrigin(bar, minimum, maximum, value, context);
        if (origin is not null)
        {
            AppendBarOriginMeter(html, bar, minimum, maximum, value, origin.Value, direction, context);
            return;
        }
        html.Append("<meter");
        AppendBarColorAttributes(html, bar, context);
        var meterStyle = new StringBuilder((vertical ? "height: 100%;" : "width: 100%;") +
            " flex: 1; min-width: 0; min-height: 0;" + GetBarDirectionStyle(direction));
        var disabledColor = !ResolveStaticValue(bar.Enabled, context) && ResolveStaticValue(bar.UseDisabledForegroundColor, context)
            ? context.EffectiveProperties.Resolve(bar, nameof(HmiPaintedScreenItemBase.DisabledForegroundColor), bar.DisabledForegroundColor)
            : null;
        var fillColor = GetBarThresholdFillColor(bar, context) ?? (ResolveBarFlag(bar.UseThresholdFillColors, context)
            ? context.EffectiveProperties.Resolve(bar, nameof(HmiPaintedScreenItemBase.ForegroundColor), bar.ForegroundColor) : null);
        if (disabledColor is null && fillColor is not null)
            AppendColorStyle(meterStyle, "color", fillColor);
        AppendBarFillOverrideStyle(meterStyle, bar, context);
        AppendAttribute(
            html,
            "style",
            meterStyle.ToString());
        AppendAttribute(html, "min", ToCss(minimum));
        AppendAttribute(html, "max", ToCss(maximum));
        AppendAttribute(html, "value", ToCss(value));
        html.Append('>').Append(ToCss(value)).Append("</meter>");
    }

    private static double? GetBarFillOrigin(HmiBar bar, double minimum, double maximum, double value, HmiHtmlConvertContext context)
    {
        if (!IsFinite(minimum) || !IsFinite(maximum) ||
            !IsFinite(value) || !IsFinite(maximum - minimum) || maximum <= minimum)
            return null;
        if (bar.OriginValue is null)
            return UsesNonlinearBarMapping(bar, minimum, maximum, context) || GetBarBitmapRows(bar, context) is not null || IsBarHatch(bar, context) || IsBarGradient(bar, context) ? minimum : null;
        var origin = ResolveBarNumber(bar.OriginValue, context);
        return IsFinite(origin) ? origin : null;
    }

    private static void AppendBarOriginMeter(StringBuilder html, HmiBar bar, double minimum, double maximum,
        double value, double origin, HmiFillDirection direction, HmiHtmlConvertContext context)
    {
        var originPercent = Clamp(GetScaleRatio(bar, minimum, maximum, origin, context) * 100, 0, 100);
        html.Append("<div");
        AppendAttribute(html, "data-hmi-bar-origin-meter", "true");
        AppendAttribute(html, "style", "position: relative; flex: 1; min-width: 0; min-height: 0; overflow: hidden; background: var(--hmi-bar-track-background, #eeeeee);");
        html.Append("><meter");
        AppendAttribute(html, "style", "position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0;");
        AppendAttribute(html, "min", ToCss(minimum));
        AppendAttribute(html, "max", ToCss(maximum));
        AppendAttribute(html, "value", ToCss(value));
        html.Append('>').Append(ToCss(value)).Append("</meter>");
        var disabledColor = !ResolveStaticValue(bar.Enabled, context) && ResolveStaticValue(bar.UseDisabledForegroundColor, context)
            ? context.EffectiveProperties.Resolve(bar, nameof(HmiPaintedScreenItemBase.DisabledForegroundColor), bar.DisabledForegroundColor) : null;
        var paints = bar.SegmentThresholdColors is not null && disabledColor is null
            ? ResolveBarLimitPaints(bar, value, origin, context) : [(value, (HmiColor?)null)];
        for (var index = 0; index < paints.Count; index++)
        {
            var (endpoint, color) = paints[index];
            var endPercent = Clamp(GetScaleRatio(bar, minimum, maximum, endpoint, context) * 100, 0, 100);
            AppendBarOriginFill(html, bar, origin, originPercent, endPercent, direction, disabledColor, color, index > 0, context);
        }
        html.Append("</div>");
    }

    private static void AppendBarOriginFill(StringBuilder html, HmiBar bar, double origin, double originPercent,
        double endPercent, HmiFillDirection direction, HmiProperty<HmiColor>? disabledColor, HmiColor? limitColor,
        bool segment, HmiHtmlConvertContext context)
    {
        var start = Math.Min(originPercent, endPercent);
        var length = Math.Abs(endPercent - originPercent);
        var position = direction switch
        {
            HmiFillDirection.Up => $"left: 0; right: 0; bottom: {ToCss(start)}%; height: {ToCss(length)}%;",
            HmiFillDirection.Down => $"left: 0; right: 0; top: {ToCss(start)}%; height: {ToCss(length)}%;",
            HmiFillDirection.Left => $"top: 0; bottom: 0; right: {ToCss(start)}%; width: {ToCss(length)}%;",
            _ => $"top: 0; bottom: 0; left: {ToCss(start)}%; width: {ToCss(length)}%;"
        };
        html.Append("<span");
        AppendAttribute(html, "aria-hidden", "true");
        AppendAttribute(html, segment ? "data-hmi-bar-limit-segment" : "data-hmi-bar-origin-fill", "true");
        AppendAttribute(html, "data-origin-value", ToCss(origin));
        var style = new StringBuilder("position: absolute; pointer-events: none; background: currentColor; " + position);
        var thresholdColor = limitColor is HmiColor color ? HmiProperty.Static(color) : GetBarThresholdFillColor(bar, context);
        if (disabledColor is not null) AppendColorStyle(style, "color", disabledColor);
        else if (thresholdColor is not null) AppendColorStyle(style, "color", thresholdColor);
        AppendBarFillOverrideStyle(style, bar, context, limitColor);
        AppendBarGradientStyle(style, bar, context);
        AppendBarNativeGradientAttributes(html, bar, context, limitColor);
        var bitmapRows = GetBarBitmapRows(bar, context);
        if (bitmapRows is not null || IsBarHatch(bar, context))
        {
            AppendAttribute(html, "data-hmi-bar-bitmap", bitmapRows);
            if (IsBarHatch(bar, context))
                AppendAttribute(html, "data-hmi-bar-hatch-style", ToCss(context.EffectiveProperties.Resolve(bar, nameof(HmiBar.HatchStyle), bar.HatchStyle)?.StaticValue ?? -1));
            var patternColor = context.EffectiveProperties.Resolve(bar, nameof(HmiPaintedScreenItemBase.PatternColor), bar.PatternColor)?.StaticValue
                ?? HmiColor.FromArgb(255, 0, 0, 0);
            AppendAttribute(html, "data-hmi-bar-pattern-color", ToCss(patternColor));
        }
        AppendAttribute(html, "style", style.ToString());
        html.Append("></span>");
    }

    private static string? GetBarBitmapRows(HmiBar bar, HmiHtmlConvertContext context)
    {
        if (!context.EffectiveProperties.TryGetStaticValue(bar, nameof(HmiBar.FillStyle), bar.FillStyle, out var fillStyle) || fillStyle != HmiBarFillStyle.BitmapPattern)
            return null;
        var rows = context.EffectiveProperties.Resolve(bar, nameof(HmiBar.BitmapPatternRows), bar.BitmapPatternRows)?.StaticValue;
        return rows is { Length: 16 } && rows.All(Uri.IsHexDigit) ? rows.ToLowerInvariant() : null;
    }

    private static bool IsBarHatch(HmiBar bar, HmiHtmlConvertContext context) =>
        context.EffectiveProperties.TryGetStaticValue(bar, nameof(HmiBar.FillStyle), bar.FillStyle, out var fillStyle) && fillStyle == HmiBarFillStyle.HatchPattern;

    private static void AppendBarColorAttributes(StringBuilder html, HmiBar bar, HmiHtmlConvertContext context)
    {
        if (context.EffectiveProperties.Resolve(bar, nameof(HmiBar.TrackColor), bar.TrackColor)?.StaticValue is HmiColor ||
            context.EffectiveProperties.Resolve(bar, nameof(HmiPaintedScreenItemBase.BackgroundColor), bar.BackgroundColor)?.StaticValue is HmiColor ||
            GetColorGradient(bar) is not null)
            AppendAttribute(html, "data-hmi-bar-track", "true");
        if (context.EffectiveProperties.TryGetStaticValue(bar, nameof(HmiBar.FillStyle), bar.FillStyle, out var fillStyle) && fillStyle == HmiBarFillStyle.Transparent ||
            context.EffectiveProperties.Resolve(bar, nameof(HmiBar.FillColor), bar.FillColor) is not null ||
            context.EffectiveProperties.Resolve(bar, nameof(HmiPaintedScreenItemBase.ForegroundColor), bar.ForegroundColor) is not null ||
            GetBarThresholdFillColor(bar, context) is not null ||
            (bar.Enabled is not null && !ResolveStaticValue(bar.Enabled, context) &&
             bar.UseDisabledForegroundColor is not null && ResolveStaticValue(bar.UseDisabledForegroundColor, context) &&
             bar.DisabledForegroundColor is not null))
            AppendAttribute(html, "data-hmi-bar-fill", "true");
    }

    private static void AppendBarFillOverrideStyle(StringBuilder style, HmiBar bar, HmiHtmlConvertContext context, HmiColor? limitColor = null)
    {
        if (context.EffectiveProperties.TryGetStaticValue(bar, nameof(HmiBar.FillStyle), bar.FillStyle, out var fillStyle) &&
            (fillStyle == HmiBarFillStyle.Transparent || fillStyle == HmiBarFillStyle.HatchPattern &&
             (context.EffectiveProperties.Resolve(bar, nameof(HmiBar.HatchStyle), bar.HatchStyle)?.StaticValue is not int hatch || hatch is < 0 or > 52)))
        {
            // Native transparent brushes remain transparent even when region colors change.
            style.Append("color: transparent !important;");
            return;
        }
        var explicitColor = context.EffectiveProperties.Resolve(bar, nameof(HmiBar.FillColor), bar.FillColor);
        if (explicitColor is null) return;
        var disabledColor = !ResolveStaticValue(bar.Enabled, context) && ResolveStaticValue(bar.UseDisabledForegroundColor, context)
            ? context.EffectiveProperties.Resolve(bar, nameof(HmiPaintedScreenItemBase.DisabledForegroundColor), bar.DisabledForegroundColor) : null;
        var color = disabledColor?.StaticValue ?? limitColor ?? GetBarThresholdFillColor(bar, context)?.StaticValue ?? explicitColor.StaticValue;
        if (color is HmiColor fillColor)
            // A separate fill must not blink with the widget's general foreground.
            style.Append("color: ").Append(ToCss(fillColor)).Append(" !important;");
    }

    private readonly record struct BarDirectionalLimit(double Value, bool IsLower, HmiColor Color)
    {
        public double CrossedDistance(double process) => IsLower ? Value - process : process - Value;
    }

    private static List<(double Endpoint, HmiColor? Color)> ResolveBarLimitPaints(HmiBar bar, double value,
        double origin, HmiHtmlConvertContext context)
    {
        // The native list is sorted by the converted limit and retains insertion order for ties.
        var limits = bar.Thresholds
            .Where(item => item.Color is not null && item.LimitSide.HasValue && IsBarThresholdMonitored(item, context))
            .Select(item => new BarDirectionalLimit(ResolveBarThresholdNumber(bar, item, context),
                item.LimitSide == HmiThresholdLimitSide.Lower,
                ResolveTagSnapshotValue(item.Color, context, allowTypeConversion: false)))
            .Where(limit => IsFinite(limit.Value))
            .OrderBy(limit => limit.Value)
            .ToArray();
        var process = ResolveBarFlag(bar.SelectThresholdColorFromClampedValue, context)
            ? value : ResolveScaleNumber(bar, bar.Value, context);
        var selected = -1;
        var nearest = double.MaxValue;
        for (var index = 0; index < limits.Length; index++)
        {
            var distance = limits[index].CrossedDistance(process);
            if (distance > 0 && distance < nearest)
            {
                nearest = distance;
                selected = index;
            }
        }
        var paints = new List<(double Endpoint, HmiColor? Color)> { (value, selected < 0 ? null : limits[selected].Color) };
        if (limits.Length == 0 || !ResolveBarFlag(bar.SegmentThresholdColors, context)) return paints;

        var step = value > origin ? -1 : 1;
        var first = Math.Max(selected, 0);
        var previousLimit = limits[first].Value;
        var visitedLimit = previousLimit;
        if (limits[first].IsLower == (step < 0)) first += step;
        // Each repaint covers the origin through the previous crossed limit.
        for (var index = first; index >= 0 && index < limits.Length && (origin - visitedLimit) * step > 0; index += step)
        {
            var limit = limits[index];
            if (limit.CrossedDistance(value) > 0)
            {
                paints.Add((previousLimit, limit.Color));
                previousLimit = limit.Value;
            }
            visitedLimit = limit.Value;
        }
        if (paints.Count > 1 && (origin - previousLimit) * step > 0)
            paints.Add((previousLimit, null));
        return paints;
    }

    private static HmiProperty<HmiColor>? GetBarThresholdFillColor(HmiBar bar, HmiHtmlConvertContext context)
    {
        if (!ResolveBarFlag(bar.UseThresholdFillColors, context) || bar.Value is null)
            return null;
        var value = ResolveBarNumber(bar.Value, context);
        if (double.IsNaN(value) || double.IsInfinity(value))
            return null;
        foreach (var threshold in bar.Thresholds.Where(x => x.Color is not null && IsBarThresholdMonitored(x, context))
                     .OrderBy(x => ResolveBarThresholdNumber(bar, x, context)))
        {
            var limit = ResolveBarThresholdNumber(bar, threshold, context);
            if (!double.IsNaN(limit) && !double.IsInfinity(limit) && value < limit)
                return TryResolveTagSnapshotValue(threshold.Color, context, allowTypeConversion: false, out var color)
                    ? HmiProperty.Static(color) : threshold.Color;
        }
        return null;
    }

    private static bool IsBarThresholdMonitored(HmiThreshold threshold, HmiHtmlConvertContext context) =>
        threshold.Value is not null && ResolveBarFlag(threshold.Enabled, context, fallback: true);

    private static double ResolveBarThresholdNumber(HmiBar bar, HmiThreshold threshold, HmiHtmlConvertContext context)
    {
        var value = ResolveBarNumber(threshold.Value, context);
        return ResolveBarFlag(threshold.ValueIsPercentOfMaximum, context)
            ? value * (ResolveBarNumber(bar.EndValue, context) / 100) : value;
    }

    private static (double RawValue, double? Below, double? Above) ResolveBarRangeIndicators(
        HmiBar bar, HmiHtmlConvertContext context)
    {
        var lowerLimit = bar.ShowScaleRangeIndicators ? bar.BeginValue : bar.UnderflowLimit;
        var upperLimit = bar.ShowScaleRangeIndicators ? bar.EndValue : bar.OverflowLimit;
        if (bar.Value is null || (lowerLimit is null && upperLimit is null))
            return default;
        var rawValue = ResolveBarNumber(bar.Value, context);
        if (!IsFinite(rawValue))
            return default;
        var lower = lowerLimit is null ? double.NaN : ResolveBarNumber(lowerLimit, context);
        var upper = upperLimit is null ? double.NaN : ResolveBarNumber(upperLimit, context);
        return (rawValue, IsFinite(lower) && rawValue < lower ? lower : null,
            IsFinite(upper) && rawValue > upper ? upper : null);
    }

    private static void AppendBarRangeIndicatorStrip(StringBuilder html, HmiBar bar, HmiFillDirection direction,
        bool vertical, bool scaleAfter, (double RawValue, double? Below, double? Above) indicators,
        HmiHtmlConvertContext context)
    {
        var (rawValue, below, above) = indicators;
        var side = vertical ? (scaleAfter ? "Right" : "Left") : (scaleAfter ? "Bottom" : "Top");
        var color = bar.ScaleRangeIndicatorColor is { } colorProperty
            ? ToCss(ResolveTagSnapshotValue(colorProperty, context, allowTypeConversion: false))
            : "#000000";
        html.Append("<div");
        AppendAttribute(html, "data-hmi-bar-range-indicator-strip", side);
        AppendAttribute(html, "style", "position: relative; flex: 0 1 8px; min-width: 0; min-height: 0; overflow: hidden;");
        html.Append('>');
        if (below is { } lower)
            AppendBarOutOfRangeArrow(html, direction, true, rawValue, lower, color, 8, vertical);
        if (above is { } upper)
            AppendBarOutOfRangeArrow(html, direction, false, rawValue, upper, color, 8, vertical);
        html.Append("</div>");
    }

    private static void AppendBarOutOfRangeArrow(StringBuilder html, HmiFillDirection direction, bool below,
        double rawValue, double limit, string color, int size, bool useNumericVerticalDirection = false)
    {
        var edge = !below ? direction : direction switch
        {
            HmiFillDirection.Up => HmiFillDirection.Down,
            HmiFillDirection.Down => HmiFillDirection.Up,
            HmiFillDirection.Left => HmiFillDirection.Right,
            _ => HmiFillDirection.Left
        };
        var center = $"calc(50% - {size / 2}px)";
        var position = edge switch
        {
            HmiFillDirection.Up => $"top: 0; left: {center};",
            HmiFillDirection.Down => $"bottom: 0; left: {center};",
            HmiFillDirection.Left => $"left: 0; top: {center};",
            _ => $"right: 0; top: {center};",
        };
        // Classic vertical arrows point down for underflow and up for overflow even on a descending scale.
        var arrowDirection = useNumericVerticalDirection ? (below ? HmiFillDirection.Down : HmiFillDirection.Up) : edge;
        var points = arrowDirection switch
        {
            HmiFillDirection.Up => "6,0 0,12 12,12",
            HmiFillDirection.Down => "6,12 0,0 12,0",
            HmiFillDirection.Left => "0,6 12,0 12,12",
            _ => "12,6 0,0 0,12",
        };
        html.Append("<svg");
        AppendAttribute(html, "xmlns", "http://www.w3.org/2000/svg");
        AppendAttribute(html, "data-hmi-bar-out-of-range", below ? "Below" : "Above");
        AppendAttribute(html, "data-raw-value", ToCss(rawValue));
        AppendAttribute(html, "data-limit-value", ToCss(limit));
        AppendAttribute(html, "role", "img");
        AppendAttribute(html, "aria-label", below ? "Below lower limit" : "Above upper limit");
        AppendAttribute(html, "viewBox", "0 0 12 12");
        AppendAttribute(html, "style", $"position: absolute; pointer-events: none; z-index: 2; width: {size}px; height: {size}px; {position}");
        html.Append("><polygon");
        AppendAttribute(html, "fill", color);
        AppendAttribute(html, "points", points);
        html.Append("></polygon></svg>");
    }

    private static void AppendBarThresholds(
        StringBuilder html,
        HmiBar bar,
        double minimum,
        double maximum,
        HmiFillDirection direction,
        HmiHtmlConvertContext context,
        HmiTickDirection? markerSide = null)
    {
        if (!ResolveBarFlag(bar.ShowLimitRanges, context, fallback: true))
            return;
        var percentageMode = bar.ThresholdValueMode is not null &&
            ResolveStaticValue(bar.ThresholdValueMode, context) == HmiThresholdValueMode.Percentage;
        for (var index = 0; index < bar.Thresholds.Count; index++)
        {
            var threshold = bar.Thresholds[index];
            if (!IsBarThresholdMonitored(threshold, context))
                continue;
            var thresholdValue = ResolveBarThresholdNumber(bar, threshold, context);
            var percentage = percentageMode && threshold.ValueIsPercentOfMaximum is null
                ? thresholdValue
                : GetScaleRatio(bar, minimum, maximum, thresholdValue, context) * 100d;
            percentage = Clamp(percentage, 0d, 100d);
            var position = markerSide is { } side ? GetBarThresholdArrowStyle(direction, side, percentage) : direction switch
            {
                HmiFillDirection.Up => $"left: 0; right: 0; bottom: {ToCss(percentage)}%; height: 2px;",
                HmiFillDirection.Down => $"left: 0; right: 0; top: {ToCss(percentage)}%; height: 2px;",
                HmiFillDirection.Left => $"top: 0; bottom: 0; right: {ToCss(percentage)}%; width: 2px;",
                _ => $"top: 0; bottom: 0; left: {ToCss(percentage)}%; width: 2px;"
            };
            var color = threshold.Color is null
                ? "currentColor"
                : ToCss(ResolveTagSnapshotValue(threshold.Color, context, allowTypeConversion: false));
            html.Append("<span");
            AppendAttribute(html, "data-hmi-bar-threshold", (threshold.Index ?? index).ToString(CultureInfo.InvariantCulture));
            AppendAttribute(html, "data-threshold-value", ToCss(thresholdValue));
            AppendAttribute(html, "style",
                $"position: absolute; pointer-events: none; z-index: 1; background-color: {color}; {position}");
            html.Append("></span>");
        }
    }

    private static string GetBarThresholdArrowStyle(HmiFillDirection direction, HmiTickDirection side, double percentage)
    {
        var coordinate = ToCss(percentage);
        var position = direction switch
        {
            HmiFillDirection.Up => $"bottom: {coordinate}%; transform: translateY(50%);",
            HmiFillDirection.Down => $"top: {coordinate}%; transform: translateY(-50%);",
            HmiFillDirection.Left => $"right: {coordinate}%; transform: translateX(50%);",
            _ => $"left: {coordinate}%; transform: translateX(-50%);",
        };
        var (size, points) = side switch
        {
            HmiTickDirection.Left => ("left: 0; width: 100%; height: 10px;", "0 0, 100% 50%, 0 100%"),
            HmiTickDirection.Right => ("left: 0; width: 100%; height: 10px;", "100% 0, 0 50%, 100% 100%"),
            HmiTickDirection.Up => ("top: 0; width: 10px; height: 100%;", "0 0, 50% 100%, 100% 0"),
            _ => ("top: 0; width: 10px; height: 100%;", "0 100%, 50% 0, 100% 100%"),
        };
        return $"{position} {size} clip-path: polygon({points});";
    }

    private static void AppendScaleMarks(
        StringBuilder html,
        HmiScaleWidgetBase bar,
        double minimum,
        double maximum,
        HmiFillDirection direction,
        bool vertical,
        bool afterBar,
        HmiHtmlConvertContext context,
        bool standalone)
    {
        var sections = bar.DivisionCount is null ? 0 : ResolveStaticValue(bar.DivisionCount, context);
        var tickCount = sections > 0 ? Math.Min(100, sections) + 1 : 2;
        var interval = bar.MajorTickInterval is null ? 0 : ResolveStaticValue(bar.MajorTickInterval, context);
        var scaleMode = bar.ScaleMode is null ? 0 : ResolveStaticValue(bar.ScaleMode, context);
        var explicitInterval = scaleMode == 0 && IsFinite(interval) && interval > 0 && maximum > minimum
            && (maximum - minimum) / interval <= 10000;
        var positionedTicks = explicitInterval || TryGetBarOriginPosition(bar, minimum, maximum, context, out _) ||
            UsesNonlinearBarMapping(bar, minimum, maximum, context);
        if (explicitInterval)
            tickCount = (int)Math.Floor((maximum - minimum) / interval + 1e-10) + 1;
        var ratios = Enumerable.Range(0, tickCount).Select(index => explicitInterval
            ? Math.Min(1d, index * interval / (maximum - minimum))
            : (double)index / (tickCount - 1)).ToArray();
        if (direction is HmiFillDirection.Up or HmiFillDirection.Left)
            Array.Reverse(ratios);
        var decimalPlaces = bar.TickLabelDecimalPlaces is null
            ? (int?)null
            : Clamp(ResolveStaticValue(bar.TickLabelDecimalPlaces, context), 0, 20);
        var engineeringUnit = bar.EngineeringUnit is null
            ? null
            : ResolveStaticValue(bar.EngineeringUnit, context);
        var reverse = direction is HmiFillDirection.Up or HmiFillDirection.Left;
        var labelInterval = bar.TickLabelInterval is null ? 1 : Math.Max(1, ResolveStaticValue(bar.TickLabelInterval, context));
        var showLabels = bar.ShowTickLabels is null || ResolveStaticValue(bar.ShowTickLabels, context);
        var exponentialFormat = bar.TickLabelExponentialFormat is not null && ResolveStaticValue(bar.TickLabelExponentialFormat, context);
        var style = new StringBuilder(vertical
            ? "display: flex; flex-direction: column; justify-content: space-between; height: 100%;"
            : "display: flex; justify-content: space-between; width: 100%;");
        var labelColor = bar.LabelColor ?? bar.ScaleForegroundColor;
        if (labelColor is not null)
            style.Append(" color: ").Append(ToCss(ResolveStaticValue(labelColor, context))).Append(';');
        if (bar.ScaleBackgroundColor is not null)
            style.Append(" background-color: ").Append(ToCss(ResolveStaticValue(bar.ScaleBackgroundColor, context))).Append(';');
        AppendBarScaleFontStyle(style, bar.LabelFont, context);

        var tickLength = bar.MajorTickLength is null ? 6 : Math.Max(0, ResolveStaticValue(bar.MajorTickLength, context));
        var tickWidth = bar.MajorTicksBold is not null && ResolveStaticValue(bar.MajorTicksBold, context) ? 2 : 1;
        var edge = vertical ? (afterBar ? "left" : "right") : (afterBar ? "top" : "bottom");
        style.Append(" position: relative; box-sizing: border-box; padding-").Append(edge).Append(": ")
            .Append(tickLength + 2).Append("px;");
        if (!vertical)
            style.Append(" min-height: ").Append(tickLength + 2).Append("px;");
        if (positionedTicks)
        {
            if (vertical)
                style.Append(" min-width: calc(").Append(tickLength + 2).Append("px + 12ch);");
            else
                style.Append(" min-height: calc(").Append(tickLength + 2).Append("px + 1.2em);");
        }

        html.Append("<div");
        AppendAttribute(html, standalone ? "data-hmi-scale-labels" : "data-hmi-bar-scale", "true");
        AppendAttribute(html, "style", style.ToString());
        html.Append('>');
        for (var index = 0; index < tickCount; index++)
        {
            var ratio = ratios[index];
            var tick = minimum + ((maximum - minimum) * ratio);
            var label = exponentialFormat ? tick.ToString($"e{decimalPlaces ?? 2}", CultureInfo.InvariantCulture) : decimalPlaces is int places
                ? tick.ToString($"F{places}", CultureInfo.InvariantCulture)
                : ToCss(tick);
            html.Append("<span");
            if (positionedTicks)
            {
                var scaleRatio = GetScaleTickRatio(bar, minimum, maximum, ratio, context);
                var position = reverse ? 1d - scaleRatio : scaleRatio;
                var translation = position == 0 ? 0 : position == 1 ? -100 : -50;
                AppendAttribute(html, "style", vertical
                    ? $"position: absolute; top: {ToCss(position * 100)}%; {edge}: {tickLength + 2}px; transform: translateY({translation}%); white-space: nowrap;"
                    : $"position: absolute; left: {ToCss(position * 100)}%; {edge}: {tickLength + 2}px; transform: translateX({translation}%); white-space: nowrap;");
            }
            html.Append('>');
            var tickIndex = reverse ? tickCount - 1 - index : index;
            if (showLabels && tickIndex % labelInterval == 0)
            {
                html.Append(label);
                if (!string.IsNullOrWhiteSpace(engineeringUnit))
                    html.Append("&nbsp;").Append(WebUtility.HtmlEncode(engineeringUnit));
            }
            html.Append("</span>");
        }
        html.Append("<svg xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"");
        AppendAttribute(html, standalone ? "data-hmi-scale-ticks" : "data-hmi-bar-ticks", "true");
        AppendAttribute(html, "style", $"position: absolute; pointer-events: none; overflow: visible; {edge}: 0; " +
            (vertical ? $"top: 0; width: {tickLength}px; height: 100%;" : $"left: 0; width: 100%; height: {tickLength}px;"));
        var tickColor = bar.TickColor ?? bar.ScaleForegroundColor;
        AppendAttribute(html, "stroke", tickColor is null ? "currentColor" : ToCss(ResolveStaticValue(tickColor, context)));
        AppendAttribute(html, "stroke-width", tickWidth.ToString(CultureInfo.InvariantCulture));
        html.Append('>');
        for (var index = 0; index < tickCount; index++)
        {
            var scaleRatio = GetScaleTickRatio(bar, minimum, maximum, ratios[index], context);
            var percentage = ToCss(100d * (reverse ? 1d - scaleRatio : scaleRatio));
            html.Append(vertical
                ? $"<line x1=\"0\" x2=\"{tickLength}\" y1=\"{percentage}%\" y2=\"{percentage}%\"></line>"
                : $"<line y1=\"0\" y2=\"{tickLength}\" x1=\"{percentage}%\" x2=\"{percentage}%\"></line>");
        }
        var subdivisions = bar.SubDivisionCount is null ? 0 : Clamp(ResolveStaticValue(bar.SubDivisionCount, context), 0, 100);
        var majorOnly = bar.MajorTicksOnly is not null && ResolveStaticValue(bar.MajorTicksOnly, context);
        if (!majorOnly && subdivisions > 1)
        {
            var shortStart = ToCss(afterBar ? 0 : tickLength / 2d);
            var shortEnd = ToCss(afterBar ? tickLength / 2d : tickLength);
            for (var index = 0; index < tickCount - 1; index++)
            {
                for (var subdivision = 1; subdivision < subdivisions; subdivision++)
                {
                    var ratio = ratios[index] + (ratios[index + 1] - ratios[index]) * subdivision / subdivisions;
                    var scaleRatio = GetScaleTickRatio(bar, minimum, maximum, ratio, context);
                    var percentage = ToCss(100d * (reverse ? 1d - scaleRatio : scaleRatio));
                    html.Append(vertical
                        ? $"<line data-hmi-minor-tick=\"true\" stroke-width=\"1\" x1=\"{shortStart}\" x2=\"{shortEnd}\" y1=\"{percentage}%\" y2=\"{percentage}%\"></line>"
                        : $"<line data-hmi-minor-tick=\"true\" stroke-width=\"1\" y1=\"{shortStart}\" y2=\"{shortEnd}\" x1=\"{percentage}%\" x2=\"{percentage}%\"></line>");
                }
            }
        }
        html.Append("</svg>");
        html.Append("</div>");

    }

    private static void AppendBarScaleFontStyle(
        StringBuilder style,
        HmiFont? font,
        HmiHtmlConvertContext context)
    {
        if (font is null)
            return;
        if (font.Name is not null)
            style.Append(" font-family: ").Append(ResolveStaticValue(font.Name, context)).Append(';');
        if (font.Size is not null)
            style.Append(" font-size: ").Append(ToCss(ResolveStaticValue(font.Size, context))).Append("px;");
        if (font.Weight is not null && ResolveStaticValue(font.Weight, context) is var weight && weight > 0)
            style.Append(" font-weight: ").Append(weight.ToString(CultureInfo.InvariantCulture)).Append(';');
        else if (font.Bold is not null && ResolveStaticValue(font.Bold, context))
            style.Append(" font-weight: bold;");
        if (font.Italic is not null && ResolveStaticValue(font.Italic, context))
            style.Append(" font-style: italic;");
        var decorations = new List<string>();
        if (font.Underline is not null && ResolveStaticValue(font.Underline, context)) decorations.Add("underline");
        if (font.Strikethrough is not null && ResolveStaticValue(font.Strikethrough, context)) decorations.Add("line-through");
        if (decorations.Count > 0)
            style.Append(" text-decoration: ").Append(string.Join(" ", decorations)).Append(';');
    }

    private static string GetBarDirectionStyle(HmiFillDirection direction) => direction switch
    {
        HmiFillDirection.Up => "writing-mode: vertical-lr; direction: rtl;",
        HmiFillDirection.Down => "writing-mode: vertical-lr; direction: ltr;",
        HmiFillDirection.Left => "direction: rtl;",
        _ => "direction: ltr;"
    };

    private static void AppendSlider(StringBuilder html, HmiSlider slider, HmiHtmlConvertContext context)
    {
        var (minimum, maximum) = ResolveScaleRange(slider, context);
        var value = ResolveScaleValue(slider, minimum, maximum, context);
        var direction = slider.Orientation is null || slider.Orientation.StaticValue is < 0 or > 3
            ? HmiFillDirection.Right
            : (HmiFillDirection)ResolveStaticValue(slider.Orientation, context);
        HmiColor? thumbColor = slider.ThumbBackgroundColor is null
            ? null
            : ResolveStaticValue(slider.ThumbBackgroundColor, context);
        var sliderStyle = GetBarDirectionStyle(direction) +
            (thumbColor is null ? string.Empty : $"--hmi-slider-thumb-background: {ToCss(thumbColor.Value)};") +
            (slider.ThumbForegroundColor is null ? string.Empty : $"--hmi-slider-thumb-foreground: {ToCss(ResolveStaticValue(slider.ThumbForegroundColor, context))};") +
            GetSliderTrackStyle(slider, direction, context);
        html.Append("<input");
        AppendCommonAttributes(html, slider, context, additionalStyle: sliderStyle);
        AppendAttribute(html, "data-hmi-slider", "true");
        var thumbProperty = context.EffectiveProperties.Resolve(slider, nameof(HmiSlider.ShowThumb), slider.ShowThumb);
        var showThumb = thumbProperty is null ? (bool?)null : ResolveStaticValue(thumbProperty, context);
        if (showThumb.HasValue)
            AppendAttribute(html, "data-show-thumb", showThumb.Value ? "true" : "false");
        if (showThumb == false || slider.ThumbBackgroundColor is not null || slider.ThumbForegroundColor is not null)
            AppendAttribute(html, "data-hmi-slider-custom-thumb", "true");
        AppendAttribute(html, "data-orientation", direction.ToString());
        if (slider.StepSize is not null)
            AppendAttribute(html, "data-small-change", ResolveStaticValue(slider.StepSize, context).ToString(CultureInfo.InvariantCulture));
        AppendAttribute(html, "type", "range");
        AppendAttribute(html, "min", ToCss(minimum));
        AppendAttribute(html, "max", ToCss(maximum));
        AppendAttribute(html, "value", ToCss(value));
        var interactive = context.Options.ModelsByKey != null && slider.SourceFormat == "WinCC Classic PDL" &&
            slider.Events.Any(e => e.EventName == "ProcessChanged") && IsPreviewEnabled(slider, context);
        if (interactive && slider.SourceProperties.TryGetValue("WinCC.Slider.ContinuousChange", out var continuous) && continuous == "true")
            AppendAttribute(html, "data-hmi-continuous", "true");
        AppendAttribute(html, "step", interactive && minimum % 1 == 0 && maximum % 1 == 0 ? "1" : "any");
        if (!interactive) AppendAttribute(html, "disabled", "disabled");
        html.Append('>');
    }

    private static string GetSliderTrackStyle(
        HmiSlider slider,
        HmiFillDirection direction,
        HmiHtmlConvertContext context)
    {
        HmiColor? high = slider.TrackHighBackgroundColor is null
            ? null
            : ResolveStaticValue(slider.TrackHighBackgroundColor, context);
        HmiColor? low = slider.TrackLowBackgroundColor is null
            ? null
            : ResolveStaticValue(slider.TrackLowBackgroundColor, context);
        HmiColor? highStop = slider.HighStopColor is null
            ? null
            : ResolveStaticValue(slider.HighStopColor, context);
        HmiColor? lowStop = slider.LowStopColor is null
            ? null
            : ResolveStaticValue(slider.LowStopColor, context);
        if (high is null && low is null && highStop is null && lowStop is null)
            return string.Empty;

        high ??= low;
        low ??= high;
        var gradientDirection = direction switch
        {
            HmiFillDirection.Up => "to bottom",
            HmiFillDirection.Down => "to top",
            HmiFillDirection.Left => "to right",
            _ => "to left"
        };
        if (highStop is not null || lowStop is not null)
        {
            highStop ??= high ?? lowStop;
            lowStop ??= low ?? highStop;
            var highBackground = high is null ? "transparent" : ToCss(high.Value);
            var lowBackground = low is null ? "transparent" : ToCss(low.Value);
            return $"--hmi-slider-track-background: linear-gradient({gradientDirection}, " +
                $"{ToCss(highStop!.Value)} 0 4px, {highBackground} 4px, " +
                $"{lowBackground} calc(100% - 4px), {ToCss(lowStop!.Value)} calc(100% - 4px) 100%);";
        }
        return $"--hmi-slider-track-background: linear-gradient({gradientDirection}, {ToCss(high!.Value)}, {ToCss(low!.Value)});";
    }

    private static void AppendScale(StringBuilder html, HmiScale scale, HmiHtmlConvertContext context)
    {
        var (minimum, maximum) = ResolveScaleRange(scale, context);
        var tickDirection = scale.TickDirection is null ? HmiTickDirection.Down : ResolveStaticValue(scale.TickDirection, context);
        var vertical = tickDirection is HmiTickDirection.Left or HmiTickDirection.Right;
        html.Append("<div");
        AppendCommonAttributes(html, scale, context, additionalStyle: "display: flex; align-items: stretch; overflow: hidden;");
        AppendAttribute(html, "data-hmi-scale", "true");
        AppendAttribute(html, "data-tick-direction", tickDirection.ToString());
        html.Append('>');
        if (scale.ShowScale is null || ResolveStaticValue(scale.ShowScale, context))
            AppendScaleMarks(html, scale, minimum, maximum, vertical ? HmiFillDirection.Up : HmiFillDirection.Right,
                vertical, tickDirection is HmiTickDirection.Down or HmiTickDirection.Right, context, true);
        html.Append("</div>");
    }

    private static void AppendDateTimeField(StringBuilder html, HmiDateTimeField field, HmiHtmlConvertContext context)
    {
        var value = field.Text is null ? null : ResolveStaticValue(field.Text, context);
        html.Append("<div");
        AppendCommonAttributes(html, field, context, additionalStyle:
            "display: flex; overflow: hidden;white-space: nowrap;justify-content: " +
            ToFlexCss(field.HorizontalAlignment is null ? HmiHorizontalAlignment.Left : ResolveStaticValue(field.HorizontalAlignment, context)) +
            ";align-items: " + ToCss(field.VerticalAlignment is null ? HmiVerticalAlignment.Center : ResolveStaticValue(field.VerticalAlignment, context)) + ";");
        AppendAttribute(html, "data-show-date", ResolvePropertyPreview(field.ShowDate, context));
        AppendAttribute(html, "data-show-time", ResolvePropertyPreview(field.ShowTime, context));
        AppendAttribute(html, "data-output-format", ResolvePropertyPreview(field.OutputFormat, context));
        AppendAttribute(html, "data-format-pattern", ResolvePropertyPreview(field.FormatPattern, context));
        AppendAttribute(html, "data-date-time-value-state", value is null ? "missing" : "present");
        var hidden = field.ShowDate is not null && !ResolveStaticValue(field.ShowDate, context)
            && field.ShowTime is not null && !ResolveStaticValue(field.ShowTime, context);
        if (!hidden && value is null) AppendAttribute(html, "aria-label", "Date/time value not loaded");
        var placeholder = string.Join(" ", new[] {
            field.ShowDate is null || ResolveStaticValue(field.ShowDate, context) ? "--.--.----" : "",
            field.ShowTime is null || ResolveStaticValue(field.ShowTime, context) ? "--:--:--" : ""
        }.Where(part => part.Length > 0));
        html.Append('>').Append(hidden ? "" : WebUtility.HtmlEncode(value?.GetText(context.CultureInfo) ?? placeholder)).Append("</div>");
    }

    private static void AppendClock(StringBuilder html, HmiClock clock, HmiHtmlConvertContext context)
    {
        if (clock.Analog is not null && ResolveStaticValue(clock.Analog, context))
        {
            AppendAnalogClockPreview(html, clock, context);
            return;
        }
        var showDate = clock.ShowDate is not null && ResolveStaticValue(clock.ShowDate, context);
        var showTime = clock.ShowTime is null || ResolveStaticValue(clock.ShowTime, context);
        var showHours = clock.ShowHours is null || ResolveStaticValue(clock.ShowHours, context);
        var showMinutes = clock.ShowMinutes is null || ResolveStaticValue(clock.ShowMinutes, context);
        var showSeconds = clock.ShowSeconds is not null && ResolveStaticValue(clock.ShowSeconds, context);
        var parts = new List<string>();
        if (showDate)
            parts.Add("2000-01-01");
        if (showTime)
        {
            var timeParts = new List<string>();
            if (showHours)
                timeParts.Add("12");
            if (showMinutes)
                timeParts.Add("34");
            if (showSeconds)
                timeParts.Add("56");
            if (timeParts.Count > 0)
                parts.Add(string.Join(":", timeParts));
        }

        html.Append("<time");
        AppendCommonAttributes(html, clock, context, additionalStyle: "display: flex; align-items: center; justify-content: center; overflow: hidden;" + ClockBackgroundOverride(clock, context));
        AppendAttribute(html, "datetime", "2000-01-01T12:34:56");
        AppendAttribute(html, "data-clock-parts",
            (showDate ? "D" : "") + (showTime && showHours ? "H" : "") +
            (showTime && showMinutes ? "M" : "") + (showTime && showSeconds ? "S" : ""));
        AppendAttribute(html, "data-format", ResolveStaticValue(clock.Format, context));
        AppendAttribute(html, "data-time-zone", ResolveStaticValue(clock.TimeZone, context));
        AppendBooleanAttribute(html, "data-analog", clock.Analog is not null && ResolveStaticValue(clock.Analog, context));
        AppendNativeClockAppearance(html, clock, context);
        if (clock.BackgroundStyle is not null) AppendAttribute(html,"data-clock-background-style",ResolveStaticValue(clock.BackgroundStyle,context).ToString());
        html.Append('>').Append(WebUtility.HtmlEncode(parts.Count == 0 ? "Clock" : string.Join(" ", parts))).Append("</time>");
    }

    private static void AppendArrowIndicator(
        StringBuilder html,
        HmiArrowIndicator arrowIndicator,
        HmiHtmlConvertContext context)
    {
        var (minimum, maximum) = ResolveScaleRange(arrowIndicator, context);
        var value = ResolveScaleValue(arrowIndicator, minimum, maximum, context);
        var ratio = (value - minimum) / (maximum - minimum);
        var vertical = arrowIndicator.Orientation is not null && ResolveStaticValue(arrowIndicator.Orientation, context) == 1;
        var position = ToCss(ratio * 100);
        var markerStyle = vertical
            ? $"position: absolute; left: 50%; bottom: {position}%; transform: translate(-50%, 50%);"
            : $"position: absolute; top: 50%; left: {position}%; transform: translate(-50%, -50%);";

        html.Append("<div");
        AppendCommonAttributes(html, arrowIndicator, context, additionalStyle: "overflow: hidden;");
        AppendAttribute(html, "data-min", ToCss(minimum));
        AppendAttribute(html, "data-max", ToCss(maximum));
        AppendAttribute(html, "data-value", ToCss(value));
        AppendAttribute(html, "data-orientation", vertical ? "vertical" : "horizontal");
        html.Append("><span style=\"").Append(markerStyle).Append("\">").Append(vertical ? "▲" : "▶").Append("</span></div>");
    }

    private static void AppendMediaControl(StringBuilder html, HmiMediaControl mediaControl, HmiHtmlConvertContext context)
    {
        var source = ResolveStaticValue(mediaControl.Source, context);
        if (string.IsNullOrWhiteSpace(source) && mediaControl.Source is HmiExpressionProperty<string> expression)
            source = expression.Expression;
        var autoPlay = ResolvePropertyPreview(mediaControl.AutoPlay, context);
        html.Append("<div");
        AppendCommonAttributes(html, mediaControl, context,
            additionalStyle: "display: flex; flex-direction: column; overflow: hidden;");
        AppendAttribute(html, "data-media-playback", ResolvePropertyPreview(mediaControl.PlaybackCommand, context));
        AppendAttribute(html, "data-media-toggle", ResolvePropertyPreview(mediaControl.FullScreenToggle, context));
        AppendAttribute(html, "data-media-source", ResolvePropertyPreview(mediaControl.Source, context));
        AppendAttribute(html, "data-auto-play", autoPlay);
        AppendAttribute(html, "data-video-output", ResolvePropertyPreview(mediaControl.VideoOutput, context));
        AppendAttribute(html, "data-show-toolbar", ResolvePropertyPreview(mediaControl.ShowToolbar, context));
        AppendAttribute(html, "data-show-status-bar", ResolvePropertyPreview(mediaControl.ShowStatusBar, context));
        AppendAttribute(html, "data-toolbar-background-color", ResolvePropertyPreview(mediaControl.ToolbarBackgroundColor, context));
        AppendAttribute(html, "data-toolbar-foreground-color", ResolvePropertyPreview(mediaControl.ToolbarForegroundColor, context));
        AppendAttribute(html, "data-status-bar-background-color", ResolvePropertyPreview(mediaControl.StatusBarBackgroundColor, context));
        AppendAttribute(html, "data-status-bar-foreground-color", ResolvePropertyPreview(mediaControl.StatusBarForegroundColor, context));
        html.Append('>');
        void Bar(string role, HmiProperty<HmiColor>? background, HmiProperty<HmiColor>? foreground, HmiFont? font, string text)
        {
            var style = new StringBuilder("flex: 0 0 auto; padding: 2px 4px;");
            AppendColorStyle(style, "background-color", background); AppendColorStyle(style, "color", foreground);
            AppendFontStyle(style, font?.GetForCulture(context.CultureInfo?.LCID));
            html.Append("<div role=\"").Append(role).Append("\" style=\"").Append(style).Append("\">").Append(text).Append("</div>");
        }
        if (mediaControl.ShowToolbar is not null && ResolveStaticValue(mediaControl.ShowToolbar, context))
            Bar("toolbar", mediaControl.ToolbarBackgroundColor, mediaControl.ToolbarForegroundColor, mediaControl.ToolbarFont, "Media commands not loaded");
        html.Append("<div style=\"flex: 1 1 auto; display: grid; place-items: center; overflow: hidden;\">Media not loaded</div>");
        if (!string.IsNullOrWhiteSpace(source))
            html.Append("<div style=\"overflow: hidden; overflow-wrap: anywhere;\">Source: ").Append(WebUtility.HtmlEncode(source)).Append("</div>");
        if (autoPlay is not null)
            html.Append("<div>Autoplay: ").Append(WebUtility.HtmlEncode(autoPlay)).Append("</div>");
        if (mediaControl.ShowStatusBar is not null && ResolveStaticValue(mediaControl.ShowStatusBar, context))
            Bar("status", mediaControl.StatusBarBackgroundColor, mediaControl.StatusBarForegroundColor, mediaControl.StatusBarFont, "Media status not loaded");
        html.Append("</div>");
    }

    private static async ValueTask AppendWebControlAsync(StringBuilder html, HmiWebControl webControl,
        IHmiProject? project, HmiHtmlConvertContext context, CancellationToken cancellationToken)
    {
        var url = ResolveStaticValue(webControl.Url, context);
        if (string.IsNullOrWhiteSpace(url))
            url = ResolveStaticValue(webControl.HomeUrl, context);
        var showAddressBar = webControl.ShowAddressBar is null || ResolveStaticValue(webControl.ShowAddressBar, context);

        html.Append("<div");
        AppendCommonAttributes(
            html,
            webControl,
            context,
            additionalStyle: "display: flex; flex-direction: column; overflow: hidden;");
        AppendAttribute(html, "data-url", url);
        if (webControl.IsPdfView)
        {
            html.Append(" data-hmi-pdf-view></div>");
            return;
        }
        AppendBooleanAttribute(html, "data-use-parameter-placeholders", webControl.UseParameterPlaceholders is not null && ResolveStaticValue(webControl.UseParameterPlaceholders, context));
        AppendAttribute(html, "data-navigate-back", ResolvePropertyPreview(webControl.NavigateBack, context));
        AppendAttribute(html, "data-navigate-forward", ResolvePropertyPreview(webControl.NavigateForward, context));
        AppendAttribute(html, "data-stop", ResolvePropertyPreview(webControl.Stop, context));
        AppendAttribute(html, "data-refresh", ResolvePropertyPreview(webControl.Refresh, context));
        html.Append('>');
        if (showAddressBar)
        {
            html.Append("<div style=\"flex: 0 0 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-bottom: 1px solid currentColor; padding: 2px 4px;\">");
            html.Append(WebUtility.HtmlEncode(url ?? string.Empty)).Append("</div>");
        }
        if (webControl.ProjectDocumentsOnly == true)
        {
            var file = project is IHmiProjectDocumentProvider provider && !string.IsNullOrEmpty(url)
                ? await provider.GetProjectDocumentAsync(url!, cancellationToken).ConfigureAwait(false) : null;
            if (file?.Mime == "application/pdf")
                html.Append("<div style=\"overflow:auto;\" data-hmi-report-pdf=\"").Append(Convert.ToBase64String(file.Bytes)).Append("\"></div>");
            else if (file?.Mime is "image/png" or "image/jpeg")
                html.Append("<img alt=\"\" style=\"width:100%;height:100%;object-fit:contain\" src=\"data:")
                    .Append(file.Mime).Append(";base64,").Append(Convert.ToBase64String(file.Bytes)).Append("\">");
            else if (!showAddressBar) html.Append(WebUtility.HtmlEncode(url));
            html.Append("</div>");
            return;
        }
        var frameUrl = Uri.TryCreate(url, UriKind.Absolute, out var address)
            && (address.Scheme == Uri.UriSchemeHttp || address.Scheme == Uri.UriSchemeHttps)
            ? url : "about:blank";
        html.Append("<iframe title=\"Web browser\" sandbox=\"allow-scripts allow-forms allow-same-origin\" referrerpolicy=\"no-referrer\" style=\"flex: 1 1 auto; width: 100%; min-height: 0; border: 0;\"");
        AppendAttribute(html, "src", frameUrl);
        html.Append("></iframe></div>");
    }

    private static void AppendPerformanceGanttControl(StringBuilder html, HmiPerformanceGanttControl control, HmiHtmlConvertContext context)
    {
        var culture = context.CultureInfo;
        var snapshots = context.Options.PerformanceGanttSnapshots?.Invoke(control) ?? [];
        var valid = snapshots.Where(snapshot => snapshot.Start < snapshot.End).ToLookup(snapshot => snapshot.Timeframe, StringComparer.Ordinal);
        var configured = control.Timeframes.Count == 0
            ? valid.Select(group => new HmiPerformanceGanttTimeframe(group.Key, true, null, null, null, null, null))
            : control.Timeframes.Where(frame => frame.Visible != false);
        var frames = configured.Select(frame => (Frame: frame, Snapshot: valid[frame.Name].FirstOrDefault())).ToArray();
        var hasData = frames.Any(frame => frame.Snapshot is not null);
        var showToolbar = ResolveStaticValue(control.ShowToolbar, context);
        var canZoom = showToolbar && control.ToolbarButtons.Any(IsZoomButton);
        var allLanes = frames.SelectMany(frame => frame.Snapshot?.Lanes ?? []);
        var equipment = control.Equipment.Count == 0
            ? allLanes.Select(lane => lane.Equipment).Distinct(StringComparer.Ordinal).Select(name => new HmiPerformanceGanttItem(name, null, true))
            : control.Equipment.Where(entry => entry.Visible != false);
        var operands = (control.Operands.Count == 0
            ? allLanes.Select(lane => lane.Operand).Distinct(StringComparer.Ordinal).Select(name => new HmiPerformanceGanttItem(name, null, true))
            : control.Operands.Where(entry => entry.Visible != false)).ToArray();
        var visibility = control.VisibilityOverrides.Where(entry => entry.IndicatorType is null or 2)
            .ToLookup(entry => (entry.Equipment, entry.Operand));
        var lanes = equipment.SelectMany(equip => operands
            .Where(operand => visibility[(equip.Name, operand.Name)].LastOrDefault()?.Visible != false)
            .Select(operand => (Equipment: equip, Operand: operand))).ToArray();
        var showNumber = ResolveStaticValue(control.ShowNumberColumn, context);
        var showEquipment = ResolveStaticValue(control.ShowEquipmentColumn, context);
        var showIndicator = control.ShowIndicatorColumn is null || ResolveStaticValue(control.ShowIndicatorColumn, context);
        var showPeriod = ResolveStaticValue(control.ShowPeriodColumn, context);
        var showFrequency = ResolveStaticValue(control.ShowFrequencyColumn, context);
        var useEquipmentColor = ResolveStaticValue(control.UseEquipmentColor, context);
        var useIndicatorColor = ResolveStaticValue(control.UseIndicatorColor, context);
        var status = hasData ? (lanes.Length == 0 ? "No visible operands" : "Performance snapshot") : "Performance data not loaded";
        var contentStyle = new StringBuilder("flex:1 1 auto;min-height:0;overflow:auto;");
        AppendColorStyle(contentStyle, "background-color", control.ContentBackgroundColor);
        AppendColorStyle(contentStyle, "color", control.ContentForegroundColor);
        AppendFontStyle(contentStyle, control.ContentFont?.GetForCulture(culture?.LCID));
        var headerStyle = new StringBuilder("text-align:left;padding:2px 6px;");
        AppendColorStyle(headerStyle, "background-color", control.HeaderBackgroundColor);
        AppendFontStyle(headerStyle, control.HeaderFont?.GetForCulture(culture?.LCID));
        if (control.HeaderBorderColor?.StaticValue is { } borderColor)
            headerStyle.Append("border:1px solid ").Append(ToCss(borderColor)).Append(';');

        static string Utc(DateTimeOffset value) => value.UtcDateTime.ToString("yyyy-MM-dd HH:mm:ss.fff 'UTC'", CultureInfo.InvariantCulture);
        static string EpochMilliseconds(DateTimeOffset value) => (value - UnixEpoch).TotalMilliseconds.ToString(CultureInfo.InvariantCulture);
        static bool IsZoomButton(HmiPerformanceGanttToolbarButton button) =>
            button.Visible != false && button.Enabled != false && button.Active != false && button.ZoomCommand.HasValue;
        static string Label(HmiPerformanceGanttItem item) => string.IsNullOrWhiteSpace(item.DisplayName) ? item.Name : item.DisplayName;

        void Header(string title, bool timeline = false)
        {
            html.Append("<th scope=\"col\"");
            if (timeline) html.Append(" data-gantt-range-label");
            AppendAttribute(html, "style", headerStyle.ToString());
            html.Append('>').Append(WebUtility.HtmlEncode(title)).Append("</th>");
        }

        void Cell(string? value, HmiColor? color = null)
        {
            html.Append("<td");
            AppendAttribute(html, "style", color is { } foreground ? $"padding:2px 6px;color:{ToCss(foreground)};" : "padding:2px 6px;");
            html.Append('>').Append(WebUtility.HtmlEncode(value)).Append("</td>");
        }

        html.Append("<div");
        AppendCommonAttributes(html, control, context, additionalStyle: "display:flex;flex-direction:column;overflow:hidden;");
        html.Append(" data-performance-gantt>");
        AppendPerformanceSelection(html, control.Performance, context, control.TimeRanges?.Count > 0);
        if (ResolveStaticValue(control.ShowTitle, context))
            html.Append("<div style=\"flex:none;padding:2px 6px;\">")
                .Append(WebUtility.HtmlEncode(control.Caption?.GetText(culture) ?? control.Name)).Append("</div>");
        if (showToolbar)
        {
            html.Append("<div role=\"toolbar\" aria-label=\"Performance timeline\" style=\"flex:none;display:flex;overflow:auto;\">");
            foreach (var button in control.ToolbarButtons.Where(button => button.Visible != false))
            {
                html.Append("<button type=\"button\"");
                if (hasData && IsZoomButton(button))
                {
                    AppendAttribute(html, "data-gantt-zoom-command", button.ZoomCommand!.Value.ToString().ToLowerInvariant());
                    if (button.ZoomCommand == HmiPerformanceGanttZoomCommand.Area)
                        AppendAttribute(html, "aria-pressed", "false");
                }
                else if (button.SourceId == 4 && control.PrintButton is { Visible: true, ControlId: 4 } print)
                {
                    AppendAttribute(html, "data-performance-print", "4");
                    if (!print.Enabled || !print.Active) html.Append(" disabled");
                }
                else html.Append(" disabled");
                AppendAttribute(html, "title", button.Tooltip?.GetText(culture));
                var name = button.ZoomCommand switch
                {
                    HmiPerformanceGanttZoomCommand.Area => "Zoom Area",
                    HmiPerformanceGanttZoomCommand.In => "Zoom In",
                    HmiPerformanceGanttZoomCommand.Out => "Zoom Out",
                    HmiPerformanceGanttZoomCommand.Original => "Original View",
                    _ => button.Name,
                };
                html.Append('>').Append(WebUtility.HtmlEncode(name)).Append("</button>");
            }
            html.Append("</div>");
        }
        html.Append("<div");
        AppendAttribute(html, "style", contentStyle.ToString());
        html.Append('>');
        if (frames.Length == 0 || !hasData && !ResolveStaticValue(control.ShowStatusBar, context))
            html.Append("<div data-performance-gantt-state style=\"padding:2px 6px;\">").Append(status).Append("</div>");
        foreach (var (frame, snapshot) in frames)
        {
            var data = snapshot?.Lanes.ToLookup(lane => (lane.Equipment, lane.Operand));
            var zoomable = canZoom && snapshot is not null;
            html.Append("<table style=\"border-collapse:collapse;width:100%;\"");
            if (zoomable)
            {
                AppendAttribute(html, "data-gantt-range-start", EpochMilliseconds(snapshot!.Start));
                AppendAttribute(html, "data-gantt-range-end", EpochMilliseconds(snapshot.End));
            }
            html.Append("><caption>")
                .Append(WebUtility.HtmlEncode(frame.Name)).Append("</caption><thead><tr>");
            if (showNumber) Header("No.");
            if (showEquipment) Header("Equipment");
            if (showIndicator) Header("Indicator");
            if (showPeriod) Header("Period (s)");
            if (showFrequency) Header("Frequency");
            Header(snapshot is not null ? $"{Utc(snapshot.Start)} – {Utc(snapshot.End)}" : $"{frame.Begin} – {frame.End}", zoomable);
            html.Append("</tr></thead><tbody>");
            for (var index = 0; index < lanes.Length; index++)
            {
                var (equip, operand) = lanes[index];
                var lane = data?[(equip.Name, operand.Name)].FirstOrDefault();
                html.Append("<tr");
                AppendAttribute(html, "data-equipment", equip.Name);
                AppendAttribute(html, "data-operand", operand.Name);
                if (index % 2 == 1 && control.AlternateRowColor?.StaticValue is { } alternate)
                    AppendAttribute(html, "style", $"background-color:{ToCss(alternate)};");
                html.Append('>');
                if (showNumber) Cell((index + 1).ToString(CultureInfo.InvariantCulture));
                if (showEquipment) Cell(Label(equip), useEquipmentColor ? equip.ForegroundColor : null);
                if (showIndicator) Cell(Label(operand), useIndicatorColor ? operand.ForegroundColor : null);
                if (showPeriod) Cell(lane?.PeriodSeconds is double seconds && IsFinite(seconds) && seconds >= 0
                    ? seconds.ToString("0.###", CultureInfo.InvariantCulture) : null);
                if (showFrequency) Cell(lane?.Frequency is int frequency && frequency >= 0
                    ? frequency.ToString(CultureInfo.InvariantCulture) : null);
                html.Append("<td style=\"width:100%;min-width:120px;padding:2px 4px;\"><div style=\"height:1em;position:relative;\"");
                if (zoomable) html.Append(" data-gantt-track");
                html.Append('>');
                if (lane is not null && snapshot is not null)
                    foreach (var interval in lane.Intervals)
                    {
                        var start = interval.Start < snapshot.Start ? snapshot.Start : interval.Start;
                        var end = interval.End > snapshot.End ? snapshot.End : interval.End;
                        if (start >= end) continue;
                        var duration = (snapshot.End - snapshot.Start).TotalMilliseconds;
                        var left = (start - snapshot.Start).TotalMilliseconds / duration * 100;
                        var width = (end - start).TotalMilliseconds / duration * 100;
                        var color = interval.Color ?? (useIndicatorColor ? operand.BackgroundColor : null) ??
                            (useEquipmentColor ? equip.BackgroundColor : null);
                        var tooltip = interval.Tooltip ?? operand.Tooltip;
                        var label = $"{Label(equip)} / {Label(operand)}: {Utc(start)} – {Utc(end)}";
                        html.Append("<div data-gantt-interval role=\"img\"");
                        if (zoomable)
                        {
                            AppendAttribute(html, "data-gantt-interval-start", EpochMilliseconds(start));
                            AppendAttribute(html, "data-gantt-interval-end", EpochMilliseconds(end));
                        }
                        AppendAttribute(html, "aria-label", label);
                        AppendAttribute(html, "title", string.IsNullOrWhiteSpace(tooltip) ? label : tooltip);
                        AppendAttribute(html, "style", $"position:absolute;top:0;bottom:0;left:{ToCss(left)}%;width:{ToCss(width)}%;background-color:{(color is { } fill ? ToCss(fill) : "#356da4")};");
                        html.Append("></div>");
                    }
                html.Append("</div></td></tr>");
            }
            html.Append("</tbody></table>");
        }
        html.Append("</div>");
        if (ResolveStaticValue(control.ShowStatusBar, context))
            html.Append("<div role=\"status\" style=\"flex:none;padding:2px 6px;\">").Append(status).Append("</div>");
        html.Append("</div>");
    }

    private static void AppendOnlineTableControl(StringBuilder html, HmiOnlineTableControl control, HmiHtmlConvertContext context)
    {
        var culture = context.CultureInfo;
        var rows = context.Options.OnlineTableRows?.Invoke(control);
        var editing = control.ToolbarButtons.Any(button => button.Editing);
        var showRowLabels = rows is not null && control.ShowRowLabels is not null && ResolveStaticValue(control.ShowRowLabels, context);
        var columns = control.Columns.Where(column => column.IsTimeColumn).ToList();
        var valuesByTime = control.Columns.Where(column => !column.IsTimeColumn)
            .ToLookup(column => column.TimeColumnName, StringComparer.Ordinal);
        var knownTimes = new HashSet<string>(columns.Select(column => column.Name), StringComparer.Ordinal);
        var ordered = control.GroupValueColumnsByTime
            ? columns.SelectMany(column => new[] { column }.Concat(valuesByTime[column.Name]))
                .Concat(valuesByTime.Where(group => !knownTimes.Contains(group.Key)).SelectMany(group => group))
            : control.Columns;
        var visible = ordered
            .Distinct()
            .Where(column => column.Visible is null || ResolveStaticValue(column.Visible, context))
            .ToArray();
        var sortColumns = control.Columns.Where(column => !string.IsNullOrEmpty(column.Name) &&
                column.SortDirection?.StaticValue is 1 or 2 && column.SortIndex?.StaticValue is > 0)
            .OrderBy(column => column.SortIndex!.StaticValue).ToArray();
        var showSortIcon = ResolveStaticValue(control.ShowSortIcon, context);
        var showSortIndex = ResolveStaticValue(control.ShowSortIndex, context);
        var sortTrigger = ResolveStaticValue(control.ColumnHeaderSortTrigger, context);
        var showHeaders = control.ShowColumnHeaders is null || ResolveStaticValue(control.ShowColumnHeaders, context);
        var sortable = sortTrigger is 1 or 2 && showHeaders && rows is { Count: > 0 };
        var rankColumns = sortable ? visible.Concat(sortColumns).Where(column => !string.IsNullOrEmpty(column.Name)).Distinct().ToArray() : [];
        var ranks = rankColumns.Length == 0 ? null : GetOnlineTableSortRanks(rows!, rankColumns);
        var alternateRows = ResolveStaticValue(control.UseAlternatingRowColors, context);
        var showToolbar = ResolveStaticValue(control.ShowToolbar, context);
        var toolbarAlignment = ResolveStaticValue(control.ToolbarAlignment, context);
        var sideToolbar = showToolbar && toolbarAlignment is 2 or 3;
        var toolbarAfterTable = toolbarAlignment is 1 or 3;
        var toolbarButtons = showToolbar
            ? control.ToolbarButtons.Where(button => button.Visible is null || ResolveStaticValue(button.Visible, context)).ToArray()
            : [];
        bool CanExport(HmiOnlineTableToolbarButton button) => button.ExportsData &&
            (button.Enabled is null || ResolveStaticValue(button.Enabled, context)) &&
            (button.Active is null || ResolveStaticValue(button.Active, context));
        var canExport = rows is { Count: > 0 } && visible.Length > 0 && toolbarButtons.Any(CanExport);
        var exportSelection = canExport && ResolveStaticValue(control.ExportSelection, context) == 1;
        var showStatusBar = ResolveStaticValue(control.ShowStatusBar, context);
        var statusPanels = showStatusBar ? control.StatusBarPanels
            .Where(panel => panel.Visible is null || ResolveStaticValue(panel.Visible, context)).ToArray() : [];
        var trackStatusCell = statusPanels.Any(panel =>
            panel.Kind is HmiOnlineTableStatusBarPanelKind.SelectedRow or HmiOnlineTableStatusBarPanelKind.SelectedColumn);
        string? ColumnLabel(HmiOnlineTableColumn column)
        {
            var label = column.Caption?.GetText(culture);
            return string.IsNullOrWhiteSpace(label) ? column.Name : label;
        }

        var content = new StringBuilder("flex:1 1 auto;min-height:0;min-width:0;overflow:auto;");
        AppendColorStyle(content, "background-color", control.ContentBackgroundColor);
        AppendColorStyle(content, "color", control.ContentForegroundColor);
        AppendFontStyle(content, control.ContentFont?.GetForCulture(culture?.LCID));
        if (ranks is not null && alternateRows)
        {
            AppendColorStyle(content, "--online-table-stripe-bg", control.AlternatingRowBackgroundColor);
            AppendColorStyle(content, "--online-table-stripe-fg", control.AlternatingRowForegroundColor);
        }
        var header = new StringBuilder("padding:2px 4px;white-space:nowrap;");
        AppendColorStyle(header, "background-color", control.HeaderBackgroundColor);
        AppendColorStyle(header, "color", control.HeaderForegroundColor);
        if (control.HeaderBorderColor is not null)
        {
            header.Append("border:1px solid;");
            AppendColorStyle(header, "border-color", control.HeaderBorderColor);
        }
        AppendFontStyle(header, control.HeaderFont?.GetForCulture(culture?.LCID));
        if (control.ColumnHeaderAlignment is not null)
            header.Append("text-align:").Append(ToCss(ResolveStaticValue(control.ColumnHeaderAlignment, context))).Append(';');

        html.Append("<div");
        AppendCommonAttributes(html, control, context, additionalStyle: "display:flex;flex-direction:column;overflow:hidden;");
        if (trackStatusCell) html.Append(" data-online-table-status-root");
        if (canExport)
        {
            AppendAttribute(html, "data-online-table-headings", System.Text.Json.JsonSerializer.Serialize(visible.Select(ColumnLabel)));
            AppendAttribute(html, "data-online-table-name", control.Name);
            AppendAttribute(html, "data-export-file-name", control.ExportFileName);
            AppendStaticBooleanValueAttribute(html, "data-export-show-dialog", control.ExportShowDialog);
            AppendStaticBooleanValueAttribute(html, "data-export-file-name-changeable", control.ExportFileNameChangeable);
        }
        html.Append('>');
        AppendPerformanceSelection(html, control.Performance, context);
        if (control.ShowTitle is not null && ResolveStaticValue(control.ShowTitle, context))
            html.Append("<div data-online-table-title style=\"flex:none;padding:2px 4px;\">")
                .Append(WebUtility.HtmlEncode(control.Caption?.GetText(culture) ?? control.Name)).Append("</div>");
        void AppendToolbar()
        {
            if (!showToolbar) return;
            var style = new StringBuilder("flex:none;display:flex;overflow:auto;");
            if (sideToolbar) style.Append("flex-direction:column;max-width:100%;");
            if (ResolveStaticValue(control.UseToolbarBackgroundColor, context))
                AppendColorStyle(style, "background-color", control.ToolbarBackgroundColor);
            var buttonSize = ResolveStaticValue(control.ToolbarButtonSize, context);
            var buttonStyle = control.ToolbarButtonSize is not null && buttonSize is >= 0 and <= 280
                ? $"flex:none;min-width:{ToCss(Math.Max(28, buttonSize))}px;min-height:{ToCss(Math.Max(28, buttonSize))}px;"
                : null;
            html.Append("<div role=\"toolbar\" aria-label=\"Online table\"");
            if (sideToolbar) AppendAttribute(html, "aria-orientation", "vertical");
            AppendAttribute(html, "style", style.ToString());
            html.Append('>');
            foreach (var button in toolbarButtons)
            {
                if (button.BeginGroup is not null && ResolveStaticValue(button.BeginGroup, context))
                    html.Append(sideToolbar
                        ? "<span role=\"separator\" style=\"flex:none;border-block-start:1px solid;margin-block:3px;\"></span>"
                        : "<span role=\"separator\" style=\"border-inline-start:1px solid;margin-inline:3px;\"></span>");
                var tooltip = button.Tooltip?.GetText(culture);
                var label = button.Text?.GetText(culture);
                var exportButton = canExport && CanExport(button);
                html.Append("<button type=\"button\"");
                if (exportButton)
                    html.Append(" data-online-table-export");
                var print = button.PrintsView && (button.Enabled is null || ResolveStaticValue(button.Enabled, context)) &&
                    (button.Active is null || ResolveStaticValue(button.Active, context));
                if (print) AppendAttribute(html, "data-control-print", "true");
                if (!print && (!exportButton || exportSelection))
                    html.Append(" disabled");
                AppendAttribute(html, "data-command", button.Name);
                AppendAttribute(html, "style", buttonStyle);
                if (control.ShowToolbarTooltips is null || ResolveStaticValue(control.ShowToolbarTooltips, context))
                    AppendAttribute(html, "title", tooltip);
                html.Append('>').Append(WebUtility.HtmlEncode(string.IsNullOrWhiteSpace(label) ? button.Name : label)).Append("</button>");
            }
            html.Append("</div>");
        }

        if (sideToolbar)
            html.Append("<div style=\"display:flex;flex:1 1 auto;min-height:0;min-width:0;\">");
        if (!toolbarAfterTable) AppendToolbar();
        html.Append("<div");
        AppendAttribute(html, "style", content.ToString());
        if (ranks is not null)
        {
            AppendAttribute(html, "data-online-table-sort-trigger", sortTrigger.ToString(CultureInfo.InvariantCulture));
            AppendAttribute(html, "data-online-table-sort-sequence", ResolveStaticValue(control.ColumnSortSequence, context) == 1 ? "1" : "0");
            AppendAttribute(html, "data-online-table-sort-icon-visible", showSortIcon ? "true" : "false");
            AppendAttribute(html, "data-online-table-sort-index-visible", showSortIndex ? "true" : "false");
            AppendAttribute(html, "data-online-table-sort-order", System.Text.Json.JsonSerializer.Serialize(sortColumns.Select(column =>
                new[] { Array.IndexOf(rankColumns, column), column.SortDirection!.StaticValue })));
        }
        html.Append("><table style=\"border-collapse:collapse;min-width:100%;\">");
        if (visible.Length > 0 && showHeaders)
        {
            html.Append("<thead><tr>");
            if (showRowLabels)
                html.Append("<th scope=\"col\" aria-label=\"Row\"></th>");
            if (exportSelection)
                html.Append("<th scope=\"col\" aria-label=\"Export selection\"></th>");
            foreach (var column in visible)
            {
                var label = ColumnLabel(column);
                var style = new StringBuilder(header.ToString());
                if (TryGetStaticValue(column.Width, out var width) && width > 0 && IsFinite(width))
                    style.Append("width:").Append(ToCss(width)).Append("px;");
                html.Append("<th scope=\"col\"");
                AppendAttribute(html, "style", style.ToString());
                AppendAttribute(html, "data-column-name", column.Name);
                AppendAttribute(html, "data-time-column", column.TimeColumnName);
                AppendAttribute(html, "data-source-name", column.DataSourceName);
                AppendAttribute(html, "aria-label", label);
                var rankColumn = Array.IndexOf(rankColumns, column);
                if (rankColumn >= 0)
                    AppendAttribute(html, "data-online-table-sort", rankColumn.ToString(CultureInfo.InvariantCulture));
                var sorted = sortColumns.Contains(column);
                var descending = column.SortDirection?.StaticValue == 2;
                if (sorted && column == sortColumns[0])
                    AppendAttribute(html, "aria-sort", descending ? "descending" : "ascending");
                html.Append('>');
                if (rankColumn >= 0)
                {
                    html.Append("<button type=\"button\"");
                    AppendAttribute(html, "aria-label", label);
                    html.Append('>');
                }
                if (column.HideTitleText is null || !ResolveStaticValue(column.HideTitleText, context))
                    html.Append(WebUtility.HtmlEncode(label));
                if (sorted && showSortIcon)
                    html.Append("<span aria-hidden=\"true\" data-online-table-sort-icon style=\"margin-inline-start:.3em;\">")
                        .Append(descending ? "&#8595;" : "&#8593;").Append("</span>");
                if (sorted && showSortIndex)
                    html.Append("<span data-online-table-sort-index style=\"margin-inline-start:.3em;\">")
                        .Append(column.SortIndex!.StaticValue.ToString(CultureInfo.InvariantCulture)).Append("</span>");
                if (rankColumn >= 0)
                    html.Append("</button>");
                html.Append("</th>");
            }
            html.Append("</tr></thead>");
        }
        if (rows is { Count: > 0 } && visible.Length > 0)
        {
            var useColumnBackground = ResolveStaticValue(control.UseColumnBackgroundColors, context);
            var useColumnForeground = ResolveStaticValue(control.UseColumnForegroundColors, context);
            var grid = new StringBuilder("padding:2px 4px;white-space:nowrap;");
            var gridWidth = control.GridLineWidth is null ? 1 : Math.Max(0, ResolveStaticValue(control.GridLineWidth, context));
            if (gridWidth > 0)
            {
                if (ResolveStaticValue(control.ShowHorizontalGridLines, context))
                    grid.Append("border-bottom:").Append(ToCss(gridWidth)).Append("px solid;");
                if (ResolveStaticValue(control.ShowVerticalGridLines, context))
                    grid.Append("border-right:").Append(ToCss(gridWidth)).Append("px solid;");
                AppendColorStyle(grid, "border-color", control.GridLineColor);
            }

            html.Append("<tbody>");
            var rowNumber = 0;
            var selectedIds = control.SelectedId == null ? null : context.Options.ArchiveSelection?.Invoke(control);
            foreach (var (row, originalIndex) in SortOnlineTableRows(rows, sortColumns))
            {
                rowNumber++;
                html.Append("<tr");
                if (control.SelectedId != null && row.TryGetValue("ID", out var rawId) &&
                    rawId is int or long or double or decimal or short or uint &&
                    double.TryParse(Convert.ToString(rawId, CultureInfo.InvariantCulture), NumberStyles.Float,
                        CultureInfo.InvariantCulture, out var id) && id >= int.MinValue && id <= int.MaxValue && id == (int)id)
                {
                    var selected = selectedIds?.Contains((int)id) ?? id == control.SelectedId.StaticValue;
                    AppendAttribute(html, "data-archive-id", ToCss(id));
                    AppendAttribute(html, "aria-selected", selected ? "true" : "false");
                    var style = new StringBuilder("cursor:pointer;");
                    if (selected)
                    {
                        AppendColorStyle(style, "background-color", control.SelectedRowColor);
                        AppendColorStyle(style, "color", control.SelectedRowForegroundColor);
                    }
                    AppendAttribute(html, "style", style.ToString());
                }
                if (ranks is not null)
                {
                    AppendAttribute(html, "data-online-table-row-order", originalIndex.ToString(CultureInfo.InvariantCulture));
                    AppendAttribute(html, "data-online-table-ranks", string.Join(",", ranks.Select(rank =>
                        rank[originalIndex].ToString(CultureInfo.InvariantCulture))));
                }
                html.Append('>');
                if (showRowLabels)
                {
                    html.Append("<th scope=\"row\"");
                    AppendAttribute(html, "style", header.ToString());
                    html.Append('>').Append(rowNumber.ToString(CultureInfo.InvariantCulture)).Append("</th>");
                }
                if (exportSelection)
                {
                    html.Append("<td data-online-table-selection><input type=\"checkbox\"");
                    AppendAttribute(html, "aria-label", $"Select row {rowNumber}");
                    html.Append("></td>");
                }
                var columnNumber = 0;
                foreach (var column in visible)
                {
                    columnNumber++;
                    object? value = null;
                    if (column.Name is { Length: > 0 } name) row.TryGetValue(name, out value);
                    var annotated = value as HmiOnlineTableCellValue;
                    if (annotated is not null) value = annotated.Value;
                    var colors = GetOnlineTableCellColors(column, value, annotated?.IsUncertain == true);
                    var alternate = alternateRows && rowNumber % 2 == 0;
                    var style = new StringBuilder(grid.ToString());
                    var background = colors?.BackgroundColor ?? (useColumnBackground ? column.BackgroundColor : null);
                    var foreground = colors?.ForegroundColor ?? (useColumnForeground ? column.ForegroundColor : null);
                    if (ranks is null && alternate)
                    {
                        background ??= control.AlternatingRowBackgroundColor;
                        foreground ??= control.AlternatingRowForegroundColor;
                    }
                    AppendColorStyle(style, "background-color", background);
                    AppendColorStyle(style, "color", foreground);
                    if (ranks is not null && alternateRows && background?.StaticValue is null)
                        style.Append("background-color:var(--online-table-row-bg,transparent);");
                    if (ranks is not null && alternateRows && foreground?.StaticValue is null)
                        style.Append("color:var(--online-table-row-fg,inherit);");
                    if (TryGetStaticValue(column.Alignment, out var alignment))
                        style.Append("text-align:").Append(ToCss(alignment)).Append(';');
                    html.Append("<td");
                    if (editing && !column.IsTimeColumn && !ResolveStaticValue(column.HideText, context))
                    {
                        html.Append(" contenteditable=\"plaintext-only\" spellcheck=\"false\"");
                        style.Append("outline:1px dashed currentColor;outline-offset:-2px;cursor:text;");
                    }
                    if (trackStatusCell)
                    {
                        AppendAttribute(html, "data-online-table-cell", columnNumber.ToString(CultureInfo.InvariantCulture));
                        AppendAttribute(html, "tabindex", rowNumber == 1 && columnNumber == 1 ? "0" : "-1");
                    }
                    AppendAttribute(html, "style", style.ToString());
                    html.Append('>');
                    if (!ResolveStaticValue(column.HideText, context))
                        html.Append(WebUtility.HtmlEncode(FormatOnlineTableCell(column, value, context)));
                    html.Append("</td>");
                }
                html.Append("</tr>");
            }
            html.Append("</tbody>");
        }
        html.Append("</table></div>");
        if (toolbarAfterTable) AppendToolbar();
        if (sideToolbar) html.Append("</div>");
        if (showStatusBar)
        {
            var statusStyle = new StringBuilder("flex:none;padding:2px 4px;");
            if (ResolveStaticValue(control.UseStatusBarBackgroundColor, context))
                AppendColorStyle(statusStyle, "background-color", control.StatusBarBackgroundColor);
            AppendColorStyle(statusStyle, "color", control.StatusBarForegroundColor);
            AppendFontStyle(statusStyle, control.StatusBarFont?.GetForCulture(culture?.LCID));
            html.Append("<div role=\"status\"");
            if (control.StatusBarPanels.Count > 0)
            {
                statusStyle.Append("display:flex;gap:.6em;overflow:auto;white-space:nowrap;");
                AppendAttribute(html, "aria-live", "off");
            }
            AppendAttribute(html, "style", statusStyle.ToString());
            html.Append('>');
            var snapshotStatus = rows is null ? "Archive data not loaded" :
                rows.Count == 0 ? "No archive rows" : rows.Count == 1 ? "1 row" :
                rows.Count.ToString(CultureInfo.InvariantCulture) + " rows";
            if (control.StatusBarPanels.Count == 0)
                html.Append(snapshotStatus);
            foreach (var panel in statusPanels)
            {
                html.Append("<span");
                AppendAttribute(html, "data-online-table-status", panel.Kind.ToString());
                AppendAttribute(html, "data-status-name", panel.Name);
                if (control.ShowStatusBarTooltips is null || ResolveStaticValue(control.ShowStatusBarTooltips, context))
                    AppendAttribute(html, "title", panel.Tooltip?.GetText(culture));
                var width = ResolveStaticValue(panel.Width, context);
                if (panel.AutoSize is not null && !ResolveStaticValue(panel.AutoSize, context) && width > 0)
                    AppendAttribute(html, "style", $"flex:none;width:{ToCss(width)}px;overflow:hidden;text-overflow:ellipsis;");
                html.Append('>');
                switch (panel.Kind)
                {
                    case HmiOnlineTableStatusBarPanelKind.Date:
                        html.Append("<hmi-online-table-clock part-type=\"date\"></hmi-online-table-clock>");
                        break;
                    case HmiOnlineTableStatusBarPanelKind.Time:
                        html.Append("<hmi-online-table-clock part-type=\"time\"></hmi-online-table-clock>");
                        break;
                    case HmiOnlineTableStatusBarPanelKind.SelectedRow:
                        html.Append("Row —");
                        break;
                    case HmiOnlineTableStatusBarPanelKind.SelectedColumn:
                        html.Append("Column —");
                        break;
                    case HmiOnlineTableStatusBarPanelKind.ConnectionState:
                        html.Append(snapshotStatus);
                        break;
                    case HmiOnlineTableStatusBarPanelKind.QueryError:
                        if (rows is null or { Count: 0 }) html.Append(snapshotStatus);
                        break;
                    case HmiOnlineTableStatusBarPanelKind.TimeBase:
                        html.Append("UTC");
                        break;
                    default:
                        html.Append(WebUtility.HtmlEncode(panel.Text?.GetText(culture)));
                        break;
                }
                html.Append("</span>");
            }
            html.Append("</div>");
        }
        html.Append("</div>");
    }

    private static IEnumerable<(IReadOnlyDictionary<string, object?> Row, int Index)> SortOnlineTableRows(
        IReadOnlyList<IReadOnlyDictionary<string, object?>> rows, HmiOnlineTableColumn[] columns)
    {
        var indexed = rows.Select((row, index) => (Row: row, Index: index));
        IOrderedEnumerable<(IReadOnlyDictionary<string, object?> Row, int Index)>? sorted = null;
        foreach (var column in columns)
        {
            var descending = column.SortDirection?.StaticValue == 2;
            var comparer = Comparer<(int Kind, object? Value)>.Create((left, right) => CompareOnlineTableSortKeys(left, right, descending));
            (int, object?) Key((IReadOnlyDictionary<string, object?> Row, int Index) entry) => GetOnlineTableSortKey(entry.Row, column.Name!);
            sorted = sorted is null ? indexed.OrderBy(Key, comparer) : sorted.ThenBy(Key, comparer);
        }
        return sorted ?? indexed;
    }

    private static int[][] GetOnlineTableSortRanks(IReadOnlyList<IReadOnlyDictionary<string, object?>> rows, HmiOnlineTableColumn[] columns)
    {
        var comparer = Comparer<(int Kind, object? Value)>.Create((left, right) => CompareOnlineTableSortKeys(left, right, false));
        return columns.Select(column =>
        {
            var rankByRow = new int[rows.Count];
            var previous = default((int Kind, object? Value));
            var rank = 0;
            foreach (var (key, index) in rows.Select((row, index) => (Key: GetOnlineTableSortKey(row, column.Name!), Index: index))
                .OrderBy(entry => entry.Key, comparer))
            {
                if (key.Kind == 0) break;
                if (CompareOnlineTableSortKeys(previous, key, false) != 0) rank++;
                rankByRow[index] = rank;
                previous = key;
            }
            return rankByRow;
        }).ToArray();
    }

    private static (int Kind, object? Value) GetOnlineTableSortKey(IReadOnlyDictionary<string, object?> row, string name)
    {
        if (!row.TryGetValue(name, out var value)) return default;
        if (value is HmiOnlineTableCellValue cell) value = cell.Value;
        switch (value)
        {
            case string text: return (2, text);
            case DateTimeOffset time: return (1, (double)time.ToUnixTimeMilliseconds());
            case bool flag: return (3, flag);
            case sbyte or byte or short or ushort or int or uint or long or ulong or float or double or decimal:
                var number = Convert.ToDouble(value, CultureInfo.InvariantCulture);
                return IsFinite(number) ? (1, number) : default;
            default: return default;
        }
    }

    private static int CompareOnlineTableSortKeys((int Kind, object? Value) left, (int Kind, object? Value) right, bool descending)
    {
        if (left.Kind == 0 || right.Kind == 0) return right.Kind.CompareTo(left.Kind);
        if (descending) (left, right) = (right, left);
        var kinds = left.Kind.CompareTo(right.Kind);
        if (kinds != 0) return kinds;
        return left.Value is string text ? string.CompareOrdinal(text, (string)right.Value!) :
            ((IComparable)left.Value!).CompareTo(right.Value);
    }

    private static HmiOnlineTableCellColorRule? GetOnlineTableCellColors(HmiOnlineTableColumn column, object? value, bool uncertain)
    {
        if (column.IsTimeColumn || column.ColorRules.Count == 0) return null;
        if (value is string && uncertain)
            return column.ColorRules.FirstOrDefault(rule => rule.Enabled && rule.Condition == HmiOnlineTableCellColorCondition.UncertainText);
        if (value is not (sbyte or byte or short or ushort or int or uint or long or ulong or float or double or decimal))
            return null;

        var number = Convert.ToDouble(value, CultureInfo.InvariantCulture);
        if (!IsFinite(number)) return null;
        return column.ColorRules.FirstOrDefault(rule => rule.Enabled && rule.Limit is double limit && IsFinite(limit) &&
            (rule.Condition == HmiOnlineTableCellColorCondition.BelowLimit && number < limit ||
             rule.Condition == HmiOnlineTableCellColorCondition.AboveLimit && number > limit));
    }

    private static string? FormatOnlineTableCell(HmiOnlineTableColumn column, object? value, HmiHtmlConvertContext context)
    {
        if (column.IsTimeColumn && value is DateTimeOffset timestamp)
        {
            var showDate = column.ShowDate is null || ResolveStaticValue(column.ShowDate, context);
            return FormatOnlineTableTimestamp(column, timestamp.UtcDateTime, showDate);
        }

        return value switch
        {
            string text => text,
            bool flag => flag ? "true" : "false",
            double number when IsFinite(number) => FormatOnlineTableNumber(column, number, context),
            float number when IsFinite(number) => FormatOnlineTableNumber(column, number, context),
            IFormattable number when value is sbyte or byte or short or ushort or int or uint or long or ulong or decimal =>
                FormatOnlineTableNumber(column, number, context),
            _ => null
        };
    }

    private static string FormatOnlineTableTimestamp(HmiOnlineTableColumn column, DateTime timestamp, bool showDate)
    {
        var datePattern = column.DateFormat?.Trim();
        if (string.IsNullOrEmpty(datePattern) ||
            !System.Text.RegularExpressions.Regex.IsMatch(datePattern, @"\A(?:dd|MMM?|yyyy|yy)(?:[ ./,-]+(?:dd|MMM?|yyyy|yy))*\z"))
            datePattern = "yyyy-MM-dd";

        var timePattern = column.TimeFormat?.Trim();
        if (string.IsNullOrEmpty(timePattern) ||
            !System.Text.RegularExpressions.Regex.IsMatch(timePattern, @"\A(?:HH|hh):mm:ss(?:\.ms)?(?: tt)?\z"))
            timePattern = "HH:mm:ss.fff";
        else
            timePattern = timePattern.Replace(".ms", ".fff");

        return timestamp.ToString(showDate ? datePattern + " " + timePattern : timePattern, CultureInfo.InvariantCulture) + " UTC";
    }

    private static string FormatOnlineTableNumber(HmiOnlineTableColumn column, IFormattable number, HmiHtmlConvertContext context)
    {
        var culture = CultureInfo.InvariantCulture;
        if (column.IsTimeColumn)
            return number.ToString(null, culture);

        var exponential = ResolveStaticValue(column.ExponentialFormat, context);
        if (column.AutoDecimalPlaces is not null && !ResolveStaticValue(column.AutoDecimalPlaces, context) &&
            TryGetStaticValue(column.DecimalPlaces, out var places) && places >= 0)
            return number.ToString((exponential ? "e" : "F") + Math.Min(places, 12).ToString(culture), culture);

        var general = number.ToString(null, culture);
        if (!exponential)
            return general;

        // The general format supplies the significant digits without adding trailing zeroes.
        var exponentOffset = general.IndexOfAny(['E', 'e']);
        var mantissa = exponentOffset < 0 ? general : general.Substring(0, exponentOffset);
        var digits = mantissa.TrimStart('-').Replace(".", string.Empty).Trim('0');
        return number.ToString("e" + Math.Max(0, digits.Length - 1).ToString(culture), culture);
    }

    private static void AppendDataGridControl(StringBuilder html, HmiDataGridControl dataGridControl, HmiHtmlConvertContext context)
    {
        var showToolbar = dataGridControl.ShowToolbar is not null && ResolveStaticValue(dataGridControl.ShowToolbar, context);
        var showStatusBar = dataGridControl.ShowStatusBar is not null && ResolveStaticValue(dataGridControl.ShowStatusBar, context);
        var showExportCsv = dataGridControl.ShowExportCsv is not null && ResolveStaticValue(dataGridControl.ShowExportCsv, context);
        var showProperties = dataGridControl.ShowProperties is not null && ResolveStaticValue(dataGridControl.ShowProperties, context);
        var absoluteMode = dataGridControl.TimePeriodAbsoluteMode is not null && ResolveStaticValue(dataGridControl.TimePeriodAbsoluteMode, context);

        html.Append("<div");
        AppendCommonAttributes(
            html,
            dataGridControl,
            context,
            additionalStyle: "display: flex; flex-direction: column; overflow: hidden;");
        AppendAttribute(html, "data-show-toolbar", ResolvePropertyPreview(dataGridControl.ShowToolbar, context));
        AppendAttribute(html, "data-show-status-bar", ResolvePropertyPreview(dataGridControl.ShowStatusBar, context));
        AppendAttribute(html, "data-show-export-csv", ResolvePropertyPreview(dataGridControl.ShowExportCsv, context));
        AppendAttribute(html, "data-show-properties", ResolvePropertyPreview(dataGridControl.ShowProperties, context));
        AppendAttribute(html, "data-source-kind", ResolvePropertyPreview(dataGridControl.DataSourceKind, context));
        AppendAttribute(html, "data-source-kind-raw", dataGridControl.SourceDataSourceKind);
        AppendAttribute(html, "data-source-name", ResolvePropertyPreview(dataGridControl.DataSourceName, context));
        AppendAttribute(html, "data-table-or-view", ResolvePropertyPreview(dataGridControl.TableOrView, context));
        AppendAttribute(html, "data-time-sort", ResolvePropertyPreview(dataGridControl.TimeSortDirection, context));
        AppendAttribute(html, "data-time-sort-raw", dataGridControl.SourceTimeSortDirection);
        AppendAttribute(html, "data-historian-interpolated", ResolvePropertyPreview(dataGridControl.HistorianInterpolatedMode, context));
        AppendAttribute(html, "data-historian-interval", ResolvePropertyPreview(dataGridControl.HistorianInterpolationInterval, context));
        AppendAttribute(html, "data-time-period-absolute", ResolvePropertyPreview(dataGridControl.TimePeriodAbsoluteMode, context));
        AppendAttribute(html, "data-time-period-duration", ResolvePropertyPreview(dataGridControl.TimePeriodDuration, context));
        AppendAttribute(html, "data-time-period-start", ResolvePropertyPreview(dataGridControl.TimePeriodStart, context));
        AppendAttribute(html, "data-time-period-end", ResolvePropertyPreview(dataGridControl.TimePeriodEnd, context));
        html.Append('>');

        if (showToolbar)
        {
            html.Append("<div style=\"flex: 0 0 auto; border-bottom: 1px solid currentColor; padding: 2px 4px;\">Data grid");
            if (showExportCsv)
                html.Append(" · Export CSV");
            if (showProperties)
                html.Append(" · Properties");
            html.Append("</div>");
        }

        html.Append("<div style=\"flex: 0 0 auto; padding: 2px 4px;\">");
        if (absoluteMode)
        {
            html.Append("Time: ")
                .Append(WebUtility.HtmlEncode(ResolveStaticValue(dataGridControl.TimePeriodStart, context) ?? string.Empty))
                .Append(" – ")
                .Append(WebUtility.HtmlEncode(ResolveStaticValue(dataGridControl.TimePeriodEnd, context) ?? string.Empty));
        }
        else
        {
            html.Append("Duration: ")
                .Append(WebUtility.HtmlEncode(ResolveStaticValue(dataGridControl.TimePeriodDuration, context) ?? string.Empty));
        }
        html.Append("</div><div style=\"flex: 1 1 auto; display: grid; place-items: center; overflow: hidden;\">");
        var dataSourceKind = dataGridControl.DataSourceKind is null ? null : ResolveStaticValue(dataGridControl.DataSourceKind, context).ToString();
        var dataSourceName = ResolveStaticValue(dataGridControl.DataSourceName, context);
        var tableOrView = ResolveStaticValue(dataGridControl.TableOrView, context);
        if (!string.IsNullOrWhiteSpace(dataSourceKind) || !string.IsNullOrWhiteSpace(dataSourceName) || !string.IsNullOrWhiteSpace(tableOrView))
        {
            html.Append(WebUtility.HtmlEncode(dataSourceKind ?? "Data source"));
            if (!string.IsNullOrWhiteSpace(dataSourceName)) html.Append(": ").Append(WebUtility.HtmlEncode(dataSourceName));
            if (!string.IsNullOrWhiteSpace(tableOrView)) html.Append(" · ").Append(WebUtility.HtmlEncode(tableOrView));
        }
        else
        {
            html.Append("Data binding not decoded");
        }
        html.Append("</div>");

        if (showStatusBar)
            html.Append("<div style=\"flex: 0 0 auto; border-top: 1px solid currentColor; padding: 2px 4px;\">Status</div>");
        html.Append("</div>");
    }

    private static void AppendHeaderBorderWidth(StringBuilder style, HmiProperty<double>? property)
    {
        if (TryGetStaticValue(property, out var width) && width >= 0 && !double.IsNaN(width) && !double.IsInfinity(width))
            style.Append("border-width: ").Append(ToCss(width)).Append("px;");
    }

    private async ValueTask AppendUserViewControlAsync(StringBuilder html, HmiUserViewControl control, IHmiProject? project, HmiHtmlConvertContext context, IList<HmiScreenBase> screenStack, CancellationToken cancellationToken)
    {
        var grid = new StringBuilder(control.ShowGridLines is not null && !ResolveStaticValue(control.ShowGridLines, context) ? "border: 0;" : "border: 1px solid currentColor;");
        AppendColorStyle(grid, "border-color", control.GridLineColor);
        var header = new StringBuilder(grid.ToString());
        AppendColorStyle(header, "background-color", control.HeaderBackgroundColor);
        AppendColorStyle(header, "color", control.HeaderForegroundColor);
        AppendColorStyle(header, "border-color", control.HeaderBorderColor);
        AppendHeaderBorderWidth(header, control.HeaderBorderWidth);
        if (control.HeaderCornerRadius?.StaticValue is double radius && IsFinite(radius) && radius >= 0) header.Append("border-radius: ").Append(ToCss(radius)).Append("px;");
        AppendColorGradientStyle(header, CreateColorGradient(control.HeaderBackgroundColor, control.HeaderFirstGradientColor, control.HeaderFirstGradientOffset, control.HeaderMiddleGradientColor, control.HeaderSecondGradientColor, control.HeaderSecondGradientOffset, control.UseHeaderFirstGradient, control.UseHeaderSecondGradient, null));
        AppendFontStyle(header, control.HeaderFont?.GetForCulture(context.CultureInfo?.LCID));
        var content = new StringBuilder();
        AppendColorStyle(content, "background-color", control.ContentBackgroundColor);
        AppendColorStyle(content, "color", control.ContentForegroundColor);
        AppendFontStyle(content, control.ContentFont?.GetForCulture(context.CultureInfo?.LCID));
        html.Append("<div");
        AppendCommonAttributes(html, control, context, additionalStyle: "overflow: hidden;");
        AppendAttribute(html, "data-header-border-width", ResolvePropertyPreview(control.HeaderBorderWidth, context));
        AppendAttribute(html, "data-header-border-background-color", ResolvePropertyPreview(control.HeaderBorderBackgroundColor, context));
        AppendAttribute(html, "data-header-corner-radius", ResolvePropertyPreview(control.HeaderCornerRadius, context));
        AppendAttribute(html, "data-header-back-fill-style", ResolvePropertyPreview(control.HeaderBackFillStyle, context));
        AppendAttribute(html, "data-header-edge-style", ResolvePropertyPreview(control.HeaderEdgeStyle, context));
        AppendAttribute(html, "data-header-first-gradient-color", ResolvePropertyPreview(control.HeaderFirstGradientColor, context));
        AppendAttribute(html, "data-header-middle-gradient-color", ResolvePropertyPreview(control.HeaderMiddleGradientColor, context));
        AppendAttribute(html, "data-header-second-gradient-color", ResolvePropertyPreview(control.HeaderSecondGradientColor, context));
        AppendAttribute(html, "data-header-first-gradient-offset", ResolvePropertyPreview(control.HeaderFirstGradientOffset, context));
        AppendAttribute(html, "data-header-second-gradient-offset", ResolvePropertyPreview(control.HeaderSecondGradientOffset, context));
        AppendAttribute(html, "data-use-header-first-gradient", ResolvePropertyPreview(control.UseHeaderFirstGradient, context));
        AppendAttribute(html, "data-use-header-second-gradient", ResolvePropertyPreview(control.UseHeaderSecondGradient, context));
        AppendAttribute(html, "data-header-font-reference-device-size", ResolvePropertyPreview(control.HeaderFontReferenceDeviceSize, context));
        AppendAttribute(html, "data-content-font-reference-device-size", ResolvePropertyPreview(control.ContentFontReferenceDeviceSize, context));
        AppendAttribute(html, "data-show-grid-lines", ResolvePropertyPreview(control.ShowGridLines, context));
        AppendAttribute(html, "data-grid-line-color", ResolvePropertyPreview(control.GridLineColor, context));
        AppendAttribute(html, "data-alternating-row-background-color", ResolvePropertyPreview(control.AlternatingRowBackgroundColor, context));
        AppendAttribute(html, "data-selection-background-color", ResolvePropertyPreview(control.SelectionBackgroundColor, context));
        AppendAttribute(html, "data-selection-foreground-color", ResolvePropertyPreview(control.SelectionForegroundColor, context));
        if (control.ConfiguredUsers.Count > 0 || control.ConfiguredGroups.Count > 0)
        {
            var labels = context.CultureInfo?.LCID switch
            {
                1031 => new[] { "Benutzer", "Gruppe", "Gruppen" },
                2052 => new[] { "用户", "组", "用户组" },
                _ => new[] { "User", "Group", "Groups" }
            };
            html.Append(" data-hmi-user-view=\"true\" role=\"region\" aria-label=\"User view\"><div style=\"overflow:auto;height:100%;\">");
            void Table(IEnumerable<string> titles, IEnumerable<string[]> rows)
            {
                html.Append("<table style=\"width:100%;border-collapse:collapse;").Append(content).Append("\"><thead><tr>");
                foreach (var title in titles)
                    html.Append("<th style=\"").Append(header).Append("padding:6px;\">").Append(title).Append("</th>");
                html.Append("</tr></thead><tbody>");
                foreach (var row in rows)
                {
                    html.Append("<tr>");
                    foreach (var value in row)
                        html.Append("<td style=\"").Append(grid).Append("padding:6px;\">").Append(WebUtility.HtmlEncode(value)).Append("</td>");
                    html.Append("</tr>");
                }
                html.Append("</tbody></table>");
            }
            Table(labels.Take(2), control.ConfiguredUsers.Select(user => new[] { user.Name, user.Group }));
            Table(labels.Skip(2), control.ConfiguredGroups.Select(group => new[] { group }));
            html.Append("</div></div>");
            return;
        }
        html.Append(" data-hmi-user-view=\"true\" role=\"region\" aria-label=\"User view\"><table style=\"width: 100%; border-collapse: collapse;").Append(content)
            .Append("\"><thead><tr><th style=\"").Append(header).Append("\">User view</th></tr></thead><tbody><tr><td style=\"")
            .Append(grid).Append("text-align: center;\">User view data not loaded</td></tr></tbody></table>");
        var childContext = control.ChildCoordinateSpace == HmiChildCoordinateSpace.ScreenAbsolute
            ? context.WithPositionOffset(-control.X.GetStaticValueOrDefault(), -control.Y.GetStaticValueOrDefault()) : context;
        foreach (var child in control.Items)
            await AppendItemAsync(html, child, project, childContext, screenStack, cancellationToken).ConfigureAwait(false);
        html.Append("</div>");
    }

    private static void AppendStatusForceControl(StringBuilder html, HmiStatusForceControl control, HmiHtmlConvertContext context)
    {
        var grid = new StringBuilder(control.ShowGridLines is not null && !ResolveStaticValue(control.ShowGridLines, context) ? "border: 0;" : "border: 1px solid currentColor;");
        AppendColorStyle(grid, "border-color", control.GridLineColor);
        var header = new StringBuilder(grid.ToString());
        AppendColorStyle(header, "background-color", control.HeaderBackgroundColor);
        AppendColorStyle(header, "color", control.HeaderForegroundColor);
        AppendColorStyle(header, "border-color", control.HeaderBorderColor);
        AppendHeaderBorderWidth(header, control.HeaderBorderWidth);
        if (control.HeaderCornerRadius?.StaticValue is double radius && IsFinite(radius) && radius >= 0) header.Append("border-radius: ").Append(ToCss(radius)).Append("px;");
        AppendColorGradientStyle(header, CreateColorGradient(control.HeaderBackgroundColor, control.HeaderFirstGradientColor, control.HeaderFirstGradientOffset, control.HeaderMiddleGradientColor, control.HeaderSecondGradientColor, control.HeaderSecondGradientOffset, control.UseHeaderFirstGradient, control.UseHeaderSecondGradient, null));
        AppendFontStyle(header, control.HeaderFont?.GetForCulture(context.CultureInfo?.LCID));
        var content = new StringBuilder();
        AppendColorStyle(content, "background-color", control.ContentBackgroundColor);
        AppendColorStyle(content, "color", control.ContentForegroundColor);
        AppendFontStyle(content, control.ContentFont?.GetForCulture(context.CultureInfo?.LCID));
        html.Append("<div");
        AppendCommonAttributes(html, control, context, additionalStyle: "overflow: hidden;");
        AppendAttribute(html, "data-header-border-width", ResolvePropertyPreview(control.HeaderBorderWidth, context));
        AppendAttribute(html, "data-header-border-background-color", ResolvePropertyPreview(control.HeaderBorderBackgroundColor, context));
        AppendAttribute(html, "data-header-corner-radius", ResolvePropertyPreview(control.HeaderCornerRadius, context));
        AppendAttribute(html, "data-header-back-fill-style", ResolvePropertyPreview(control.HeaderBackFillStyle, context));
        AppendAttribute(html, "data-header-edge-style", ResolvePropertyPreview(control.HeaderEdgeStyle, context));
        AppendAttribute(html, "data-header-first-gradient-color", ResolvePropertyPreview(control.HeaderFirstGradientColor, context));
        AppendAttribute(html, "data-header-middle-gradient-color", ResolvePropertyPreview(control.HeaderMiddleGradientColor, context));
        AppendAttribute(html, "data-header-second-gradient-color", ResolvePropertyPreview(control.HeaderSecondGradientColor, context));
        AppendAttribute(html, "data-header-first-gradient-offset", ResolvePropertyPreview(control.HeaderFirstGradientOffset, context));
        AppendAttribute(html, "data-header-second-gradient-offset", ResolvePropertyPreview(control.HeaderSecondGradientOffset, context));
        AppendAttribute(html, "data-use-header-first-gradient", ResolvePropertyPreview(control.UseHeaderFirstGradient, context));
        AppendAttribute(html, "data-use-header-second-gradient", ResolvePropertyPreview(control.UseHeaderSecondGradient, context));
        AppendAttribute(html, "data-header-font-reference-device-size", ResolvePropertyPreview(control.HeaderFontReferenceDeviceSize, context));
        AppendAttribute(html, "data-content-font-reference-device-size", ResolvePropertyPreview(control.ContentFontReferenceDeviceSize, context));
        AppendAttribute(html, "data-show-grid-lines", ResolvePropertyPreview(control.ShowGridLines, context));
        AppendAttribute(html, "data-grid-line-color", ResolvePropertyPreview(control.GridLineColor, context));
        AppendAttribute(html, "data-alternating-row-background-color", ResolvePropertyPreview(control.AlternatingRowBackgroundColor, context));
        AppendAttribute(html, "data-selection-background-color", ResolvePropertyPreview(control.SelectionBackgroundColor, context));
        AppendAttribute(html, "data-selection-foreground-color", ResolvePropertyPreview(control.SelectionForegroundColor, context));
        html.Append(" role=\"region\" aria-label=\"Status/force\"><table style=\"width: 100%; border-collapse: collapse;").Append(content)
            .Append("\"><thead><tr><th style=\"").Append(header).Append("\">Status/force</th></tr></thead><tbody><tr><td style=\"")
            .Append(grid).Append("text-align: center;\">Status/force data not loaded</td></tr></tbody></table>");
        AppendStatusForceButtonAppearance(html, control, context);
        html.Append("</div>");
    }

    private static void AppendStatusForceButtonAppearance(StringBuilder html, HmiStatusForceControl control, HmiHtmlConvertContext context)
    {
        if (control.ButtonBackgroundColor is null && control.ButtonBorderBackgroundColor is null && control.ButtonBorderColor is null &&
            control.ButtonFirstGradientColor is null && control.ButtonMiddleGradientColor is null && control.ButtonSecondGradientColor is null &&
            control.ButtonBorderWidth is null && control.ButtonCornerRadius is null && control.ButtonEdgeStyle is null &&
            control.ButtonBackFillStyle is null && control.ButtonFirstGradientOffset is null && control.ButtonSecondGradientOffset is null &&
            control.UseButtonFirstGradient is null && control.UseButtonSecondGradient is null) return;
        html.Append("<div data-appearance-sample=\"button\" data-preview=\"appearance\"");
        AppendAttribute(html, "data-button-background-color", ResolvePropertyPreview(control.ButtonBackgroundColor, context));
        AppendAttribute(html, "data-button-border-background-color", ResolvePropertyPreview(control.ButtonBorderBackgroundColor, context));
        AppendAttribute(html, "data-button-border-color", ResolvePropertyPreview(control.ButtonBorderColor, context));
        AppendAttribute(html, "data-button-first-gradient-color", ResolvePropertyPreview(control.ButtonFirstGradientColor, context));
        AppendAttribute(html, "data-button-middle-gradient-color", ResolvePropertyPreview(control.ButtonMiddleGradientColor, context));
        AppendAttribute(html, "data-button-second-gradient-color", ResolvePropertyPreview(control.ButtonSecondGradientColor, context));
        AppendAttribute(html, "data-button-border-width", ResolvePropertyPreview(control.ButtonBorderWidth, context));
        AppendAttribute(html, "data-button-corner-radius", ResolvePropertyPreview(control.ButtonCornerRadius, context));
        AppendAttribute(html, "data-button-edge-style", ResolvePropertyPreview(control.ButtonEdgeStyle, context));
        AppendAttribute(html, "data-button-back-fill-style", ResolvePropertyPreview(control.ButtonBackFillStyle, context));
        AppendAttribute(html, "data-button-first-gradient-offset", ResolvePropertyPreview(control.ButtonFirstGradientOffset, context));
        AppendAttribute(html, "data-button-second-gradient-offset", ResolvePropertyPreview(control.ButtonSecondGradientOffset, context));
        AppendAttribute(html, "data-use-button-first-gradient", ResolvePropertyPreview(control.UseButtonFirstGradient, context));
        AppendAttribute(html, "data-use-button-second-gradient", ResolvePropertyPreview(control.UseButtonSecondGradient, context));
        var button = new StringBuilder("padding: 2px 4px;");
        AppendColorStyle(button, "background-color", control.ButtonBackgroundColor);
        AppendColorStyle(button, "border-color", control.ButtonBorderColor);
        AppendHeaderBorderWidth(button, control.ButtonBorderWidth);
        if (control.ButtonCornerRadius?.StaticValue is int radius && radius >= 0) button.Append("border-radius: ").Append(ToCss(radius)).Append("px;");
        AppendColorGradientStyle(button, CreateColorGradient(control.ButtonBackgroundColor, control.ButtonFirstGradientColor, control.ButtonFirstGradientOffset, control.ButtonMiddleGradientColor, control.ButtonSecondGradientColor, control.ButtonSecondGradientOffset, control.UseButtonFirstGradient, control.UseButtonSecondGradient, null));
        html.Append(" style=\"").Append(button).Append("\">Status/force button appearance preview</div>");
    }

    private static void AppendRecipeControl(StringBuilder html, HmiRecipeControl recipeControl, HmiHtmlConvertContext context)
    {
        var showHeader = recipeControl.ShowHeader is null || ResolveStaticValue(recipeControl.ShowHeader, context);
        var showFooter = recipeControl.ShowFooter is not null && ResolveStaticValue(recipeControl.ShowFooter, context);
        var defaultRecipeName = ResolveStaticValue(recipeControl.DefaultRecipeName, context) ?? string.Empty;
        var headerStyle = CreateRecipeHeaderStyle(recipeControl, context);
        var contentStyle = CreateRecipeContentStyle(recipeControl, context);

        var cellStyle = new StringBuilder();
        cellStyle.Append(recipeControl.ShowGridLines is not null && !ResolveStaticValue(recipeControl.ShowGridLines, context) ? "border: 0;" : "border: 1px solid currentColor;");
        AppendColorStyle(cellStyle, "border-color", recipeControl.GridLineColor);

        html.Append("<div");
        AppendCommonAttributes(
            html,
            recipeControl,
            context,
            additionalStyle: "display: flex; flex-direction: column; overflow: hidden;");
        AppendAttribute(html, "data-view-kind", recipeControl.ViewKind.ToString());
        AppendAttribute(html, "data-default-recipe", ResolvePropertyPreview(recipeControl.DefaultRecipeName, context));
        AppendAttribute(html, "data-view-only", ResolvePropertyPreview(recipeControl.ViewOnly, context));
        AppendAttribute(html, "data-wrap-around", ResolvePropertyPreview(recipeControl.WrapAround, context));
        AppendAttribute(html, "data-lines-per-item", ResolvePropertyPreview(recipeControl.LinesPerItem, context));
        AppendAttribute(html, "data-header-border-width", ResolvePropertyPreview(recipeControl.HeaderBorderWidth, context));
        AppendAttribute(html, "data-header-corner-radius", ResolvePropertyPreview(recipeControl.HeaderCornerRadius, context));
        AppendAttribute(html, "data-header-border-background-color", ResolvePropertyPreview(recipeControl.HeaderBorderBackgroundColor, context));
        AppendAttribute(html, "data-header-back-fill-style", ResolvePropertyPreview(recipeControl.HeaderBackFillStyle, context));
        AppendAttribute(html, "data-header-edge-style", ResolvePropertyPreview(recipeControl.HeaderEdgeStyle, context));
        AppendAttribute(html, "data-header-first-gradient-color", ResolvePropertyPreview(recipeControl.HeaderFirstGradientColor, context));
        AppendAttribute(html, "data-header-middle-gradient-color", ResolvePropertyPreview(recipeControl.HeaderMiddleGradientColor, context));
        AppendAttribute(html, "data-header-second-gradient-color", ResolvePropertyPreview(recipeControl.HeaderSecondGradientColor, context));
        AppendAttribute(html, "data-header-first-gradient-offset", ResolvePropertyPreview(recipeControl.HeaderFirstGradientOffset, context));
        AppendAttribute(html, "data-header-second-gradient-offset", ResolvePropertyPreview(recipeControl.HeaderSecondGradientOffset, context));
        AppendAttribute(html, "data-use-header-first-gradient", ResolvePropertyPreview(recipeControl.UseHeaderFirstGradient, context));
        AppendAttribute(html, "data-use-header-second-gradient", ResolvePropertyPreview(recipeControl.UseHeaderSecondGradient, context));
        AppendAttribute(html, "data-header-font-reference-device-size", ResolvePropertyPreview(recipeControl.HeaderFontReferenceDeviceSize, context));
        AppendAttribute(html, "data-content-font-reference-device-size", ResolvePropertyPreview(recipeControl.ContentFontReferenceDeviceSize, context));
        AppendAttribute(html, "data-status-bar-font-reference-device-size", ResolvePropertyPreview(recipeControl.StatusBarFontReferenceDeviceSize, context));
        AppendAttribute(html, "data-combo-box-font-reference-device-size", ResolvePropertyPreview(recipeControl.ComboBoxFontReferenceDeviceSize, context));
        AppendAttribute(html, "data-word-wrap", ResolvePropertyPreview(recipeControl.WordWrap, context));
        AppendAttribute(html, "data-button-background-color", ResolvePropertyPreview(recipeControl.ButtonBackgroundColor, context));
        AppendAttribute(html, "data-button-border-background-color", ResolvePropertyPreview(recipeControl.ButtonBorderBackgroundColor, context));
        AppendAttribute(html, "data-button-border-color", ResolvePropertyPreview(recipeControl.ButtonBorderColor, context));
        AppendAttribute(html, "data-button-first-gradient-color", ResolvePropertyPreview(recipeControl.ButtonFirstGradientColor, context));
        AppendAttribute(html, "data-button-middle-gradient-color", ResolvePropertyPreview(recipeControl.ButtonMiddleGradientColor, context));
        AppendAttribute(html, "data-button-second-gradient-color", ResolvePropertyPreview(recipeControl.ButtonSecondGradientColor, context));
        AppendAttribute(html, "data-button-border-width", ResolvePropertyPreview(recipeControl.ButtonBorderWidth, context));
        AppendAttribute(html, "data-button-corner-radius", ResolvePropertyPreview(recipeControl.ButtonCornerRadius, context));
        AppendAttribute(html, "data-button-edge-style", ResolvePropertyPreview(recipeControl.ButtonEdgeStyle, context));
        AppendAttribute(html, "data-button-back-fill-style", ResolvePropertyPreview(recipeControl.ButtonBackFillStyle, context));
        AppendAttribute(html, "data-button-first-gradient-offset", ResolvePropertyPreview(recipeControl.ButtonFirstGradientOffset, context));
        AppendAttribute(html, "data-button-second-gradient-offset", ResolvePropertyPreview(recipeControl.ButtonSecondGradientOffset, context));
        AppendAttribute(html, "data-use-button-first-gradient", ResolvePropertyPreview(recipeControl.UseButtonFirstGradient, context));
        AppendAttribute(html, "data-use-button-second-gradient", ResolvePropertyPreview(recipeControl.UseButtonSecondGradient, context));
        AppendAttribute(html, "data-textual-objects-border-background-color", ResolvePropertyPreview(recipeControl.TextualObjectsBorderBackgroundColor, context));
        AppendAttribute(html, "data-textual-objects-border-color", ResolvePropertyPreview(recipeControl.TextualObjectsBorderColor, context));
        AppendAttribute(html, "data-textual-objects-border-width", ResolvePropertyPreview(recipeControl.TextualObjectsBorderWidth, context));
        AppendAttribute(html, "data-textual-objects-corner-radius", ResolvePropertyPreview(recipeControl.TextualObjectsCornerRadius, context));
        AppendAttribute(html, "data-textual-objects-edge-style", ResolvePropertyPreview(recipeControl.TextualObjectsEdgeStyle, context));
        var buttonPreview = CreateRecipeButtonPreviewStyle(recipeControl);
        if (buttonPreview.Length > 0) AppendAttribute(html, "data-button-preview-style", buttonPreview);
        AppendAttribute(html, "data-enable-recipe-dialog", ResolvePropertyPreview(recipeControl.EnableRecipeDialog, context));
        AppendAttribute(html, "data-show-grid-lines", ResolvePropertyPreview(recipeControl.ShowGridLines, context));
        AppendAttribute(html, "data-grid-line-color", ResolvePropertyPreview(recipeControl.GridLineColor, context));
        AppendAttribute(html, "data-show-status-bar", ResolvePropertyPreview(recipeControl.ShowStatusBar, context));
        AppendAttribute(html, "data-show-numbers", ResolvePropertyPreview(recipeControl.ShowNumbers, context));
        AppendAttribute(html, "data-selection-background-color", ResolvePropertyPreview(recipeControl.SelectionBackgroundColor, context));
        AppendAttribute(html, "data-selection-foreground-color", ResolvePropertyPreview(recipeControl.SelectionForegroundColor, context));
        AppendAttribute(html, "data-alternating-row-background-color", ResolvePropertyPreview(recipeControl.AlternatingRowBackgroundColor, context));
        html.Append('>');
        if (recipeControl.RuntimeData is { } data)
        {
            html.Append("<hmi-recipe-editor");
            AppendAttribute(html, "runtime-data", System.Text.Json.JsonSerializer.Serialize(new
            {
                recipes = data.Recipes, records = data.Records, recipe = data.Recipe, record = data.Record,
                recipeLabels = data.RecipeLabels, recordLabels = data.RecordLabels, parameterLabels = data.ParameterLabels,
                showSaveButton = recipeControl.ShowSaveButton is null || ResolveStaticValue(recipeControl.ShowSaveButton, context) != false,
                values = data.Values, locale = data.Locale, dirty = data.Dirty, readOnly = data.ReadOnly
            }));
            html.Append("></hmi-recipe-editor></div>");
            return;
        }
        AppendRecipeColumnMetadata(html, recipeControl, context);

        if (recipeControl.ViewKind == HmiRecipeViewKind.Selector)
        {
            if (showHeader)
                html.Append("<div style=\"flex: 0 0 auto; border-bottom: 1px solid currentColor; padding: 2px 4px;")
                    .Append(headerStyle).Append("\">Recipe selector</div>");
            html.Append("<div style=\"flex: 1 1 auto; display: grid; place-items: center; overflow: hidden;")
                .Append(contentStyle).Append("\">")
                .Append(CreateRecipeSelectorTextPreview(recipeControl, defaultRecipeName))
                .Append("</div>");
        }
        else
        {
            var visibleColumns = recipeControl.ColumnDefinitions
                .Where(column => column.Visible is null || ResolveStaticValue(column.Visible, context))
                .ToArray();
            html.Append(recipeControl.AlternatingRowBackgroundColor is null ? "<table" : "<table class=\"hmi-recipe-table\"");
            html.Append(" style=\"width: 100%; border-collapse: collapse; table-layout: fixed;")
                .Append(contentStyle).Append("\"><colgroup>");
            foreach (var column in visibleColumns)
            {
                html.Append("<col");
                if (TryGetStaticValue(column.Width, out var width) && width >= 0 &&
                    !double.IsNaN(width) && !double.IsInfinity(width))
                    AppendAttribute(html, "style", "width: " + ToCss(width) + "px;");
                html.Append('>');
            }
            html.Append("</colgroup>");
            if (showHeader)
            {
                html.Append("<thead><tr>");
                foreach (var column in visibleColumns)
                {
                    html.Append("<th style=\"").Append(cellStyle).Append("overflow: hidden; text-overflow: ellipsis;")
                        .Append(headerStyle).Append('"');
                    AppendAttribute(html, "data-column-type", column.Type.ToString());
                    html.Append('>')
                        .Append(WebUtility.HtmlEncode(column.HeaderText?.GetText(context.CultureInfo) ?? column.Type.ToString()))
                        .Append("</th>");
                }
                html.Append("</tr></thead>");
            }
            html.Append("<tbody><tr><td");
            AppendAttribute(html, "colspan", Math.Max(visibleColumns.Length, 1).ToString(CultureInfo.InvariantCulture));
            html.Append(" style=\"").Append(recipeControl.ShowGridLines is not null || recipeControl.GridLineColor is not null ? cellStyle.ToString() : string.Empty).Append("text-align: center;\">Recipe data not loaded</td></tr></tbody></table>");
        }

        AppendRecipeSelectionPreview(html, recipeControl, context);

        if (recipeControl.ShowStatusBar is not null && ResolveStaticValue(recipeControl.ShowStatusBar, context))
        {
            var statusStyle = new StringBuilder("flex: 0 0 auto; padding: 2px 4px;");
            AppendFontStyle(statusStyle, recipeControl.StatusBarFont?.GetForCulture(context.CultureInfo?.LCID));
            html.Append("<div class=\"hmi-recipe-status-bar\" style=\"").Append(statusStyle).Append("\">Recipe status not loaded</div>");
        }

        if (showFooter)
            html.Append("<div style=\"flex: 0 0 auto; border-top: 1px solid currentColor; padding: 2px 4px;\">Recipe control</div>");
        html.Append("</div>");
    }

    private static void AppendRecipeColumnMetadata(StringBuilder html, HmiRecipeControl control, HmiHtmlConvertContext context)
    {
        for (var index = 0; index < control.ColumnDefinitions.Count; index++)
        {
            var column = control.ColumnDefinitions[index];
            html.Append("<div hidden data-recipe-column-definition");
            AppendAttribute(html, "data-column-index", index.ToString(CultureInfo.InvariantCulture));
            AppendAttribute(html, "data-column-type", column.Type.ToString());
            AppendAttribute(html, "data-source-type", column.SourceType, preserveEmpty: true);
            AppendAttribute(html, "data-column-visible", ResolvePropertyPreview(column.Visible, context));
            var widthPreview = ResolvePropertyPreview(column.Width, context);
            if ((column.Width is not HmiExpressionProperty<double> expression || string.IsNullOrWhiteSpace(expression.Expression)) &&
                TryGetStaticValue(column.Width, out var width) && !IsFinite(width))
                widthPreview = width.ToString(CultureInfo.InvariantCulture);
            AppendAttribute(html, "data-column-width", widthPreview);
            AppendAttribute(html, "data-header-text", column.HeaderText?.GetText(context.CultureInfo), preserveEmpty: true);
            html.Append("></div>");
        }
    }

    private static void AppendRecipeSelectionPreview(StringBuilder html, HmiRecipeControl control, HmiHtmlConvertContext context)
    {
        if (control.SelectionBackgroundColor is null && control.SelectionForegroundColor is null) return;
        var style = new StringBuilder("flex: 0 0 auto; padding: 2px 4px;");
        AppendColorStyle(style, "background-color", control.SelectionBackgroundColor);
        AppendColorStyle(style, "color", control.SelectionForegroundColor);
        AppendFontStyle(style, control.ContentFont?.GetForCulture(context.CultureInfo?.LCID));
        html.Append("<div class=\"hmi-recipe-selection-preview\" data-preview=\"appearance\" style=\"").Append(style).Append("\">Selection appearance preview</div>");
    }

    private static string CreateRecipeButtonPreviewStyle(HmiRecipeControl control)
    {
        var style = new StringBuilder();
        AppendColorStyle(style, "background-color", control.ButtonBackgroundColor);
        AppendColorStyle(style, "border-color", control.ButtonBorderColor);
        AppendHeaderBorderWidth(style, control.ButtonBorderWidth);
        if (control.ButtonCornerRadius?.StaticValue is int radius && radius >= 0)
            style.Append("border-radius: ").Append(ToCss(radius)).Append("px;");
        AppendColorGradientStyle(style, CreateColorGradient(
            control.ButtonBackgroundColor, control.ButtonFirstGradientColor, control.ButtonFirstGradientOffset,
            control.ButtonMiddleGradientColor, control.ButtonSecondGradientColor, control.ButtonSecondGradientOffset,
            control.UseButtonFirstGradient, control.UseButtonSecondGradient, null));
        return style.ToString();
    }

    private static string CreateRecipeSelectorTextPreview(HmiRecipeControl control, string text)
    {
        var style = new StringBuilder();
        AppendColorStyle(style, "border-color", control.TextualObjectsBorderColor);
        AppendHeaderBorderWidth(style, control.TextualObjectsBorderWidth);
        if (control.TextualObjectsCornerRadius?.StaticValue is int radius && radius >= 0)
            style.Append("border-radius: ").Append(ToCss(radius)).Append("px;");
        if (style.Length == 0) return WebUtility.HtmlEncode(text);
        return "<span data-recipe-selector-text=\"true\" style=\"" + style + "\">" + WebUtility.HtmlEncode(text) + "</span>";
    }

    private static string CreateRecipeHeaderStyle(HmiRecipeControl recipeControl, HmiHtmlConvertContext context)
    {
        var style = new StringBuilder();
        AppendColorStyle(style, "background-color", recipeControl.HeaderBackgroundColor);
        AppendColorGradientStyle(style, CreateColorGradient(
            recipeControl.HeaderBackgroundColor, recipeControl.HeaderFirstGradientColor, recipeControl.HeaderFirstGradientOffset,
            recipeControl.HeaderMiddleGradientColor, recipeControl.HeaderSecondGradientColor, recipeControl.HeaderSecondGradientOffset,
            recipeControl.UseHeaderFirstGradient, recipeControl.UseHeaderSecondGradient, null));
        AppendColorStyle(style, "color", recipeControl.HeaderForegroundColor);
        AppendColorStyle(style, "border-color", recipeControl.HeaderBorderColor);
        AppendHeaderBorderWidth(style, recipeControl.HeaderBorderWidth);
        if (TryGetStaticValue(recipeControl.HeaderCornerRadius, out var radius) && radius >= 0 && !double.IsNaN(radius) && !double.IsInfinity(radius))
            style.Append("border-radius: ").Append(ToCss(radius)).Append("px;");
        AppendFontStyle(style, recipeControl.HeaderFont?.GetForCulture(context.CultureInfo?.LCID));
        return style.ToString();
    }

    private static string CreateRecipeContentStyle(HmiRecipeControl recipeControl, HmiHtmlConvertContext context)
    {
        var style = new StringBuilder();
        AppendColorStyle(style, "--hmi-recipe-even-row-background", recipeControl.AlternatingRowBackgroundColor);
        AppendColorStyle(style, "background-color", recipeControl.ContentBackgroundColor);
        AppendColorStyle(style, "color", recipeControl.ContentForegroundColor);
        var contentFont = recipeControl.ViewKind == HmiRecipeViewKind.Selector
            ? recipeControl.ComboBoxFont ?? recipeControl.ContentFont : recipeControl.ContentFont;
        AppendFontStyle(style, contentFont?.GetForCulture(context.CultureInfo?.LCID));
        if (TryGetStaticValue(recipeControl.WordWrap, out var wordWrap))
            style.Append(wordWrap ? "white-space: normal;overflow-wrap: anywhere;" : "white-space: nowrap;");
        return style.ToString();
    }

    private static void AppendAuditTrailControl(StringBuilder html, HmiAuditTrailControl auditTrailControl, HmiHtmlConvertContext context)
    {
        var showHeader = auditTrailControl.ShowHeader is null || ResolveStaticValue(auditTrailControl.ShowHeader, context);
        var visibleFields = auditTrailControl.Fields
            .Where(field => field.Visible is null || ResolveStaticValue(field.Visible, context))
            .ToArray();

        html.Append("<div");
        AppendCommonAttributes(
            html,
            auditTrailControl,
            context,
            additionalStyle: "display: flex; flex-direction: column; overflow: hidden;");
        AppendAttribute(html, "data-view-kind", auditTrailControl.ViewKind.ToString());
        AppendAttribute(html, "data-lines-per-entry", ResolvePropertyPreview(auditTrailControl.LinesPerEntry, context));
        AppendAttribute(html, "data-word-wrap", ResolvePropertyPreview(auditTrailControl.WordWrap, context));
        AppendAttribute(html, "data-wrap-around", ResolvePropertyPreview(auditTrailControl.WrapAround, context));
        AppendAttribute(html, "data-receive-selection-from", auditTrailControl.ReceiveSelectionFrom);
        html.Append('>');

        if (auditTrailControl.ViewKind == HmiAuditTrailViewKind.Detail)
        {
            if (showHeader)
                html.Append("<div style=\"flex: 0 0 auto; border-bottom: 1px solid currentColor; padding: 2px 4px;\">Audit trail detail</div>");
            html.Append("<dl style=\"margin: 0; padding: 2px 4px; overflow: hidden;\">");
            foreach (var field in visibleFields)
            {
                html.Append("<dt");
                AppendAttribute(html, "data-field", field.Field.ToString());
                html.Append('>')
                    .Append(WebUtility.HtmlEncode(field.HeaderText?.GetDisplayText(context.CultureInfo) ?? field.Field.ToString()))
                    .Append("</dt><dd>—</dd>");
            }
            html.Append("</dl>");
        }
        else
        {
            html.Append("<table style=\"width: 100%; border-collapse: collapse; table-layout: fixed;\">");
            if (showHeader)
            {
                html.Append("<thead><tr>");
                foreach (var field in visibleFields)
                {
                    html.Append("<th style=\"border: 1px solid currentColor; overflow: hidden; text-overflow: ellipsis;\"");
                    AppendAttribute(html, "data-field", field.Field.ToString());
                    AppendAttribute(html, "data-time-format", field.TimeAndDateFormat);
                    html.Append('>')
                        .Append(WebUtility.HtmlEncode(field.HeaderText?.GetDisplayText(context.CultureInfo) ?? field.Field.ToString()))
                        .Append("</th>");
                }
                html.Append("</tr></thead>");
            }
            html.Append("<tbody><tr><td");
            AppendAttribute(html, "colspan", Math.Max(visibleFields.Length, 1).ToString(CultureInfo.InvariantCulture));
            html.Append(" style=\"text-align: center;\">Audit data not loaded</td></tr></tbody></table>");
        }

        html.Append("</div>");
    }

    private static void AppendAlarmControl(StringBuilder html, HmiAlarmControl alarmControl, HmiHtmlConvertContext context)
    {
        var showHeader = alarmControl.ShowHeader is null || ResolveStaticValue(alarmControl.ShowHeader, context);
        var showTitle = alarmControl.ShowTitle is not null && ResolveStaticValue(alarmControl.ShowTitle, context);
        var listMode = ResolveStaticValue(alarmControl.ListMode, context);
        var alarmSource = alarmControl.AlarmSourceType is null ? (HmiAlarmSourceType?)null : ResolveStaticValue(alarmControl.AlarmSourceType, context);
        var sourceSet = alarmSource == HmiAlarmSourceType.AlarmStatistics && alarmControl.ColumnSets.Any(set => set.Name == "AlarmStatisticsView") ? "AlarmStatisticsView" : null;
        var setName = alarmControl.ActiveColumnSet ?? sourceSet ?? alarmControl.DefaultColumnSet;
        var selectedSet = setName is null ? null : alarmControl.ColumnSets.FirstOrDefault(set => set.Name == setName);
        var columns = selectedSet?.Columns
            ?? alarmControl.ColumnDefinitions;
        var visibleColumns = columns
            .Where(column => column.Visible is null || ResolveStaticValue(column.Visible, context))
            .OrderBy(column => column.Order is null ? int.MaxValue : ResolveStaticValue(column.Order, context))
            .ToArray();
        var allowColumnResize = ResolveStaticValue(selectedSet?.AllowColumnResize ?? alarmControl.AllowColumnResize, context) &&
            ResolveStaticValue(alarmControl.Enabled, context);
        var showSortIcon = ResolveStaticValue(alarmControl.ShowSortIcon, context);
        var autoScroll = ResolveStaticValue(alarmControl.AutoScroll, context);
        var canToggleAutoScroll = ResolveStaticValue(alarmControl.ShowToolbar, context) &&
            ResolveStaticValue(alarmControl.Enabled, context) &&
            alarmControl.ToolbarButtons.Any(button => button.Type == HmiAlarmToolbarButtonType.ToggleAutoScroll &&
                (button.Visible is null || ResolveStaticValue(button.Visible, context)) && IsAlarmToolbarButtonAvailable(button, context));
        var showSortIndex = ResolveStaticValue(alarmControl.ShowSortIndex, context) && (!autoScroll || canToggleAutoScroll);
        var showRowLabels = ResolveStaticValue(alarmControl.ShowRowLabels, context) && (visibleColumns.Length > 0 || columns.Count == 0);

        html.Append("<hmi-alarm-control");
        if (context.Options.AlarmSnapshot?.Invoke(alarmControl) is { } snapshot)
            AppendAttribute(html, "data-hmi-alarms", RuntimeJson(snapshot));
        AppendCommonAttributes(
            html,
            alarmControl,
            context,
            additionalStyle: CreateAlarmControlStyle(alarmControl, context, selectedSet));
        AppendAttribute(html, "data-window-resizable", ResolvePropertyPreview(alarmControl.Resizable, context));
        AppendAttribute(html, "data-window-movable", ResolvePropertyPreview(alarmControl.Movable, context));
        AppendAttribute(html, "data-window-closeable", ResolvePropertyPreview(alarmControl.Closeable, context));
        AppendAttribute(html, "data-header-background-color", ResolvePropertyPreview(alarmControl.HeaderBackgroundColor, context));
        AppendAttribute(html, "data-header-foreground-color", ResolvePropertyPreview(alarmControl.HeaderForegroundColor, context));
        AppendAttribute(html, "data-header-border-color", ResolvePropertyPreview(alarmControl.HeaderBorderColor, context));
        AppendAttribute(html, "data-show-toolbar", ResolvePropertyPreview(alarmControl.ShowToolbar, context));
        AppendAttribute(html, "data-show-toolbar-tooltips", ResolvePropertyPreview(alarmControl.ShowToolbarTooltips, context));
        var position = alarmControl.ToolbarPosition is not null ? ResolveStaticValue(alarmControl.ToolbarPosition, context)
            : alarmControl.ToolbarAlignment is not null && ResolveStaticValue(alarmControl.ToolbarAlignment, context) == HmiVerticalAlignment.Top
                ? HmiToolbarPosition.Top : HmiToolbarPosition.Bottom;
        AppendAttribute(html, "data-toolbar-alignment", alarmControl.ToolbarPosition is not null
            ? ResolvePropertyPreview(alarmControl.ToolbarPosition, context)
            : ResolvePropertyPreview(alarmControl.ToolbarAlignment, context));
        AppendAttribute(html, "data-toolbar-background-color", ResolvePropertyPreview(alarmControl.ToolbarBackgroundColor, context));
        AppendAttribute(html, "data-use-toolbar-background-color", ResolvePropertyPreview(alarmControl.UseToolbarBackgroundColor, context));
        AppendAttribute(html, "data-toolbar-foreground-color", ResolvePropertyPreview(alarmControl.ToolbarForegroundColor, context));
        AppendAttribute(html, "data-view-kind", alarmControl.ViewKind.ToString());
        AppendAttribute(html, "data-active-column-set", alarmControl.ActiveColumnSet);
        AppendAttribute(html, "data-default-column-set", alarmControl.DefaultColumnSet);
        AppendAttribute(html, "data-alarm-source-type", alarmSource?.ToString());
        AppendAttribute(html, "data-list-mode", listMode.ToString());
        AppendAttribute(html, "data-show-sort-icon", ResolvePropertyPreview(alarmControl.ShowSortIcon, context));
        AppendAttribute(html, "data-show-sort-index", ResolvePropertyPreview(alarmControl.ShowSortIndex, context));
        if (alarmControl.AutoScroll is not null)
            AppendAttribute(html, "data-auto-scroll", autoScroll ? "true" : "false");
        AppendAttribute(html, "data-auto-complete-rows", ResolvePropertyPreview(alarmControl.AutoCompleteRows, context));
        AppendAttribute(html, "data-auto-complete-columns", ResolvePropertyPreview(alarmControl.AutoCompleteColumns, context));
        AppendAttribute(html, "data-show-row-labels", ResolvePropertyPreview(alarmControl.ShowRowLabels, context));
        AppendAttribute(html, "data-row-label-alignment", ResolvePropertyPreview(alarmControl.RowLabelAlignment, context));
        AppendAttribute(html, "data-time-base", ResolvePropertyPreview(alarmControl.TimeBase, context));
        AppendAttribute(html, "data-shorten-cell-contents", ResolvePropertyPreview(alarmControl.ShortenCellContents, context));
        AppendAttribute(html, "data-shorten-column-titles", ResolvePropertyPreview(alarmControl.ShortenColumnTitles, context));
        AppendAttribute(html, "data-cell-padding-top", ResolvePropertyPreview(alarmControl.CellPaddingTop, context));
        AppendAttribute(html, "data-cell-padding-right", ResolvePropertyPreview(alarmControl.CellPaddingRight, context));
        AppendAttribute(html, "data-cell-padding-bottom", ResolvePropertyPreview(alarmControl.CellPaddingBottom, context));
        AppendAttribute(html, "data-cell-padding-left", ResolvePropertyPreview(alarmControl.CellPaddingLeft, context));
        AppendAttribute(html, "data-number-of-rows", ResolvePropertyPreview(alarmControl.NumberOfRows, context));
        AppendAttribute(html, "data-lines-per-alarm", ResolvePropertyPreview(alarmControl.LinesPerAlarm, context));
        AppendAttribute(html, "data-use-project-settings", ResolvePropertyPreview(alarmControl.UseProjectSettings, context));
        AppendAttribute(html, "data-word-wrap", ResolvePropertyPreview(alarmControl.WordWrap, context));
        AppendAttribute(html, "data-wrap-around", ResolvePropertyPreview(alarmControl.WrapAround, context));
        AppendAttribute(html, "data-show-waiting-message", ResolvePropertyPreview(alarmControl.ShowWaitingMessage, context));
        AppendAttribute(html, "data-show-out-of-scope-alarms", ResolvePropertyPreview(alarmControl.ShowOutOfScopeAlarms, context));
        AppendAttribute(html, "data-filtered-triggers", alarmControl.FilteredTriggers.Count == 0 ? null : string.Join(",", alarmControl.FilteredTriggers));
        AppendAttribute(html, "data-alarm-identifier", ResolvePropertyPreview(alarmControl.AlarmIdentifier, context));
        AppendAttribute(html, "data-grid-line-color", ResolvePropertyPreview(alarmControl.GridLineColor, context));
        AppendAttribute(html, "data-grid-line-width", ResolvePropertyPreview(alarmControl.GridLineWidth, context));
        AppendAttribute(html, "data-show-horizontal-grid-lines", ResolvePropertyPreview(alarmControl.ShowHorizontalGridLines, context));
        AppendAttribute(html, "data-show-vertical-grid-lines", ResolvePropertyPreview(alarmControl.ShowVerticalGridLines, context));
        AppendAttribute(html, "data-show-horizontal-scrollbar", ResolvePropertyPreview(alarmControl.ShowHorizontalScrollbar, context));
        AppendAttribute(html, "data-show-vertical-scrollbar", ResolvePropertyPreview(alarmControl.ShowVerticalScrollbar, context));
        AppendAttribute(html, "data-horizontal-scrollbar-visibility", ResolvePropertyPreview(alarmControl.HorizontalScrollBarVisibility, context));
        AppendAttribute(html, "data-vertical-scrollbar-visibility", ResolvePropertyPreview(alarmControl.VerticalScrollBarVisibility, context));
        AppendAttribute(html, "data-table-background-color", ResolvePropertyPreview(alarmControl.TableBackgroundColor, context));
        AppendAttribute(html, "data-table-foreground-color", ResolvePropertyPreview(alarmControl.TableForegroundColor, context));
        AppendAttribute(html, "data-use-alternating-row-colors", ResolvePropertyPreview(alarmControl.UseAlternatingRowColors, context));
        AppendAttribute(html, "data-alternating-row-background-color", ResolvePropertyPreview(alarmControl.AlternatingRowBackgroundColor, context));
        AppendAttribute(html, "data-alternating-row-foreground-color", ResolvePropertyPreview(alarmControl.AlternatingRowForegroundColor, context));
        AppendAttribute(html, "data-table-header-background-color", ResolvePropertyPreview(alarmControl.TableHeaderBackgroundColor, context));
        AppendAttribute(html, "data-table-header-foreground-color", ResolvePropertyPreview(alarmControl.TableHeaderForegroundColor, context));
        AppendAttribute(html, "data-table-header-horizontal-alignment", ResolvePropertyPreview(alarmControl.TableHeaderHorizontalAlignment, context));
        AppendAttribute(html, "data-table-header-border-color", ResolvePropertyPreview(alarmControl.TableHeaderBorderColor, context));
        AppendAttribute(html, "data-selection-background-color", ResolvePropertyPreview(alarmControl.SelectionBackgroundColor, context));
        AppendAttribute(html, "data-selection-foreground-color", ResolvePropertyPreview(alarmControl.SelectionForegroundColor, context));
        AppendAttribute(html, "data-selection-rectangle-mode", ResolvePropertyPreview(alarmControl.SelectionRectangleMode, context));
        AppendAttribute(html, "data-use-automatic-selection-rectangle-color", ResolvePropertyPreview(alarmControl.UseAutomaticSelectionRectangleColor, context));
        AppendAttribute(html, "data-selection-rectangle-color", ResolvePropertyPreview(alarmControl.SelectionRectangleColor, context));
        AppendAttribute(html, "data-selection-rectangle-width", ResolvePropertyPreview(alarmControl.SelectionRectangleWidth, context));
        AppendAttribute(html, "data-show-status-bar", ResolvePropertyPreview(alarmControl.ShowStatusBar, context));
        AppendAttribute(html, "data-status-bar-background-color", ResolvePropertyPreview(alarmControl.StatusBarBackgroundColor, context));
        AppendAttribute(html, "data-use-status-bar-background-color", ResolvePropertyPreview(alarmControl.UseStatusBarBackgroundColor, context));
        AppendAttribute(html, "data-status-bar-text", alarmControl.StatusBarText?.GetText(context.CultureInfo), preserveEmpty: true);
        AppendAttribute(html, "data-show-status-bar-tooltips", ResolvePropertyPreview(alarmControl.ShowStatusBarTooltips, context));
        AppendAttribute(html, "data-status-bar-foreground-color", ResolvePropertyPreview(alarmControl.StatusBarForegroundColor, context));
        if (alarmControl.MessageBlocks.Count > 0) AppendAttribute(html, "data-message-block-count", alarmControl.MessageBlocks.Count.ToString(CultureInfo.InvariantCulture));
        html.Append('>');
        if (alarmControl.MessageBlocks.Count > 0)
        {
            html.Append("<template data-hmi-alarm-message-blocks>");
            AppendAlarmMessageBlocks(html, alarmControl, context);
            html.Append("</template>");
        }
        if (alarmControl.ColumnSets.Count > 0)
            foreach (var set in alarmControl.ColumnSets)
                AppendGridColumnTextTrimmingMetadata(html, set.Columns.Select(column => (column.SourceType, column.HeaderTextTrimming, column.ContentTextTrimming)), context, set.Name);
        else AppendGridColumnTextTrimmingMetadata(html, alarmControl.ColumnDefinitions.Select(column => (column.SourceType, column.HeaderTextTrimming, column.ContentTextTrimming)), context);
        var configuredViews = alarmControl.ColumnSets.Where(set => set.AllowSort is not null || set.AllowFilter is not null || set.AllowColumnReorder is not null || set.AllowColumnResize is not null ||
            set.BackgroundColor is not null || set.ForegroundColor is not null || set.HeaderBackgroundColor is not null ||
            set.HeaderForegroundColor is not null || set.HeaderBorderColor is not null || set.ContentFont is not null || set.HeaderFont is not null ||
            set.GridLineColor is not null || set.GridLineWidth is not null || set.GridLineVisibility is not null || set.RowHeight is not null ||
            set.CellPaddingLeft is not null || set.CellPaddingTop is not null || set.CellPaddingRight is not null || set.CellPaddingBottom is not null ||
            set.HorizontalScrollBarVisibility is not null || set.VerticalScrollBarVisibility is not null || set.GridSelectionMode is not null || set.SelectFullRow is not null ||
            set.AlternateBackgroundColor is not null || set.AlternateForegroundColor is not null || set.SelectionBackgroundColor is not null || set.SelectionForegroundColor is not null || set.SelectionBorderColor is not null || set.HeaderSelectionBackgroundColor is not null || set.HeaderSelectionForegroundColor is not null || set.SelectionBorderWidth is not null || set.ColoringMode is not null || set.ColumnHeaderType is not null || set.RowHeaderType is not null).ToArray();
        if (configuredViews.Length > 0)
        {
            html.Append("<template class=\"hmi-alarm-view-settings\">");
            foreach (var set in configuredViews)
            {
                html.Append("<div");
                AppendAlarmViewSettings(html, set, context);
                html.Append("></div>");
            }
            html.Append("</template>");
        }

        if (showTitle)
        {
            var title = ResolveAlarmTitle(alarmControl, listMode, context);
            html.Append("<div style=\"").Append(CreateAlarmHeaderStyle(alarmControl, context));
            if (alarmControl.Movable is not null && ResolveStaticValue(alarmControl.Movable, context))
                html.Append("cursor: move;");
            html.Append("\"><span style=\"flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;\">")
                .Append(WebUtility.HtmlEncode(title))
                .Append("</span>");
            if (alarmControl.Closeable is not null && ResolveStaticValue(alarmControl.Closeable, context))
                html.Append("<button type=\"button\" aria-label=\"Close\" disabled style=\"flex: 0 0 auto;\">×</button>");
            html.Append("</div>");
        }

        var side = position is HmiToolbarPosition.Left or HmiToolbarPosition.Right;
        var before = position is HmiToolbarPosition.Top or HmiToolbarPosition.Left;
        if (side) html.Append("<div class=\"hmi-alarm-body\" style=\"display:flex;flex:1 0 auto;min-width:0;\">");
        if (before) AppendAlarmToolbar(html, alarmControl, context, position, canToggleAutoScroll, autoScroll);
        if (side) html.Append("<div class=\"hmi-alarm-content\" style=\"flex:1 1 0;min-width:0;\">");

        html.Append("<table class=\"hmi-alarm-table");
        var coloringMode = TryGetStaticValue(selectedSet?.ColoringMode, out var configuredColoringMode) ? configuredColoringMode : (int?)null;
        if (coloringMode == 2 || ((coloringMode is null || coloringMode < 0 || coloringMode > 2) &&
            alarmControl.UseAlternatingRowColors is not null && ResolveStaticValue(alarmControl.UseAlternatingRowColors, context)))
            html.Append(" hmi-alarm-table--alternating");
        else if (coloringMode == 1)
            html.Append(" hmi-alarm-table--alternating-columns");
        html.Append('"');
        AppendAlarmViewSettings(html, selectedSet, context);
        html.Append(" style=\"").Append(CreateAlarmTableStyle(alarmControl, context, selectedSet)).Append("\">");
        if (visibleColumns.Length > 0 || showRowLabels)
        {
            html.Append("<colgroup>");
            if (showRowLabels)
            {
                html.Append("<col data-alarm-row-label=\"\" style=\"width: 3em;\">");
                if (visibleColumns.Length == 0) html.Append("<col>");
            }
            foreach (var column in visibleColumns)
            {
                html.Append("<col");
                AppendAttribute(html, "data-column-type", column.Type.ToString());
                AppendAttribute(html, "data-column-source-type", column.SourceType);
                AppendAttribute(html, "data-allow-sort", ResolvePropertyPreview(column.AllowSort, context));
                AppendAttribute(html, "data-sort-order", ResolvePropertyPreview(column.SortOrder, context));
                AppendAttribute(html, "data-sort-direction", ResolvePropertyPreview(column.SortDirection, context));
                AppendAttribute(html, "data-minimum-width", ResolvePropertyPreview(column.MinimumWidth, context));
                AppendAttribute(html, "data-maximum-width", ResolvePropertyPreview(column.MaximumWidth, context));
                AppendAttribute(html, "data-output-format", ResolvePropertyPreview(column.OutputFormat, context), preserveEmpty: true);
                AppendAttribute(html, "data-header-horizontal-alignment", ResolvePropertyPreview(column.HeaderHorizontalAlignment, context));
                AppendAttribute(html, "data-header-vertical-alignment", ResolvePropertyPreview(column.HeaderVerticalAlignment, context));

                AppendAttribute(html, "data-header-text-trimming", ResolvePropertyPreview(column.HeaderTextTrimming, context));
                AppendAttribute(html, "data-content-text-trimming", ResolvePropertyPreview(column.ContentTextTrimming, context));
                AppendAttribute(html, "data-content-horizontal-alignment", ResolvePropertyPreview(column.ContentHorizontalAlignment, context));
                AppendAttribute(html, "data-content-vertical-alignment", ResolvePropertyPreview(column.ContentVerticalAlignment, context));
                AppendAttribute(html, "data-width", ResolvePropertyPreview(column.Width, context));
                AppendAttribute(html, "data-auto-size", ResolvePropertyPreview(column.AutoSize, context));
                if ((column.AutoSize is null || !ResolveStaticValue(column.AutoSize, context)) &&
                    TryGetStaticValue(column.Width, out var columnWidth) && IsFinite(columnWidth) && columnWidth >= 0)
                    AppendAttribute(html, "style", "width: " + ToCss(columnWidth) + "px;");
                html.Append('>');
            }
            html.Append("</colgroup>");
        }
        var gridCellStyle = CreateAlarmGridCellStyle(alarmControl, context, selectedSet);
        var headerShadingStyle = CreateAlarmHeaderShadingStyle(alarmControl, context);
        var columnHeaderType = TryGetStaticValue(selectedSet?.ColumnHeaderType, out var configuredHeaderType) ? configuredHeaderType : (int?)null;
        if (showHeader && columnHeaderType != 0 && (visibleColumns.Length > 0 || columns.Count == 0))
        {
            var headerCellStyle = CreateAlarmTableHeaderCellStyle(alarmControl, context, gridCellStyle, selectedSet) + headerShadingStyle;
            html.Append("<thead><tr>");
            if (showRowLabels) html.Append("<th aria-hidden=\"true\" style=\"").Append(headerCellStyle).Append("\"></th>");
            if (visibleColumns.Length == 0)
                html.Append("<th style=\"").Append(headerCellStyle).Append("\">")
                    .Append(WebUtility.HtmlEncode(ResolveAlarmViewLabel(alarmControl.ViewKind)))
                    .Append("</th>");
            var headingIndex = 0;
            foreach (var column in visibleColumns)
            {
                headingIndex++;
                html.Append("<th style=\"").Append(headerCellStyle).Append(alarmControl.ShortenColumnTitles is null
                    ? "overflow: hidden; text-overflow: ellipsis;" : string.Empty);
                if (allowColumnResize)
                    html.Append("position: relative;");
                if (column.AutoSize is null || !ResolveStaticValue(column.AutoSize, context))
                    if (column.Width is not null && IsFinite(ResolveStaticValue(column.Width, context)) && ResolveStaticValue(column.Width, context) >= 0)
                        html.Append("width: ").Append(ToCss(ResolveStaticValue(column.Width, context))).Append("px;");
                var headingAlignment = column.HeaderHorizontalAlignment ?? column.Alignment;
                if (headingAlignment is not null) html.Append("text-align: ").Append(ToCss(ResolveStaticValue(headingAlignment, context))).Append(';');
                if (column.HeaderVerticalAlignment is not null)
                {
                    var alignment = ResolveStaticValue(column.HeaderVerticalAlignment, context);
                    if (alignment != HmiVerticalAlignment.Stretch)
                        html.Append("vertical-align: ").Append(alignment == HmiVerticalAlignment.Top ? "top" : alignment == HmiVerticalAlignment.Bottom ? "bottom" : "middle").Append(';');
                }
                html.Append(CreateGridHeaderTextTrimmingStyle(column.HeaderTextTrimming)).Append('"');
                AppendAttribute(html, "data-column-type", column.Type.ToString());
                AppendAttribute(html, "data-column-source-type", column.SourceType);
                AppendAttribute(html, "data-allow-sort", ResolvePropertyPreview(column.AllowSort, context));
                AppendAttribute(html, "data-sort-order", ResolvePropertyPreview(column.SortOrder, context));
                AppendAttribute(html, "data-sort-direction", ResolvePropertyPreview(column.SortDirection, context));
                AppendAttribute(html, "data-minimum-width", ResolvePropertyPreview(column.MinimumWidth, context));
                AppendAttribute(html, "data-maximum-width", ResolvePropertyPreview(column.MaximumWidth, context));
                AppendAttribute(html, "data-output-format", ResolvePropertyPreview(column.OutputFormat, context), preserveEmpty: true);
                AppendAttribute(html, "data-header-horizontal-alignment", ResolvePropertyPreview(column.HeaderHorizontalAlignment, context));
                AppendAttribute(html, "data-header-vertical-alignment", ResolvePropertyPreview(column.HeaderVerticalAlignment, context));

                AppendAttribute(html, "data-header-text-trimming", ResolvePropertyPreview(column.HeaderTextTrimming, context));
                AppendAttribute(html, "data-content-text-trimming", ResolvePropertyPreview(column.ContentTextTrimming, context));
                AppendAttribute(html, "data-content-horizontal-alignment", ResolvePropertyPreview(column.ContentHorizontalAlignment, context));
                AppendAttribute(html, "data-content-vertical-alignment", ResolvePropertyPreview(column.ContentVerticalAlignment, context));
                AppendAttribute(html, "data-sort-mode", ResolvePropertyPreview(column.SortMode, context));
                AppendAttribute(html, "data-sort-index", ResolvePropertyPreview(column.SortIndex, context));
                AppendAttribute(html, "data-decimal-places", ResolvePropertyPreview(column.DecimalPlaces, context));
                AppendAttribute(html, "data-leading-zeros", ResolvePropertyPreview(column.LeadingZeros, context));
                AppendAttribute(html, "data-automatic-decimal-places", ResolvePropertyPreview(column.AutomaticDecimalPlaces, context));
                AppendAttribute(html, "data-exponential-format", ResolvePropertyPreview(column.ExponentialFormat, context));
                AppendAttribute(html, "data-time-format", column.TimeAndDateFormat);
                AppendAttribute(html, "data-date-format", column.DateFormat, preserveEmpty: true);
                AppendAttribute(html, "data-time-format-pattern", column.TimeFormat, preserveEmpty: true);
                AppendAttribute(html, "data-show-date", ResolvePropertyPreview(column.ShowDate, context));
                AppendAttribute(html, "data-symbol", column.Symbol);
                html.Append('>');
                var heading = columnHeaderType == 1 ? headingIndex.ToString(CultureInfo.InvariantCulture)
                    : column.HeaderText?.GetDisplayText(context.CultureInfo) ?? column.SourceType ?? column.Type.ToString();
                if (showSortIcon || showSortIndex)
                    AppendAlarmSortingHeading(html, column, context, heading, showSortIcon, showSortIndex, allowColumnResize, canToggleAutoScroll, autoScroll);
                else
                    AppendGridHeaderText(html, heading, column.HeaderTextTrimming);
                if (allowColumnResize)
                {
                    html.Append("<span data-alarm-column-resize=\"\" role=\"separator\" aria-orientation=\"vertical\" tabindex=\"0\"");
                    AppendAttribute(html, "aria-label", $"Resize column {heading}");
                    html.Append(" style=\"position: absolute; inset-block: 0; inset-inline-end: 0; width: 7px; cursor: col-resize; touch-action: none;\"></span>");
                }
                html.Append("</th>");
            }
            html.Append("</tr></thead>");
        }
        html.Append("<tbody><tr><td");
        AppendAttribute(html, "colspan", (Math.Max(visibleColumns.Length, 1) + (showRowLabels ? 1 : 0)).ToString(CultureInfo.InvariantCulture));
        html.Append(" style=\"text-align: center;").Append(gridCellStyle)
            .Append(CreateAlarmShorteningStyle(alarmControl.ShortenCellContents, context));
        AppendColorStyle(html, "background-color", alarmControl.SelectionBackgroundColor);
        AppendColorStyle(html, "color", alarmControl.SelectionForegroundColor);
        AppendAlarmSelectionRectangleStyle(html, alarmControl, context);
        AppendColorStyle(html, "background-color", selectedSet?.BackgroundColor);
        AppendColorStyle(html, "color", selectedSet?.ForegroundColor);
        if (TryGetStaticValue(selectedSet?.RowHeight, out var rowHeight) && IsFinite(rowHeight) && rowHeight >= 0)
            html.Append(rowHeight == 0 ? "height: auto;" : "height: " + ToCss(rowHeight) + "px;");
        html.Append("\">Alarm data not loaded</td></tr></tbody></table>");
        html.Append("<template data-hmi-alarm-row><tr>");
        if (showRowLabels)
        {
            var alignment = alarmControl.RowLabelAlignment is null ? HmiHorizontalAlignment.Left : ResolveStaticValue(alarmControl.RowLabelAlignment, context);
            html.Append("<th scope=\"row\" data-alarm-row-label=\"\" style=\"").Append(gridCellStyle)
                .Append(headerShadingStyle)
                .Append("white-space: nowrap; overflow: hidden; text-align: ").Append(ToCss(alignment)).Append(";\"></th>");
        }
        var rowColumns = visibleColumns.Length > 0 ? visibleColumns : columns.Count > 0 ? Array.Empty<HmiAlarmColumn>() : new[] { new HmiAlarmColumn { Type = HmiAlarmColumnType.Message } };
        foreach (var column in rowColumns)
        {
            html.Append("<td"); AppendAttribute(html, "data-column-type", column.Type.ToString()); AppendAttribute(html, "data-column-source-type", column.SourceType);
            html.Append(" style=\"").Append(gridCellStyle).Append(CreateAlarmShorteningStyle(alarmControl.ShortenCellContents, context)).Append("white-space:").Append(alarmControl.WordWrap is not null && ResolveStaticValue(alarmControl.WordWrap, context) ? "normal;" : "nowrap;");
            if (TryGetStaticValue(column.ContentHorizontalAlignment ?? column.Alignment, out var alignment)) html.Append("text-align:").Append(ToCss(alignment)).Append(';');
            html.Append("\"></td>");
        }
        html.Append("</tr></template>");


        if (side) html.Append("</div>");
        if (!before) AppendAlarmToolbar(html, alarmControl, context, position, canToggleAutoScroll, autoScroll);
        if (side) html.Append("</div>");
        if (alarmControl.ShowStatusBar is not null && ResolveStaticValue(alarmControl.ShowStatusBar, context))
        {
            var statusStyle = new StringBuilder("flex: 0 0 auto; border-top: 1px solid currentColor; padding: 2px 4px;");
            if (alarmControl.UseStatusBarBackgroundColor is null || ResolveStaticValue(alarmControl.UseStatusBarBackgroundColor, context))
                AppendColorStyle(statusStyle, "background-color", alarmControl.StatusBarBackgroundColor);
            AppendColorStyle(statusStyle, "color", alarmControl.StatusBarForegroundColor);
            AppendFontStyle(statusStyle, alarmControl.StatusBarFont?.GetForCulture(context.CultureInfo?.LCID));
            html.Append("<div class=\"hmi-alarm-status-bar\" role=\"status\" style=\"")
                .Append(statusStyle).Append("\">");
            if (alarmControl.StatusBarPanels.Count == 0)
                html.Append(WebUtility.HtmlEncode(alarmControl.StatusBarText?.GetText(context.CultureInfo) ?? "Status"));
            foreach (var panel in alarmControl.StatusBarPanels.Where(panel => panel.Visible is null || ResolveStaticValue(panel.Visible, context))
                .OrderBy(panel => panel.Order is null ? int.MaxValue : ResolveStaticValue(panel.Order, context)))
            {
                html.Append("<span class=\"hmi-alarm-status-panel\" style=\"display:inline-block;");
                if ((panel.AutoSize is null || !ResolveStaticValue(panel.AutoSize, context)) && panel.Width is not null && IsFinite(ResolveStaticValue(panel.Width, context)) && ResolveStaticValue(panel.Width, context) >= 0)
                    html.Append("width: ").Append(ToCss(ResolveStaticValue(panel.Width, context))).Append("px;");
                html.Append('"');
                AppendAttribute(html, "data-panel-type", panel.SourceType ?? panel.Type.ToString());
                if (alarmControl.ShowStatusBarTooltips is null || ResolveStaticValue(alarmControl.ShowStatusBarTooltips, context))
                    AppendAttribute(html, "title", panel.Tooltip?.GetDisplayText(context.CultureInfo));
                html.Append('>').Append(WebUtility.HtmlEncode(panel.Text?.GetDisplayText(context.CultureInfo) ?? panel.SourceType ?? panel.Type.ToString())).Append("</span>");
            }
            html.Append("</div>");
        }
        html.Append("</hmi-alarm-control>");
    }

    private static bool IsAlarmToolbarButtonAvailable(HmiAlarmToolbarButton button, HmiHtmlConvertContext context) =>
        (button.Enabled is null || ResolveStaticValue(button.Enabled, context)) &&
        (button.Active is null || ResolveStaticValue(button.Active, context));

    private static void AppendAlarmToolbar(StringBuilder html, HmiAlarmControl alarmControl, HmiHtmlConvertContext context, HmiToolbarPosition position,
        bool canToggleAutoScroll, bool autoScroll)
    {
        var showAcknowledgeButton = alarmControl.ShowAcknowledgeButton is not null && ResolveStaticValue(alarmControl.ShowAcknowledgeButton, context);
        var showHelpButton = alarmControl.ShowHelpButton is not null && ResolveStaticValue(alarmControl.ShowHelpButton, context);
        var showToolbar = alarmControl.ShowToolbar is not null && ResolveStaticValue(alarmControl.ShowToolbar, context);
        if (showToolbar || showAcknowledgeButton || showHelpButton)
        {
            string? buttonSizeStyle = null;
            if (alarmControl.ToolbarButtonSize is not null)
            {
                var buttonSize = ResolveStaticValue(alarmControl.ToolbarButtonSize, context);
                var pixels = ToCss(Math.Max(1, buttonSize == 0 ? 28 : buttonSize));
                buttonSizeStyle = $"min-width: {pixels}px; min-height: {pixels}px;";
            }
            var side = position is HmiToolbarPosition.Left or HmiToolbarPosition.Right;
            var atTop = position == HmiToolbarPosition.Top;
            var toolbarStyle = new StringBuilder("flex: 0 0 auto; ");
            if (side)
            {
                toolbarStyle.Append("display:flex;flex-direction:column;max-width:45%;overflow:auto;box-sizing:border-box;")
                    .Append(position == HmiToolbarPosition.Left ? "border-right: 1px solid currentColor; " : "border-left: 1px solid currentColor; ");
            }
            else toolbarStyle.Append(atTop ? "border-bottom: 1px solid currentColor; " : "border-top: 1px solid currentColor; ");
            toolbarStyle.Append("padding: 2px 4px;");
            if (canToggleAutoScroll && !side)
                toolbarStyle.Append("position: sticky; z-index: 1; background-color: Canvas;")
                    .Append(atTop ? "top: 0;" : "bottom: 0;");
            if (alarmControl.UseToolbarBackgroundColor is null || ResolveStaticValue(alarmControl.UseToolbarBackgroundColor, context))
                AppendColorStyle(toolbarStyle, "background-color", alarmControl.ToolbarBackgroundColor);
            AppendToolbarFontStyle(toolbarStyle, alarmControl.ToolbarFont?.GetForCulture(context.CultureInfo?.LCID));
            AppendColorStyle(toolbarStyle, "color", alarmControl.ToolbarForegroundColor);
            html.Append("<div class=\"hmi-alarm-toolbar\" role=\"toolbar\"");
            if (side) AppendAttribute(html, "aria-orientation", "vertical");
            else if (canToggleAutoScroll) AppendAttribute(html, "data-alarm-auto-scroll-toolbar", atTop ? "top" : "bottom");
            html.Append(" style=\"").Append(toolbarStyle).Append("\">");
            if (alarmControl.ToolbarButtons.Count > 0)
            {
                foreach (var button in alarmControl.ToolbarButtons.Where(button => button.Visible is null || ResolveStaticValue(button.Visible, context))
                    .OrderBy(button => button.Order is null ? int.MaxValue : ResolveStaticValue(button.Order, context)))
                {
                    if (ResolveStaticValue(button.BeginGroup, context))
                        html.Append("<span class=\"hmi-toolbar-separator\" aria-hidden=\"true\" style=\"display: inline-block; height: 1.2em; border-inline-start: 1px solid currentColor; margin-inline: .35em; vertical-align: middle;\"></span>");
                    var isToggle = button.Type == HmiAlarmToolbarButtonType.ToggleAutoScroll;
                    html.Append("<button type=\"button\"");
                    if (!isToggle || !canToggleAutoScroll || !IsAlarmToolbarButtonAvailable(button, context)) html.Append(" disabled");
                    AppendAttribute(html, "style", buttonSizeStyle);
                    AppendAttribute(html, "data-button-type", button.Type.ToString());
                    var help = button.ControlId == 1 && button.SourceType == "ShowHelp" && button.CustomActionId is null;
                    if (help) AppendAttribute(html, "data-control-help", "true");
                    if (button.CustomActionId == null && ((button.ControlId == 33 && button.SourceType == "ShowAttachDBDialog") ||
                        (button.ControlId == 34 && button.SourceType == "DetachDBDialog")))
                        AppendAttribute(html, "data-alarm-backup", button.ControlId.Value.ToString(CultureInfo.InvariantCulture));
                    if (button.Type == HmiAlarmToolbarButtonType.Unknown && button.CustomActionId is int actionId &&
                        alarmControl.Events.Any(e => e.EventName == "ToolbarButtonClicked") &&
                        alarmControl.ToolbarButtons.Count(b => b.CustomActionId == actionId) == 1)
                        AppendAttribute(html, "data-alarm-custom-id", actionId.ToString(CultureInfo.InvariantCulture));
                    if (button.Type == HmiAlarmToolbarButtonType.LoopInAlarm) AppendAttribute(html, "data-alarm-action", "loop-in");
                    if (button.Type == HmiAlarmToolbarButtonType.AcknowledgeSelected) AppendAttribute(html, "data-alarm-action", "acknowledge");
                    if (isToggle)
                    {
                        AppendAttribute(html, "data-alarm-action", "auto-scroll");
                        AppendAttribute(html, "aria-pressed", autoScroll ? "true" : "false");
                    }
                    if (button.Type is HmiAlarmToolbarButtonType.EditFilter or HmiAlarmToolbarButtonType.ConfigureSort)
                    {
                        AppendAttribute(html, "data-alarm-action", button.Type == HmiAlarmToolbarButtonType.ConfigureSort ? "configure-sort" : "edit-filter");
                        AppendAttribute(html, "data-language", (context.CultureInfo?.LCID ?? 1033).ToString(CultureInfo.InvariantCulture));
                        AppendAttribute(html, "aria-haspopup", "dialog");
                    }
                    AppendAttribute(html, "data-active", ResolvePropertyPreview(button.Active, context));
                    AppendAttribute(html, "data-enabled", ResolvePropertyPreview(button.Enabled, context));
                    if (alarmControl.ShowToolbarTooltips is null || ResolveStaticValue(alarmControl.ShowToolbarTooltips, context))
                        AppendAttribute(html, "title", button.Tooltip?.GetPlainText(context.CultureInfo));
                    html.Append('>').Append(WebUtility.HtmlEncode(button.Caption?.GetDisplayText(context.CultureInfo) ?? (help ? button.Tooltip?.GetDisplayText(context.CultureInfo) ?? "?" : button.SourceType ?? button.Type.ToString()))).Append("</button>");
                }
            }
            else
            {
                if (showAcknowledgeButton)
                {
                    html.Append("<button type=\"button\" data-alarm-action=\"acknowledge\" disabled");
                    AppendAttribute(html, "style", buttonSizeStyle);
                    html.Append(">Acknowledge</button>");
                }
                if (showAcknowledgeButton && showHelpButton)
                    html.Append(" · ");
                if (showHelpButton)
                    html.Append("Help");
                if (!showAcknowledgeButton && !showHelpButton)
                    html.Append("Toolbar");
            }
            html.Append("</div>");
        }
    }

    private static void AppendRadarChartControl(StringBuilder html, HmiRadarChartControl radarChartControl, HmiHtmlConvertContext context)
    {
        var title = radarChartControl.Title?.GetDisplayText(context.CultureInfo);
        int? seriesCount = radarChartControl.SeriesCount is null ? null : ResolveStaticValue(radarChartControl.SeriesCount, context);
        int? categoryCount = radarChartControl.CategoryCount is null ? null : ResolveStaticValue(radarChartControl.CategoryCount, context);

        html.Append("<div");
        AppendCommonAttributes(
            html,
            radarChartControl,
            context,
            additionalStyle: "display: flex; flex-direction: column; overflow: hidden;");
        AppendAttribute(html, "data-series-count", ResolvePropertyPreview(radarChartControl.SeriesCount, context));
        AppendAttribute(html, "data-category-count", ResolvePropertyPreview(radarChartControl.CategoryCount, context));
        AppendAttribute(html, "data-radar-shape", ResolvePropertyPreview(radarChartControl.RadarShape, context));
        AppendAttribute(html, "data-radar-shape-raw", radarChartControl.SourceRadarShape);
        AppendAttribute(html, "data-chart-background", ResolvePropertyPreview(radarChartControl.ChartBackgroundColor, context));
        AppendAttribute(html, "data-grid-line-style", ResolvePropertyPreview(radarChartControl.GridLineStyle, context));
        AppendAttribute(html, "data-grid-line-style-raw", radarChartControl.SourceGridLineStyle);
        AppendAttribute(html, "data-grid-line-color", ResolvePropertyPreview(radarChartControl.GridLineColor, context));
        AppendAttribute(html, "data-banded-color", ResolvePropertyPreview(radarChartControl.BandedColor, context));
        AppendAttribute(html, "data-show-legend", ResolvePropertyPreview(radarChartControl.ShowLegend, context));
        AppendAttribute(html, "data-legend-position", ResolvePropertyPreview(radarChartControl.LegendPosition, context));
        AppendAttribute(html, "data-legend-position-raw", radarChartControl.SourceLegendPosition);
        AppendAttribute(html, "data-decimal-places", ResolvePropertyPreview(radarChartControl.DecimalPlaces, context));
        AppendAttribute(html, "data-refresh-rate-seconds", ResolvePropertyPreview(radarChartControl.RefreshRateSeconds, context));
        html.Append("><div style=\"flex: 0 0 auto; padding: 2px 4px; border-bottom: 1px solid currentColor; font-weight: bold;\">")
            .Append(WebUtility.HtmlEncode(string.IsNullOrWhiteSpace(title) ? "Radar chart" : title))
            .Append("</div><div style=\"flex: 1 1 auto; display: grid; place-items: center; overflow: hidden;\">Radar data not loaded");
        if (seriesCount is not null || categoryCount is not null)
        {
            html.Append(" (");
            if (seriesCount is not null)
                html.Append("Series: ").Append(seriesCount.Value.ToString(CultureInfo.InvariantCulture));
            if (seriesCount is not null && categoryCount is not null)
                html.Append(" · ");
            if (categoryCount is not null)
                html.Append("Categories: ").Append(categoryCount.Value.ToString(CultureInfo.InvariantCulture));
            html.Append(')');
        }
        html.Append("</div></div>");
    }

    private static void AppendProcessDiagnosisControl(StringBuilder html, HmiScreenItemBase item, string kind, string label, HmiHtmlConvertContext context)
    {
        if (item is HmiProcessDiagnosisPlcCodeViewerControl codeViewer)
        {
            AppendPlcCodeViewerControl(html, codeViewer, context);
            return;
        }
        if (item is HmiProcessDiagnosisOverviewControl overview)
        {
            AppendProcessDiagnosisOverviewControl(html, overview, context);
            return;
        }
        if (item is HmiProcessDiagnosisCriteriaAnalysisControl criteria)
        {
            AppendCriteriaAnalysisControl(html, criteria, context);
            return;
        }
        html.Append("<div");
        AppendCommonAttributes(html, item, context, additionalStyle: "display: grid; place-items: center; overflow: hidden;");
        AppendAttribute(html, "data-process-diagnosis-kind", kind);
        AppendAttribute(html, "role", "region");
        AppendAttribute(html, "aria-label", label);
        html.Append('>').Append(WebUtility.HtmlEncode(label)).Append(" data not loaded</div>");
    }

    private static void AppendCriteriaAnalysisControl(StringBuilder html, HmiProcessDiagnosisCriteriaAnalysisControl criteria, HmiHtmlConvertContext context)
    {
        html.Append("<div");
        AppendCommonAttributes(html, criteria, context, additionalStyle: "display: flex; flex-direction: column; overflow: hidden;");
        AppendAttribute(html, "data-process-diagnosis-kind", "CriteriaAnalysis");
        AppendAttribute(html, "data-header-border-background-color", ResolvePropertyPreview(criteria.HeaderBorderBackgroundColor, context));
        AppendAttribute(html, "data-header-corner-radius", ResolvePropertyPreview(criteria.HeaderCornerRadius, context));
        AppendAttribute(html, "data-header-back-fill-style", ResolvePropertyPreview(criteria.HeaderBackFillStyle, context));
        AppendAttribute(html, "data-header-edge-style", ResolvePropertyPreview(criteria.HeaderEdgeStyle, context));
        AppendAttribute(html, "data-header-first-gradient-color", ResolvePropertyPreview(criteria.HeaderFirstGradientColor, context));
        AppendAttribute(html, "data-header-middle-gradient-color", ResolvePropertyPreview(criteria.HeaderMiddleGradientColor, context));
        AppendAttribute(html, "data-header-second-gradient-color", ResolvePropertyPreview(criteria.HeaderSecondGradientColor, context));
        AppendAttribute(html, "data-header-first-gradient-offset", ResolvePropertyPreview(criteria.HeaderFirstGradientOffset, context));
        AppendAttribute(html, "data-header-second-gradient-offset", ResolvePropertyPreview(criteria.HeaderSecondGradientOffset, context));
        AppendAttribute(html, "data-use-header-first-gradient", ResolvePropertyPreview(criteria.UseHeaderFirstGradient, context));
        AppendAttribute(html, "data-use-header-second-gradient", ResolvePropertyPreview(criteria.UseHeaderSecondGradient, context));
        AppendAttribute(html, "data-show-grid-lines", ResolvePropertyPreview(criteria.ShowGridLines, context));
        AppendAttribute(html, "data-show-column-headings", ResolvePropertyPreview(criteria.ShowColumnHeadings, context));
        AppendAttribute(html, "data-grid-line-color", ResolvePropertyPreview(criteria.GridLineColor, context));
        AppendAttribute(html, "data-alternating-row-background-color", ResolvePropertyPreview(criteria.AlternatingRowBackgroundColor, context));
        html.Append(" role=\"region\" aria-label=\"Criteria analysis\"><div>Criteria analysis appearance preview; diagnostic data not loaded</div>");
        if (criteria.ShowColumnHeadings is null || ResolveStaticValue(criteria.ShowColumnHeadings, context))
        {
            var header = new StringBuilder("padding: 2px 4px;");
            AppendColorStyle(header, "background-color", criteria.HeaderBackgroundColor);
            AppendColorStyle(header, "color", criteria.HeaderForegroundColor);
            AppendColorStyle(header, "border-color", criteria.HeaderBorderColor);
            if (criteria.HeaderBorderWidth is not null)
            {
                var width = ResolveStaticValue(criteria.HeaderBorderWidth, context);
                if (IsFinite(width) && width >= 0) header.Append("border-width: ").Append(ToCss(width)).Append("px; border-style: solid;");
            }
            if (criteria.HeaderCornerRadius?.StaticValue is double radius && IsFinite(radius) && radius >= 0)
                header.Append("border-radius: ").Append(ToCss(radius)).Append("px;");
            AppendColorGradientStyle(header, CreateColorGradient(
                criteria.HeaderBackgroundColor, criteria.HeaderFirstGradientColor, criteria.HeaderFirstGradientOffset,
                criteria.HeaderMiddleGradientColor, criteria.HeaderSecondGradientColor, criteria.HeaderSecondGradientOffset,
                criteria.UseHeaderFirstGradient, criteria.UseHeaderSecondGradient, null));
            AppendFontStyle(header, criteria.HeaderFont?.GetForCulture(context.CultureInfo?.LCID));
            html.Append("<div data-appearance-sample=\"header\" style=\"").Append(header).Append("\">Header appearance</div>");
        }
        for (var alternate = 0; alternate < 2; alternate++)
        {
            var content = new StringBuilder("padding: 2px 4px;");
            AppendColorStyle(content, "background-color", alternate == 1 ? criteria.AlternatingRowBackgroundColor ?? criteria.ContentBackgroundColor : criteria.ContentBackgroundColor);
            AppendColorStyle(content, "color", criteria.ContentForegroundColor);
            AppendFontStyle(content, criteria.ContentFont?.GetForCulture(context.CultureInfo?.LCID));
            if (criteria.ShowGridLines is not null && ResolveStaticValue(criteria.ShowGridLines, context))
            {
                content.Append("border-bottom: 1px solid currentColor;");
                AppendColorStyle(content, "border-bottom-color", criteria.GridLineColor);
            }
            html.Append("<div data-appearance-sample=\"").Append(alternate == 1 ? "alternate" : "content").Append("\" style=\"")
                .Append(content).Append("\">").Append(alternate == 1 ? "Alternate row appearance" : "Content appearance").Append("</div>");
        }
        html.Append("</div>");
    }

    private static void AppendSystemDiagnosisControl(StringBuilder html, HmiSystemDiagnosisControl systemDiagnosisControl, HmiHtmlConvertContext context)
    {
        var nativeTitle = systemDiagnosisControl.ViewType is null ? null : ResolveStaticValue(systemDiagnosisControl.ViewType, context) switch
        {
            HmiSystemDiagnosisViewType.Diagnosis => "System diagnostics",
            HmiSystemDiagnosisViewType.Matrix => "Diagnostics matrix",
            HmiSystemDiagnosisViewType.DistributedIO => "Distributed I/O diagnostics",
            HmiSystemDiagnosisViewType.ScriptDiagnosis => "Script diagnostics",
            _ => (string?)null
        };
        var title = nativeTitle ?? (systemDiagnosisControl.ViewKind switch
        {
            HmiSystemDiagnosisViewKind.DiagnosticsList => "Diagnostics list",
            HmiSystemDiagnosisViewKind.DiagnosticsViewer => "Diagnostics viewer",
            HmiSystemDiagnosisViewKind.AutomaticEventSummary => "Automatic diagnostic event summary",
            _ => "System diagnostics"
        });

        html.Append("<div");
        AppendCommonAttributes(
            html,
            systemDiagnosisControl,
            context,
            additionalStyle: "display: flex; flex-direction: column; overflow: hidden;");
        AppendAttribute(html, "data-view-kind", systemDiagnosisControl.ViewKind.ToString());
        AppendAttribute(html, "data-diagnosis-view-type", systemDiagnosisControl.ViewType is null ? null : ResolveStaticValue(systemDiagnosisControl.ViewType, context).ToString());
        AppendAttribute(html, "data-column-header-type", ResolvePropertyPreview(systemDiagnosisControl.ColumnHeaderType, context));
        AppendAttribute(html, "data-row-header-type", ResolvePropertyPreview(systemDiagnosisControl.RowHeaderType, context));
        AppendAttribute(html, "data-show-toolbar", ResolvePropertyPreview(systemDiagnosisControl.ShowToolbar, context));
        AppendAttribute(html, "data-show-status-bar", ResolvePropertyPreview(systemDiagnosisControl.ShowStatusBar, context));
        AppendAttribute(html, "data-allow-sort", ResolvePropertyPreview(systemDiagnosisControl.AllowSortByColumn, context));
        AppendAttribute(html, "data-allow-filter-by-column", ResolvePropertyPreview(systemDiagnosisControl.AllowFilterByColumn, context));
        AppendAttribute(html, "data-allow-column-resize", ResolvePropertyPreview(systemDiagnosisControl.AllowColumnResize, context));
        AppendAttribute(html, "data-allow-column-reorder", ResolvePropertyPreview(systemDiagnosisControl.AllowColumnReorder, context));
        AppendAttribute(html, "data-grid-selection-mode", ResolvePropertyPreview(systemDiagnosisControl.GridSelectionMode, context));
        AppendAttribute(html, "data-select-full-row", ResolvePropertyPreview(systemDiagnosisControl.SelectFullRow, context));
        AppendAttribute(html, "data-selection-border-color", ResolvePropertyPreview(systemDiagnosisControl.SelectionBorderColor, context));
        AppendAttribute(html, "data-selection-border-width", ResolvePropertyPreview(systemDiagnosisControl.SelectionBorderWidth, context));
        AppendAttribute(html, "data-row-height", ResolvePropertyPreview(systemDiagnosisControl.RowHeight, context));
        AppendAttribute(html, "data-grid-line-width", ResolvePropertyPreview(systemDiagnosisControl.GridLineWidth, context));
        AppendAttribute(html, "data-grid-line-visibility", ResolvePropertyPreview(systemDiagnosisControl.GridLineVisibility, context));
        AppendAttribute(html, "data-horizontal-scroll-bar-visibility", ResolvePropertyPreview(systemDiagnosisControl.HorizontalScrollBarVisibility, context));
        AppendAttribute(html, "data-vertical-scroll-bar-visibility", ResolvePropertyPreview(systemDiagnosisControl.VerticalScrollBarVisibility, context));
        html.Append("><div style=\"flex: 0 0 auto; padding: 2px 4px; border-bottom: 1px solid currentColor; font-weight: bold;\">")
            .Append(WebUtility.HtmlEncode(title)).Append("</div>");
        if (systemDiagnosisControl.Appearance is not null) AppendSystemDiagnosisAppearance(html, systemDiagnosisControl.Appearance, context);
        void Bar(string role, HmiProperty<HmiColor>? background, HmiProperty<HmiColor>? foreground, HmiFont? font, string text)
        {
            var style = new StringBuilder("flex: 0 0 auto; padding: 2px 4px;");
            AppendColorStyle(style, "background-color", background); AppendColorStyle(style, "color", foreground);
            AppendFontStyle(style, font?.GetForCulture(context.CultureInfo?.LCID));
            html.Append("<div role=\"").Append(role).Append("\" style=\"").Append(style).Append("\">").Append(text).Append("</div>");
        }
        if (systemDiagnosisControl.ShowToolbar is not null && ResolveStaticValue(systemDiagnosisControl.ShowToolbar, context))
            Bar("toolbar", systemDiagnosisControl.ToolbarBackgroundColor, systemDiagnosisControl.ToolbarForegroundColor, systemDiagnosisControl.ToolbarFont, "Diagnostic commands not loaded");
        var content = new StringBuilder("flex: 1 1 auto; overflow: hidden;");
        AppendParameterScrollStyle(content, "x", systemDiagnosisControl.HorizontalScrollBarVisibility, context);
        AppendParameterScrollStyle(content, "y", systemDiagnosisControl.VerticalScrollBarVisibility, context);
        AppendColorStyle(content, "background-color", systemDiagnosisControl.ContentBackgroundColor);
        AppendColorStyle(content, "color", systemDiagnosisControl.ContentForegroundColor);
        if (systemDiagnosisControl.ConfiguredRows != null) content.Append("overflow:auto;");
        AppendFontStyle(content, systemDiagnosisControl.ContentFont?.GetForCulture(context.CultureInfo?.LCID));
        html.Append("<div style=\"").Append(content).Append("\">");
        var columns = systemDiagnosisControl.ColumnDefinitions.Where(column => column.Visible is null || ResolveStaticValue(column.Visible, context))
            .OrderBy(column => column.Order is null ? int.MaxValue : ResolveStaticValue(column.Order, context)).ToArray();
        if (columns.Length == 0) html.Append("Diagnostic data not loaded");
        else
        {
            var grid = new StringBuilder("border: ");
            var width = systemDiagnosisControl.GridLineWidth is null ? 1 : ResolveStaticValue(systemDiagnosisControl.GridLineWidth, context);
            grid.Append(IsFinite(width) && width >= 0 ? ToCss(width) : "1").Append("px solid currentColor;");
            AppendColorStyle(grid, "border-color", systemDiagnosisControl.GridLineColor);
            var header = new StringBuilder(grid.ToString());
            AppendColorStyle(header, "background-color", systemDiagnosisControl.HeaderBackgroundColor);
            AppendColorStyle(header, "color", systemDiagnosisControl.HeaderForegroundColor);
            AppendColorStyle(header, "border-color", systemDiagnosisControl.HeaderBorderColor);
            AppendFontStyle(header, systemDiagnosisControl.HeaderFont?.GetForCulture(context.CultureInfo?.LCID));
            html.Append("<table class=\"hmi-diagnosis-table\" style=\"width: 100%; border-collapse: collapse; table-layout: fixed;\"><colgroup>");
            foreach (var column in columns)
            {
                html.Append("<col");
                if (TryGetStaticValue(column.Width, out var columnWidth) && IsFinite(columnWidth) && columnWidth >= 0)
                    AppendAttribute(html, "style", "width: " + ToCss(columnWidth) + "px;");
                html.Append('>');
        AppendGridColumnTextTrimmingMetadata(html, systemDiagnosisControl.ColumnDefinitions.Select(column => (column.SourceType, column.HeaderTextTrimming, column.ContentTextTrimming)), context);
            }
            html.Append("</colgroup>");
            var columnHeaderType = systemDiagnosisControl.ColumnHeaderType is null ? (int?)null : ResolveStaticValue(systemDiagnosisControl.ColumnHeaderType, context);
            if (columnHeaderType != 0 && (systemDiagnosisControl.ShowColumnHeadings is null || ResolveStaticValue(systemDiagnosisControl.ShowColumnHeadings, context)))
            {
                html.Append("<thead><tr>");
                var columnIndex = 0;
                foreach (var column in columns)
                {
                    columnIndex++;
                    var columnStyle = new StringBuilder(header.ToString());
                    if (column.HeaderHorizontalAlignment is not null)
                        columnStyle.Append("text-align: ").Append(ToCss(ResolveStaticValue(column.HeaderHorizontalAlignment, context))).Append(';');
                    if (column.HeaderVerticalAlignment is not null)
                    {
                        var alignment = ResolveStaticValue(column.HeaderVerticalAlignment, context);
                        if (alignment != HmiVerticalAlignment.Stretch)
                            columnStyle.Append("vertical-align: ").Append(alignment == HmiVerticalAlignment.Top ? "top" : alignment == HmiVerticalAlignment.Bottom ? "bottom" : "middle").Append(';');
                    }
                    html.Append("<th style=\"").Append(columnStyle).Append("overflow: hidden; text-overflow: ellipsis;").Append(CreateGridHeaderTextTrimmingStyle(column.HeaderTextTrimming)).Append('"');
                    AppendAttribute(html, "data-header-horizontal-alignment", ResolvePropertyPreview(column.HeaderHorizontalAlignment, context));
                    AppendAttribute(html, "data-header-vertical-alignment", ResolvePropertyPreview(column.HeaderVerticalAlignment, context));

                    AppendAttribute(html, "data-header-text-trimming", ResolvePropertyPreview(column.HeaderTextTrimming, context));
                    AppendAttribute(html, "data-content-text-trimming", ResolvePropertyPreview(column.ContentTextTrimming, context));
                    AppendAttribute(html, "data-column-source-type", column.SourceType);
                    AppendAttribute(html, "data-output-format", column.Format);
                    AppendAttribute(html, "data-allow-sort", ResolvePropertyPreview(column.AllowSort, context));
                    AppendAttribute(html, "data-sort-order", ResolvePropertyPreview(column.SortOrder, context));
                    AppendAttribute(html, "data-sort-direction", ResolvePropertyPreview(column.SortDirection, context));
                    var headingText = columnHeaderType == 1 ? columnIndex.ToString(CultureInfo.InvariantCulture) : column.HeaderText?.GetText(context.CultureInfo) ?? column.SourceType ?? column.Type.ToString();
                    html.Append('>');
                    AppendGridHeaderText(html, headingText, column.HeaderTextTrimming);
                    html.Append("</th>");
                }
                html.Append("</tr></thead>");
            }
            var cell = new StringBuilder(grid.ToString());
            if (TryGetStaticValue(systemDiagnosisControl.GridLineVisibility, out var gridMode))
            {
                if (gridMode == 0 || gridMode == 1) cell.Append("border-top-width: 0;border-bottom-width: 0;");
                if (gridMode == 0 || gridMode == 2) cell.Append("border-left-width: 0;border-right-width: 0;");
            }
            void Dimension(string css, HmiProperty<double>? property)
            {
                if (TryGetStaticValue(property, out var value) && IsFinite(value) && value >= 0) cell.Append(css).Append(": ").Append(ToCss(value)).Append("px;");
            }
            if (systemDiagnosisControl.RowHeight is not null && ResolveStaticValue(systemDiagnosisControl.RowHeight, context) == 0) cell.Append("height: auto;");
            else Dimension("height", systemDiagnosisControl.RowHeight);
            Dimension("padding-left", systemDiagnosisControl.CellPaddingLeft); Dimension("padding-top", systemDiagnosisControl.CellPaddingTop);
            Dimension("padding-right", systemDiagnosisControl.CellPaddingRight); Dimension("padding-bottom", systemDiagnosisControl.CellPaddingBottom);
            if (systemDiagnosisControl.ConfiguredRows is { } configuredRows)
            {
                html.Append("<tbody>");
                foreach (var row in configuredRows)
                {
                    html.Append("<tr>");
                    foreach (var column in columns)
                    {
                        var text = column.SourceType != null && row.TryGetValue(column.SourceType, out var value) ? value : null;
                        html.Append("<td style=\"").Append(cell).Append("padding:4px;overflow-wrap:anywhere;\">")
                            .Append(WebUtility.HtmlEncode(string.IsNullOrEmpty(text) ? "—" : text)).Append("</td>");
                    }
                    html.Append("</tr>");
                }
                html.Append("</tbody></table>");
            }
            else
                html.Append("<tbody><tr><td colspan=\"").Append(columns.Length).Append("\" style=\"").Append(cell).Append("text-align: center;\">Diagnostic data not loaded</td></tr></tbody></table>");
        }
        html.Append("</div>");
        if (systemDiagnosisControl.ShowStatusBar is not null && ResolveStaticValue(systemDiagnosisControl.ShowStatusBar, context))
            Bar("status", systemDiagnosisControl.StatusBarBackgroundColor, systemDiagnosisControl.StatusBarForegroundColor, systemDiagnosisControl.StatusBarFont, "Diagnostic status not loaded");
        html.Append("</div>");
    }

    private static void AppendAlarmLineControl(StringBuilder html, HmiAlarmLineControl alarmLineControl, HmiHtmlConvertContext context)
    {
        html.Append("<hmi-alarm-line-control");
        if (context.Options.AlarmSnapshot?.Invoke(alarmLineControl) is { } snapshot)
            AppendAttribute(html, "data-hmi-alarms", RuntimeJson(snapshot));
        var style = new StringBuilder("display: flex; align-items: center; overflow: hidden;");
        AppendFontStyle(style, alarmLineControl.Font?.GetForCulture(context.CultureInfo?.LCID));
        if (TryGetStaticValue(alarmLineControl.HorizontalAlignment, out var alignment)) style.Append("text-align:").Append(ToCss(alignment)).Append(';');
        style.Append(alarmLineControl.WordWrap is not null && ResolveStaticValue(alarmLineControl.WordWrap, context) ? "white-space:normal;" : "white-space:nowrap;");
        AppendCommonAttributes(html, alarmLineControl, context, additionalStyle: style.ToString());
        AppendAttribute(html, "data-view-kind", alarmLineControl.ViewKind.ToString());
        AppendAttribute(html, "data-number-of-rows", ResolvePropertyPreview(alarmLineControl.NumberOfRows, context));
        AppendAttribute(html, "data-word-wrap", ResolvePropertyPreview(alarmLineControl.WordWrap, context));
        AppendAttribute(html, "data-queue-new-alarms", ResolvePropertyPreview(alarmLineControl.QueueNewAlarms, context));
        AppendAttribute(html, "data-show-trigger-value", ResolvePropertyPreview(alarmLineControl.ShowTriggerValue, context));
        AppendAttribute(html, "data-show-trigger-label", ResolvePropertyPreview(alarmLineControl.ShowTriggerLabel, context));
        AppendAttribute(html, "data-show-inactive-alarms", ResolvePropertyPreview(alarmLineControl.ShowInactiveAlarms, context));
        AppendAttribute(html, "data-show-alarm-state", ResolvePropertyPreview(alarmLineControl.ShowAlarmState, context));
        AppendAttribute(html, "data-show-alarm-time", ResolvePropertyPreview(alarmLineControl.ShowAlarmTime, context));
        AppendAttribute(html, "data-time-format", alarmLineControl.AlarmTimeFormat);
        AppendAttribute(html, "data-filtered-triggers", alarmLineControl.FilteredTriggers.Count == 0 ? null : string.Join(",", alarmLineControl.FilteredTriggers));
        AppendAttribute(html, "data-alarm-line-columns", "[" + string.Join(",", alarmLineControl.ColumnDefinitions.Where(column => column.Visible is null || ResolveStaticValue(column.Visible, context)).Select(column => "\"" + column.Type + "\"")) + "]");
        html.Append(">Alarm data not loaded</hmi-alarm-line-control>");
    }

    private static string ResolveAlarmTitle(HmiAlarmControl alarmControl, HmiAlarmListMode listMode, HmiHtmlConvertContext context)
    {
        var title = alarmControl.Title?.GetDisplayText(context.CultureInfo);
        if (title != null)
            return title!;
        var modeTitle = listMode switch
        {
            HmiAlarmListMode.Active => alarmControl.ActiveAlarmsTitle,
            HmiAlarmListMode.Past => alarmControl.PastAlarmsTitle,
            _ => alarmControl.AllAlarmsTitle
        };
        title = modeTitle?.GetDisplayText(context.CultureInfo);
        return string.IsNullOrWhiteSpace(title) ? $"{listMode} alarms" : title!;
    }

    private static string ResolveAlarmViewLabel(HmiAlarmViewKind viewKind) => viewKind switch
    {
        HmiAlarmViewKind.InformationMessageDisplay => "Information message",
        HmiAlarmViewKind.AlarmList => "Alarm",
        HmiAlarmViewKind.AlarmStatusList => "Alarm status",
        HmiAlarmViewKind.AlarmAndEventSummary => "Alarm and event summary",
        HmiAlarmViewKind.AlarmStatusExplorer => "Alarm status explorer",
        HmiAlarmViewKind.AlarmAndEventLogViewer => "Alarm and event log",
        _ => "Alarm"
    };

    private static string? ResolvePropertyPreview<T>(HmiProperty<T>? property, HmiHtmlConvertContext context)
    {
        if (property is null)
            return null;
        if (property is HmiExpressionProperty<T> expression && !string.IsNullOrWhiteSpace(expression.Expression))
            return expression.Expression;
        return FormatAttributeValue(ResolveStaticValue(property, context));
    }

    private static (double Minimum, double Maximum) ResolveScaleRange(HmiScaleWidgetBase scale, HmiHtmlConvertContext context)
    {
        var begin = ResolveScaleNumber(scale, scale.BeginValue, context);
        var end = ResolveScaleNumber(scale, scale.EndValue, context);
        if (begin == end)
            end = begin + 1;
        var (minimum, maximum) = begin < end ? (begin, end) : (end, begin);
        if (TryGetBarOriginPosition(scale, minimum, maximum, context, out var position) && scale.OriginValue is not null)
        {
            var origin = ResolveBarNumber(scale.OriginValue, context);
            if (position == 0 && origin < maximum) minimum = origin;
            if (position == 100 && origin > minimum) maximum = origin;
        }
        return (minimum, maximum);
    }

    private static bool TryGetBarOriginPosition(HmiScaleWidgetBase scale, double minimum, double maximum,
        HmiHtmlConvertContext context, out double position)
    {
        position = 0;
        if (scale is not HmiBar bar || bar.UseAutoScaling is null || !ResolveStaticValue(bar.UseAutoScaling, context) ||
            bar.OriginPositionPercent is null || bar.OriginValue is null || !IsFinite(minimum) ||
            !IsFinite(maximum) || maximum <= minimum || !IsFinite(maximum - minimum)) return false;
        position = ResolveBarNumber(bar.OriginPositionPercent, context);
        var origin = ResolveBarNumber(bar.OriginValue, context);
        return IsFinite(position) && position >= 0 && position <= 100 && IsFinite(origin) &&
            origin >= minimum && origin <= maximum;
    }

    private static double GetScaleRatio(HmiScaleWidgetBase scale, double minimum, double maximum, double value,
        HmiHtmlConvertContext context)
    {
        if (!TryGetBarOriginPosition(scale, minimum, maximum, context, out var position))
        {
            var ratio = maximum == minimum ? 0 : (value - minimum) / (maximum - minimum);
            if (!UsesNonlinearBarMapping(scale, minimum, maximum, context)) return ratio;
            ratio = Clamp(ratio, 0, 1);
            var mapping = ResolveStaticValue(((HmiBar)scale).ValueMapping, context);
            return mapping switch
            {
                HmiBarValueMapping.NormalizedLogarithmic => Math.Log10(1 + 100 * ratio) / Math.Log10(101),
                HmiBarValueMapping.InverseNormalizedLogarithmic => 1 - Math.Log10(101 - 100 * ratio) / Math.Log10(101),
                HmiBarValueMapping.Tangent => MapBarTangent(ratio, GetBarTangentPivot((HmiBar)scale, minimum, maximum, context)),
                HmiBarValueMapping.Quadratic => ratio * ratio,
                HmiBarValueMapping.Cubic => ratio * ratio * ratio,
                _ => ratio
            };
        }
        var origin = ResolveBarNumber(scale.OriginValue, context);
        value = Clamp(value, minimum, maximum);
        var fraction = position / 100;
        return value < origin
            ? origin > minimum ? fraction * (value - minimum) / (origin - minimum) : 0
            : maximum > origin ? fraction + (1 - fraction) * (value - origin) / (maximum - origin) : fraction;
    }

    private static double GetScaleTickRatio(HmiScaleWidgetBase scale, double minimum, double maximum, double ratio,
        HmiHtmlConvertContext context) => TryGetBarOriginPosition(scale, minimum, maximum, context, out _) ||
        UsesNonlinearBarMapping(scale, minimum, maximum, context)
        ? GetScaleRatio(scale, minimum, maximum, minimum + (maximum - minimum) * ratio, context) : ratio;

    private static bool UsesNonlinearBarMapping(HmiScaleWidgetBase scale, double minimum, double maximum,
        HmiHtmlConvertContext context) => scale is HmiBar bar && IsFinite(minimum) && IsFinite(maximum) &&
        maximum > minimum && IsFinite(maximum - minimum) &&
        (ResolveStaticValue(bar.ValueMapping, context) is HmiBarValueMapping.NormalizedLogarithmic or
            HmiBarValueMapping.InverseNormalizedLogarithmic or HmiBarValueMapping.Quadratic or HmiBarValueMapping.Cubic ||
         ResolveStaticValue(bar.ValueMapping, context) == HmiBarValueMapping.Tangent &&
            IsFinite(GetBarTangentPivot(bar, minimum, maximum, context)));

    private static double GetBarTangentPivot(HmiBar bar, double minimum, double maximum, HmiHtmlConvertContext context)
    {
        if (bar.TangentPivotUsesAbsoluteOrigin)
        {
            var begin = ResolveBarNumber(bar.BeginValue, context);
            var end = ResolveBarNumber(bar.EndValue, context);
            return ResolveBarNumber(bar.OriginValue, context) - begin * (100 / (end - begin));
        }
        return bar.TangentPivotPercent is not null ? ResolveStaticValue(bar.TangentPivotPercent, context)
            : bar.OriginValue is not null ? (ResolveBarNumber(bar.OriginValue, context) - minimum) * 100 / (maximum - minimum) : 50;
    }

    private static double MapBarTangent(double ratio, double pivot)
    {
        var delta = ratio * 100 - pivot;
        // Continuous pivot limit avoids native 0/0 when the pivot is the upper endpoint.
        if (delta == 0) return pivot / 100;
        var span = delta < 0 ? pivot : 100 - pivot;
        var pi = 4 * Math.Atan(1);
        var angle = pi * .5 - pi * .5 * .1;
        return (pivot + Math.Tan(angle / span * delta + pi) * (span / Math.Tan(angle))) / 100;
    }

    private static double ResolveScaleValue(
        HmiScaleWidgetBase scale,
        double minimum,
        double maximum,
        HmiHtmlConvertContext context)
    {
        var property = scale.ShowFillLevel is not null && ResolveStaticValue(scale.ShowFillLevel, context)
            ? scale.FillLevel : scale.Value;
        var value = ResolveScaleNumber(scale, property, context);
        return Math.Min(Math.Max(value, minimum), maximum);
    }

    private static double ResolveScaleNumber(HmiScaleWidgetBase scale, HmiProperty<double>? property, HmiHtmlConvertContext context) =>
        scale is HmiBar ? ResolveBarNumber(property, context) : ResolveStaticValue(property, context);

    private static double ResolveBarNumber(HmiProperty<double>? property, HmiHtmlConvertContext context) =>
        TryGetFiniteNumberSnapshot(property, context, out var value) ? value : ResolveStaticValue(property, context);

    private static HmiFillDirection ResolveBarDirection(HmiProperty<HmiFillDirection>? property, HmiHtmlConvertContext context)
    {
        if (property is null) return HmiFillDirection.Right;
        if (TryGetFiniteNumberSnapshot(property, context, out var code) && code is 0 or 1 or 2 or 3)
            return (HmiFillDirection)code;
        return ResolveStaticValue(property, context);
    }

    private static bool TryGetFiniteNumberSnapshot<T>(HmiProperty<T>? property, HmiHtmlConvertContext context, out double value)
    {
        value = default;
        return TryGetDirectTagSnapshot(property, context, out var snapshot) &&
            snapshot is not (bool or string or char) && TryConvertPreviewValue<double>(snapshot, out value) && IsFinite(value);
    }

    private static bool ResolveBarFlag(HmiProperty<bool>? property, HmiHtmlConvertContext context, bool fallback = false)
    {
        if (property is null) return fallback;
        if (TryResolveTagSnapshotValue(property, context, allowTypeConversion: false, out var boolean))
            return boolean;
        if (TryGetFiniteNumberSnapshot(property, context, out var number) &&
            number is >= int.MinValue and <= int.MaxValue && number == Math.Truncate(number))
            return number != 0;
        return ResolveStaticValue(property, context);
    }

    private static string? CreateSymbolicStateStyle(HmiSymbolicIOField field, HmiState? state, HmiColor? disabledForeground, HmiHtmlConvertContext context)
    {
        var style = CreateStateStyle(state, includeForeground: disabledForeground is null);
        var width = context.EffectiveProperties.Resolve(field, nameof(HmiPaintedScreenItemBase.BorderWidth), field.BorderWidth);
        if (field.DrawStrokeInsideFrame is not null && !ResolveStaticValue(field.DrawStrokeInsideFrame, context) &&
            ResolveStaticValue(width, context) > 1 && state?.BorderColor is HmiColor color)
            style = AppendCssDeclaration(style, $"outline-color: {ToCss(color)};");
        return style;
    }

    private static string? CreateSymbolicOptionStyle(HmiSymbolicIOField field, HmiState state, bool selected, HmiColor? disabledForeground, HmiHtmlConvertContext context)
    {
        var style = new StringBuilder(CreateStateStyle(state, includeForeground: disabledForeground is null));
        if (disabledForeground is HmiColor disabledColor)
            style.Append("color: ").Append(ToCss(disabledColor)).Append(';');
        else if ((selected && context.EffectiveProperties.TryGetStaticValue(field, nameof(HmiSymbolicIOField.SelectionForegroundColor), field.SelectionForegroundColor, out var foreground))
            || context.EffectiveProperties.TryGetStaticValue(field, nameof(HmiSymbolicIOField.ListForegroundColor), field.ListForegroundColor, out foreground))
            style.Append("color: ").Append(ToCss(foreground)).Append(';');
        if ((selected && context.EffectiveProperties.TryGetStaticValue(field, nameof(HmiSymbolicIOField.SelectionBackgroundColor), field.SelectionBackgroundColor, out var background))
            || context.EffectiveProperties.TryGetStaticValue(field, nameof(HmiSymbolicIOField.ListBackgroundColor), field.ListBackgroundColor, out background))
            style.Append("background-color: ").Append(ToCss(background)).Append(';');
        return style.Length == 0 ? null : style.ToString();
    }

    private static void AppendSymbolicPaletteAttributes(StringBuilder html, HmiSymbolicIOField field, HmiHtmlConvertContext context)
    {
        AppendStaticAttribute(html, "data-selection-foreground-color", field.SelectionForegroundColor, context);
        AppendStaticAttribute(html, "data-selection-background-color", field.SelectionBackgroundColor, context);
        AppendStaticAttribute(html, "data-list-foreground-color", field.ListForegroundColor, context);
        AppendStaticAttribute(html, "data-list-background-color", field.ListBackgroundColor, context);
    }

    private static string? CreateSymbolicListDividerStyle(HmiSymbolicIOField field, HmiHtmlConvertContext context)
    {
        if (field.ListDividerStyle is not { } styleProperty)
            return null;

        var style = TryGetDirectTagSnapshot(styleProperty, context, out var styleValue) && styleValue is not bool &&
            TryConvertPreviewValue<double>(styleValue, out var code) && code is >= 0 and <= 6 && code == Math.Truncate(code)
            ? (HmiListDividerStyle)(int)code
            : ResolveStaticValue(styleProperty, context);
        var width = TryGetDirectTagSnapshot(field.ListDividerWidth, context, out var widthValue) && widthValue is not bool &&
            TryConvertPreviewValue<double>(widthValue, out var pixels) && pixels is >= 0 and <= int.MaxValue && pixels == Math.Truncate(pixels)
            ? (int)pixels
            : ResolveStaticValue(field.ListDividerWidth, context);
        var pattern = style switch
        {
            HmiListDividerStyle.Dash => new[] { 18, 6 },
            HmiListDividerStyle.Dot => new[] { 3, 3 },
            HmiListDividerStyle.DashDot => new[] { 9, 6, 3, 6 },
            HmiListDividerStyle.DashDotDot => new[] { 9, 3, 3, 3, 3, 3 },
            _ => null,
        };
        if (width <= 0 || (pattern is null && style is not (HmiListDividerStyle.Solid or HmiListDividerStyle.Hairline)) ||
            (!TryResolveTagSnapshotValue(field.ListDividerColor, context, allowTypeConversion: false, out var color) &&
             !context.EffectiveProperties.TryGetStaticValue(field, nameof(HmiSymbolicIOField.ListDividerColor), field.ListDividerColor, out color)))
            return null;

        var foreground = ToCss(color);
        if (pattern is null)
            return $"--hmi-list-divider: {ToCss(style == HmiListDividerStyle.Hairline ? 1 : width)}px solid {foreground};";

        var background = TryResolveTagSnapshotValue(field.ListDividerBackgroundColor, context, allowTypeConversion: false, out var backgroundColor) ||
            context.EffectiveProperties.TryGetStaticValue(field, nameof(HmiSymbolicIOField.ListDividerBackgroundColor),
                field.ListDividerBackgroundColor, out backgroundColor) ? ToCss(backgroundColor) : "transparent";
        var stops = new List<string>(pattern.Length);
        var start = 0;
        for (var index = 0; index < pattern.Length; index++)
        {
            var end = start + pattern[index];
            stops.Add($"{(index % 2 == 0 ? foreground : background)} {ToCss(start)}px {ToCss(end)}px");
            start = end;
        }
        return $"--hmi-list-divider: 1px solid {foreground};--hmi-list-divider-image: repeating-linear-gradient(90deg, {string.Join(", ", stops)}) 1 0 0;";
    }

    private static async ValueTask AppendSymbolicInputAsync(
        StringBuilder html,
        HmiSymbolicIOField symbolicIoField,
        IHmiProject? project,
        HmiScreenBase containingScreen,
        HmiHtmlConvertContext context,
        CancellationToken cancellationToken)
    {
        HmiColor? disabledForeground = null;
        if (!ResolveStaticValue(symbolicIoField.Enabled, context) && ResolveStaticValue(symbolicIoField.UseDisabledForegroundColor, context) &&
            context.EffectiveProperties.Resolve(symbolicIoField, nameof(HmiPaintedScreenItemBase.DisabledForegroundColor),
                symbolicIoField.DisabledForegroundColor) is { } disabledForegroundProperty)
        {
            disabledForeground = ResolveStaticValue(disabledForegroundProperty, context);
        }
        var textList = await ResolveSymbolicTextListAsync(symbolicIoField, project, containingScreen, context, cancellationToken).ConfigureAwait(false);
        var graphicListReference = ResolveTagSnapshotValue(symbolicIoField.GraphicListReference, context, allowTypeConversion: false);
        var graphicList = symbolicIoField.States.Count == 0 && textList is null && project is not null
            ? await ResolveProjectListAsync(graphicListReference, project,
                HmiProjectItemKind.GraphicList, project.GetGraphicListAsync, cancellationToken).ConfigureAwait(false)
            : null;
        IList<HmiState> rows = textList is not null ? CreateTextListStates(textList)
            : graphicList is not null ? CreateGraphicListStates(graphicList) : symbolicIoField.States;
        var triggerMode = (textList?.RangeType ?? graphicList?.RangeType) switch
        {
            HmiListRangeType.Binary => HmiStateTriggerMode.SingleSetBit,
            HmiListRangeType.Bit => HmiStateTriggerMode.LeastSignificantBit,
            HmiListRangeType.Decimal => HmiStateTriggerMode.Value,
            _ => ResolveStaticValue(symbolicIoField.StateTriggerMode, context)
        };
        var binaryList = triggerMode == HmiStateTriggerMode.SingleSetBit;
        var selectedValue = GetSymbolicStateValue(symbolicIoField, triggerMode, context);
        var selectedState = selectedValue is double valueSnapshot
            ? rows.FirstOrDefault(candidate => binaryList
                ? candidate.Value == valueSnapshot
                : MatchesStateValue(candidate, valueSnapshot))
            : null;
        if (!binaryList || textList is not null || graphicList is not null)
            selectedState ??= rows.FirstOrDefault(candidate => candidate.IsDefault);
        if (selectedState is null && symbolicIoField.UsePrecedingInlineState &&
            triggerMode == HmiStateTriggerMode.Value && selectedValue is double requestedValue &&
            textList is null && graphicList is null && string.IsNullOrEmpty(graphicListReference))
            selectedState = FindPrecedingInlineState(rows, requestedValue);
        var showMissingPicture = symbolicIoField.ShowMissingPicturePlaceholder && textList is null && graphicList is null &&
            symbolicIoField.GraphicListReference is not HmiTagProperty<string> &&
            string.IsNullOrWhiteSpace(graphicListReference) && (selectedState is not null || rows.Count == 0);
        var unmatchedCaption = selectedState is null && graphicList is null
            ? binaryList ? "***" : selectedValue.HasValue ? symbolicIoField.UnmatchedValueText : null
            : null;
        if (unmatchedCaption is null && graphicList is null)
            selectedState ??= rows.FirstOrDefault();
        var imageBlink = selectedState is not null && (graphicList is null && symbolicIoField.PictureFlashEnabled is { } flashEnabled
            ? ResolveTagSnapshotValue(flashEnabled, context)
            : selectedState.ImageBlink);
        if (selectedState is not null &&
            (selectedState.Image is not null || imageBlink && selectedState.AlternateImage is not null))
        {
            var imageUri = selectedState.Image is null
                ? null
                : await ResolveImageUriAsync(selectedState.Image, project, cancellationToken, context.Options.CultureLcid).ConfigureAwait(false);
            var alternateImageUri = selectedState.AlternateImage is null
                ? null
                : await ResolveImageUriAsync(selectedState.AlternateImage, project, cancellationToken, context.Options.CultureLcid).ConfigureAwait(false);
            var blinkAlternateImage = imageBlink && !string.IsNullOrWhiteSpace(alternateImageUri);
            var blinkAlternatePlaceholder = showMissingPicture && imageBlink && selectedState.AlternateImage is null &&
                !string.IsNullOrWhiteSpace(imageUri);
            var blinkRate = graphicList is null && symbolicIoField.PictureFlashRate is { } flashRate
                ? ResolveStaticValue(flashRate, context)
                : selectedState.ImageBlinkRate;
            var blinkDuration = GetBlinkDuration(blinkRate);
            var baseFlashStyle = $"animation: hmi-symbolic-base-flash {blinkDuration}s steps(1, end) infinite;";
            var alternateFlashStyle = $"animation: hmi-symbolic-alternate-flash {blinkDuration}s steps(1, end) infinite;";
            const string centeredPlaceholderStyle = "position: absolute; inset: 0; margin: auto;";
            var imageLayoutStyle = selectedState.ImageScaled == false
                ? "width: auto; height: auto; max-width: 100%; max-height: 100%; display: block;"
                : "width: 100%; height: 100%; object-fit: contain; display: block;";
            var imageStyle = imageLayoutStyle;
            if (blinkAlternateImage || blinkAlternatePlaceholder)
                imageStyle = AppendCssDeclaration(imageStyle, baseFlashStyle);
            var stateStyle = CreateSymbolicStateStyle(symbolicIoField, selectedState, disabledForeground, context);
            if (selectedState.ImageColorKey is null && selectedState.ImageBackgroundTransparent != true &&
                selectedState.ImageBackgroundColor is HmiColor imageBackgroundColor)
                stateStyle = AppendCssDeclaration(stateStyle, $"background-color: {ToCss(imageBackgroundColor)};");
            stateStyle = AppendCssDeclaration(stateStyle, "overflow: hidden;");

            html.Append("<div");
            AppendCommonAttributes(html, symbolicIoField, context, additionalStyle: stateStyle);
            AppendSymbolicPaletteAttributes(html, symbolicIoField, context);
            AppendAttribute(html, "class", "hmi-symbolic-image-state");
            AppendAttribute(html, "role", "status");
            AppendAttribute(html, "data-state-value", selectedState.Value is double stateValue ? ToCss(stateValue) : null);
            AppendAttribute(html, "data-image-name", selectedState.ImageName ?? selectedState.Image?.ImageName);
            AppendAttribute(html, "data-image-blink", imageBlink ? "true" : "false");
            AppendAttribute(html, "data-alternate-image-name", selectedState.AlternateImageName ?? selectedState.AlternateImage?.ImageName);
            AppendAttribute(html, "data-image-blink-rate", blinkRate?.ToString());
            html.Append('>');
            if (!string.IsNullOrWhiteSpace(imageUri))
            {
                html.Append("<img");
                AppendAttribute(html, "alt", selectedState.Name ?? selectedState.ImageName ?? selectedState.Image?.ImageName ?? symbolicIoField.Name);
                AppendAttribute(html, "class", "hmi-symbolic-image-base");
                var imageKey = selectedState.ImageColorKey is { } configuredKey
                    ? ResolvePictureColorKey(configuredKey, context)
                    : selectedState.ImageBackgroundTransparent == true ? selectedState.ImageBackgroundColor : null;
                AppendImageSource(html, imageUri, FormatImageColorKey(imageKey));
                AppendAttribute(html, "style", imageStyle);
                html.Append('>');
            }
            else if (showMissingPicture && blinkAlternateImage && selectedState.Image is null)
            {
                AppendSymbolicMissingPicture(html, AppendCssDeclaration(centeredPlaceholderStyle, baseFlashStyle));
            }
            if (blinkAlternateImage)
            {
                var alternateStyle = AppendCssDeclaration(imageLayoutStyle, "position: absolute; inset: 0;");
                alternateStyle = AppendCssDeclaration(alternateStyle, alternateFlashStyle);
                html.Append("<img");
                AppendAttribute(html, "alt", selectedState.Name ?? selectedState.AlternateImageName ?? selectedState.AlternateImage?.ImageName ?? symbolicIoField.Name);
                AppendAttribute(html, "class", "hmi-symbolic-image-alternate");
                var alternateKey = selectedState.AlternateImageColorKey is { } configuredKey
                    ? ResolvePictureColorKey(configuredKey, context)
                    : selectedState.AlternateImageBackgroundTransparent == true ? selectedState.AlternateImageBackgroundColor : null;
                AppendImageSource(html, alternateImageUri, FormatImageColorKey(alternateKey));
                AppendAttribute(html, "style", alternateStyle);
                html.Append('>');
            }
            else if (blinkAlternatePlaceholder)
            {
                AppendSymbolicMissingPicture(html, AppendCssDeclaration(centeredPlaceholderStyle, alternateFlashStyle));
            }
            if (selectedState.Text is not null)
            {
                html.Append("<span>");
                AppendMultilingualText(html, selectedState.Text, context);
                html.Append("</span>");
            }
            html.Append("</div>");
            return;
        }

        var textStateStyle = CreateSymbolicStateStyle(symbolicIoField, selectedState, disabledForeground, context) + CreateFontWritingModeStyle(symbolicIoField.Font, context);
        var readOnly = IsFieldReadOnly(symbolicIoField, ResolveFieldMode(symbolicIoField, context), context);
        if (readOnly && symbolicIoField.ShowDropDownButton?.GetStaticValue() == false)
        {
            html.Append("<div");
            AppendCommonAttributes(html, symbolicIoField, context, additionalStyle: textStateStyle + "display: flex; align-items: " +
                ToCss(symbolicIoField.VerticalAlignment is null ? HmiVerticalAlignment.Center : ResolveStaticValue(symbolicIoField.VerticalAlignment, context)) + "; justify-content: " +
                ToFlexCss(symbolicIoField.HorizontalAlignment is null ? HmiHorizontalAlignment.Center : ResolveStaticValue(symbolicIoField.HorizontalAlignment, context)) + "; white-space: pre-wrap; overflow: hidden;");
            AppendSymbolicPaletteAttributes(html, symbolicIoField, context);
            AppendAttribute(html, "role", "status");
            AppendAttribute(html, "data-state-value", selectedState?.Value is double readOnlyValue ? ToCss(readOnlyValue) : null);
            html.Append('>');
            if (unmatchedCaption is not null) html.Append(WebUtility.HtmlEncode(unmatchedCaption));
            else if (showMissingPicture) AppendSymbolicMissingPicture(html);
            else AppendMultilingualText(html, selectedState?.Text, context);
            html.Append("</div>");
            return;
        }
        if (readOnly)
        {
            html.Append("<input");
            AppendCommonAttributes(html, symbolicIoField, context, additionalStyle: textStateStyle);
            AppendSymbolicPaletteAttributes(html, symbolicIoField, context);
            AppendAttribute(html, "type", "text");
            AppendAttribute(html, "readonly", "readonly");
            AppendAttribute(html, "value", unmatchedCaption ?? selectedState?.Text?.GetDisplayText(context.CultureInfo) ?? string.Empty);
            AppendAttribute(html, "data-state-value", selectedState?.Value is double readOnlyValue ? ToCss(readOnlyValue) : null);
            if (!ResolveStaticValue(symbolicIoField.Enabled, context)) AppendAttribute(html, "disabled", "disabled");
            html.Append('>');
            return;
        }
        html.Append("<select");
        var dividerStyle = CreateSymbolicListDividerStyle(symbolicIoField, context);
        AppendCommonAttributes(html, symbolicIoField, context, additionalStyle: textStateStyle + dividerStyle);
        if (dividerStyle is not null)
            html.Append(" data-hmi-list-divider");
        AppendSymbolicPaletteAttributes(html, symbolicIoField, context);
        if (context.EffectiveProperties.TryGetStaticValue(symbolicIoField, nameof(HmiSymbolicIOField.ShowDropDownList),
                symbolicIoField.ShowDropDownList, out var showDropDownList) && !showDropDownList)
        {
            var visibleRows = TryGetDirectTagSnapshot(symbolicIoField.VisibleRowCount, context, out var snapshot) &&
                snapshot is not bool && TryConvertPreviewValue<double>(snapshot, out var count) &&
                count is >= 1 and <= int.MaxValue && count == Math.Truncate(count)
                ? (int)count
                : ResolveStaticValue(symbolicIoField.VisibleRowCount, context);
            AppendAttribute(html, "size", ToCss(Math.Max(2, visibleRows > 0 ? visibleRows : rows.Count)));
        }
        if (!ResolveStaticValue(symbolicIoField.Enabled, context))
            AppendAttribute(html, "disabled", "disabled");
        html.Append('>');
        if (unmatchedCaption is not null)
            html.Append("<option value=\"\" disabled=\"disabled\" selected=\"selected\">").Append(WebUtility.HtmlEncode(unmatchedCaption)).Append("</option>");
        var states = SortTextListStates(rows, ResolveTextListSort(symbolicIoField.TextListSort, context), context);
        foreach (var state in states)
        {
            var optionValue = state.Value;
            if (binaryList)
            {
                if (optionValue is not double index || index is not (>= 0 and <= 31) || index != Math.Truncate(index))
                    continue;
                optionValue = 1 << (int)index;
            }
            html.Append("<option");
            if (optionValue is double value)
                AppendAttribute(html, "value", ToCss(value));
            AppendAttribute(html, "style", CreateSymbolicOptionStyle(symbolicIoField, state, ReferenceEquals(state, selectedState), disabledForeground, context));
            if (ReferenceEquals(state, selectedState))
                AppendAttribute(html, "selected", "selected");
            html.Append('>');
            AppendMultilingualText(html, state.Text, context);
            html.Append("</option>");
        }
        html.Append("</select>");
    }

    private static async ValueTask<HmiTextList?> ResolveSymbolicTextListAsync(
        HmiSymbolicIOField field, IHmiProject? project, HmiScreenBase containingScreen, HmiHtmlConvertContext context, CancellationToken cancellationToken)
    {
        var savedReference = ResolveStaticValue(field.ResourceList, context);
        if (project is not null &&
            TryResolveTagSnapshotValue(field.ResourceList, context, allowTypeConversion: false, out var reference) &&
            !string.IsNullOrWhiteSpace(reference) && reference != savedReference &&
            await ResolveProjectTextListAsync(reference, project, containingScreen, cancellationToken)
                .ConfigureAwait(false) is { } previewList)
            return previewList;

        if (field.States.Count != 0)
            return null;
        if (field.TextList is { } attached)
            return attached;
        return project is null ? null : await ResolveProjectTextListAsync(savedReference, project, containingScreen, cancellationToken).ConfigureAwait(false);
    }

    private static ValueTask<HmiTextList?> ResolveProjectTextListAsync(string? reference, IHmiProject project,
        HmiScreenBase containingScreen, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(reference)) return new((HmiTextList?)null);
        return project is IHmiScopedTextListLookup scoped
            ? scoped.GetReferencedTextListAsync(containingScreen, reference, cancellationToken)
            : ResolveProjectListAsync(reference, project, HmiProjectItemKind.TextList, project.GetTextListAsync, cancellationToken);
    }

    private static async ValueTask<T?> ResolveProjectListAsync<T>(string? reference, IHmiProject project,
        HmiProjectItemKind kind, Func<string, CancellationToken, ValueTask<T?>> load, CancellationToken cancellationToken) where T : class
    {
        if (string.IsNullOrWhiteSpace(reference))
            return null;

        var exact = await load(reference, cancellationToken).ConfigureAwait(false);
        if (exact is not null)
            return exact;

        var items = await project.GetItemsAsync(cancellationToken).ConfigureAwait(false);
        var matches = items.Where(item => item.Kind == kind &&
                string.Equals(item.Name, reference, StringComparison.OrdinalIgnoreCase))
            .Select(item => item.Id).Distinct(StringComparer.Ordinal).Take(2).ToArray();
        return matches.Length == 1 && matches[0] != reference
            ? await load(matches[0], cancellationToken).ConfigureAwait(false)
            : null;
    }

    private static HmiState[] CreateTextListStates(HmiTextList list) => list.Entries.Select(entry => new HmiState
    {
        Name = entry.Name,
        Text = entry.Text,
        Value = list.RangeType == HmiListRangeType.Decimal && entry.EntryType == HmiTextListEntryType.To ? entry.To : entry.From,
        MaximumValue = list.RangeType == HmiListRangeType.Decimal && entry.EntryType == HmiTextListEntryType.Range ? entry.To : null,
        ValueComparison = list.RangeType == HmiListRangeType.Decimal ? entry.EntryType switch
        {
            HmiTextListEntryType.To => HmiStateValueComparison.LessThanOrEqual,
            HmiTextListEntryType.From => HmiStateValueComparison.GreaterThanOrEqual,
            _ => null
        } : null,
        IsDefault = entry.Default || (list.DefaultEntryReference is { } reference &&
            (reference.SourceId is not null ? entry.SourceId == reference.SourceId : reference.Name is not null && entry.Name == reference.Name))
    }).ToArray();

    private static HmiTextListSort ResolveTextListSort(HmiProperty<HmiTextListSort>? sort, HmiHtmlConvertContext context)
    {
        if (TryGetDirectTagSnapshot(sort, context, out var snapshot) &&
            TryConvertPreviewValue<double>(snapshot, out var mode) && mode is 0d or 1d or 2d)
            return (HmiTextListSort)mode;

        return ResolveStaticValue(sort, context);
    }

    private static IEnumerable<HmiState> SortTextListStates(IEnumerable<HmiState> rows, HmiTextListSort sort, HmiHtmlConvertContext context) => sort switch
    {
        HmiTextListSort.Value => rows.OrderBy(state => state.Value ?? double.PositiveInfinity),
        HmiTextListSort.Text => rows.OrderBy(state => state.Text?.GetDisplayText(context.CultureInfo) ?? string.Empty,
            StringComparer.Create(context.CultureInfo ?? CultureInfo.InvariantCulture, ignoreCase: false)),
        _ => rows
    };

    private static HmiState[] CreateGraphicListStates(HmiGraphicList list) => list.Entries.Select(entry => new HmiState
    {
        Name = entry.Name,
        Value = entry.From,
        MaximumValue = list.RangeType == HmiListRangeType.Decimal && entry.To >= entry.From ? entry.To : null,
        IsDefault = entry.Default,
        Image = entry.Image ?? CreateGraphicListImageReference(entry.ImageName),
        AlternateImage = entry.AlternateImage ?? CreateGraphicListImageReference(entry.AlternateImageName),
        ImageBlink = entry.ImageBlink,
        ImageBlinkRate = entry.ImageBlinkRate,
        ImageScaled = true
    }).ToArray();

    private static HmiImageSource? CreateGraphicListImageReference(string? name) =>
        string.IsNullOrWhiteSpace(name) ? null : new HmiImageSource { ImageId = name, ImageName = name };

    private static HmiColor? ResolvePictureColorKey(HmiPictureColorKey key, HmiHtmlConvertContext context) =>
        key.Color is not null && ResolveTagSnapshotValue(key.Enabled, context)
            ? ResolveTagSnapshotValue(key.Color, context, allowTypeConversion: false)
            : null;

    private static void AppendSymbolicMissingPicture(StringBuilder html, string? phaseStyle = null)
    {
        html.Append("<svg class=\"hmi-symbolic-missing-picture\" role=\"img\" aria-label=\"No picture configured\" " +
            "viewBox=\"0 0 24 24\" width=\"24\" height=\"24\"");
        const string fitStyle = "max-width: 100%; max-height: 100%;";
        AppendAttribute(html, "style", phaseStyle is null ? fitStyle : AppendCssDeclaration(fitStyle, phaseStyle));
        html.Append(" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\">" +
            "<rect x=\"2.5\" y=\"4.5\" width=\"19\" height=\"15\" rx=\"1\"/>" +
            "<circle cx=\"8\" cy=\"9\" r=\"1.5\"/><path d=\"M3 17l5-4 3 2 4-5 6 6\"/></svg>");
    }

    private static double? GetSymbolicStateValue(HmiSymbolicIOField field, HmiStateTriggerMode triggerMode, HmiHtmlConvertContext context)
    {
        if (field.Value is null)
            return null;

        var value = ResolveTagSnapshotValue(field.Value, context);
        if (triggerMode is not (HmiStateTriggerMode.LeastSignificantBit or HmiStateTriggerMode.SingleSetBit))
            return value;

        if (ToSelectionMask(value) is not uint mask)
            return null;

        if (triggerMode == HmiStateTriggerMode.SingleSetBit)
            return GetSingleSetBitIndex(mask);

        var bit = ResolveTagSnapshotValue(field.StateBitNumber, context);
        return bit is >= 0 and <= 31 ? (mask >> bit) & 1u : null;
    }

    private static uint? ToSelectionMask(double value) =>
        value is >= int.MinValue and <= uint.MaxValue && value == Math.Truncate(value)
            ? unchecked((uint)(long)value)
            : null;

    private static bool HasSingleSetBit(uint mask) => mask != 0 && (mask & (mask - 1)) == 0;

    private static int? GetSingleSetBitIndex(uint mask)
    {
        if (!HasSingleSetBit(mask))
            return null;

        var index = 0;
        while (mask > 1)
        {
            mask >>= 1;
            index++;
        }

        return index;
    }

    private static uint? ResolveSelectionMaskSnapshot(HmiProperty<uint>? property, HmiHtmlConvertContext context) =>
        TryGetDirectTagSnapshot(property, context, out var snapshot) && TryConvertPreviewValue<double>(snapshot, out var numericMask)
            ? ToSelectionMask(numericMask)
            : null;

    private static T? ResolveTagSnapshotValue<T>(HmiProperty<T>? property, HmiHtmlConvertContext context, bool allowTypeConversion = true)
    {
        return TryResolveTagSnapshotValue(property, context, allowTypeConversion, out var value)
            ? value
            : ResolveStaticValue(property, context);
    }

    private static bool TryResolveTagSnapshotValue<T>(HmiProperty<T>? property, HmiHtmlConvertContext context,
        bool allowTypeConversion, out T? converted)
    {
        converted = default;
        return TryGetDirectTagSnapshot(property, context, out var value) &&
            (allowTypeConversion || value is T) &&
            TryConvertPreviewValue(value, out converted);
    }

    private static bool TryGetDirectTagSnapshot<T>(HmiProperty<T>? property, HmiHtmlConvertContext context, out object? value)
    {
        value = null;
        return GetDirectTagName(property) is { } tagName && context.TryGetTagValue(tagName, out value);
    }

    private static string? GetDirectTagName<T>(HmiProperty<T>? property) =>
        property is HmiTagProperty<T> tag &&
        tag.BindingSettings is null or { UseIndirectAddressing: not true, ResourceList: null, ValueConverter: null }
            ? tag.BindingSettings?.TagName ?? tag.TagName : null;

    private static HmiState? FindPrecedingInlineState(IList<HmiState> rows, double value)
    {
        HmiState? lowest = null;
        HmiState? preceding = null;
        foreach (var row in rows)
        {
            if (row.Value is not double key || !IsFinite(key))
                continue;
            if (lowest is null || key < lowest.Value)
                lowest = row;
            if (key < value && (preceding is null || key > preceding.Value))
                preceding = row;
        }
        return preceding ?? lowest;
    }

    private static bool MatchesStateValue(HmiState state, double value)
    {
        if (state.Value is not double boundary)
            return false;
        return state.ValueComparison switch
        {
            HmiStateValueComparison.LessThan => value < boundary,
            HmiStateValueComparison.LessThanOrEqual => value <= boundary,
            HmiStateValueComparison.GreaterThan => value > boundary,
            HmiStateValueComparison.GreaterThanOrEqual => value >= boundary,
            _ => value >= boundary && value <= (state.MaximumValue ?? boundary)
        };
    }

    private static string? CreateFontWritingModeStyle(HmiFont? font, HmiHtmlConvertContext context)
    {
        var angle = font?.OrientationAngle is null ? 0 : ResolveStaticValue(font.OrientationAngle, context);
        angle = (angle % 360 + 360) % 360;
        return angle switch
        {
            90 => "writing-mode: sideways-lr;",
            270 => "writing-mode: sideways-rl;",
            _ => null
        };
    }

    private static string GetBlinkDuration(HmiBlinkRate? rate) => rate switch
    {
        HmiBlinkRate.Slow => "2",
        HmiBlinkRate.Fast => "0.5",
        _ => "1"
    };

    private static async ValueTask AppendToggleSwitchAsync(
        StringBuilder html,
        HmiToggleSwitch toggleSwitch,
        IHmiProject? project,
        HmiHtmlConvertContext context,
        CancellationToken cancellationToken)
    {
        var stateValue = ResolveStaticValue(toggleSwitch.State, context);
        var offState = toggleSwitch.States.FirstOrDefault();
        var onState = toggleSwitch.States.Skip(1).FirstOrDefault() ?? offState;
        var alternateProperty = context.EffectiveProperties.Resolve(toggleSwitch, nameof(HmiToggleSwitch.IsAlternateState), toggleSwitch.IsAlternateState);
        bool? alternateState = alternateProperty is null ? null : ResolveStaticValue(alternateProperty, context);
        var selectedState = alternateState.HasValue ? (alternateState.Value ? onState : offState)
            : toggleSwitch.States.FirstOrDefault(candidate => candidate.Value == stateValue) ?? offState;
        var text = ResolveStaticValue(toggleSwitch.Text, context) ?? offState?.Text;
        var alternateText = ResolveStaticValue(toggleSwitch.AlternateText, context) ?? onState?.Text;
        var image = ResolveStaticValue(toggleSwitch.Image, context) ?? offState?.Image;
        var alternateImage = ResolveStaticValue(toggleSwitch.AlternateImage, context) ?? onState?.Image;

        var toggleStyle = new StringBuilder(CreateStateStyle(selectedState));
        foreach (var role in new[] {
            (nameof(HmiToggleSwitch.HeaderForegroundColor), "--hmi-toggle-header-foreground", toggleSwitch.HeaderForegroundColor),
            (nameof(HmiToggleSwitch.OffBackgroundColor), "--hmi-toggle-off-background", toggleSwitch.OffBackgroundColor),
            (nameof(HmiToggleSwitch.OnBackgroundColor), "--hmi-toggle-on-background", toggleSwitch.OnBackgroundColor) })
            if (context.EffectiveProperties.TryGetStaticValue(toggleSwitch, role.Item1, role.Item3, out var color))
                toggleStyle.Append(role.Item2).Append(':').Append(ToCss(color)).Append(';');
        html.Append("<hmi-toggle-switch");
        AppendCommonAttributes(html, toggleSwitch, context, additionalStyle: toggleStyle.ToString());
        AppendStaticAttribute(html, "data-header-foreground-color", toggleSwitch.HeaderForegroundColor, context);
        AppendStaticAttribute(html, "data-off-background-color", toggleSwitch.OffBackgroundColor, context);
        AppendStaticAttribute(html, "data-on-background-color", toggleSwitch.OnBackgroundColor, context);
        AppendStaticAttribute(html, "mode", context.EffectiveProperties.Resolve(toggleSwitch, nameof(HmiToggleSwitch.Mode), toggleSwitch.Mode));
        AppendAttribute(html, "text", text?.GetDisplayText(context.CultureInfo));
        AppendAttribute(html, "alternate-text", alternateText?.GetDisplayText(context.CultureInfo));
        AppendAttribute(html, "image", await ResolveImageUriAsync(image, project, cancellationToken, context.Options.CultureLcid).ConfigureAwait(false));
        AppendAttribute(html, "alternate-image", await ResolveImageUriAsync(alternateImage, project, cancellationToken, context.Options.CultureLcid).ConfigureAwait(false));
        AppendBooleanAttribute(html, "checked", alternateState ?? (onState is not null && !ReferenceEquals(onState, offState) && ReferenceEquals(selectedState, onState)));
        AppendAttribute(html, "data-is-alternate-state", alternateState.HasValue ? (alternateState.Value ? "true" : "false") : null);
        AppendStaticAttribute(html, "header", toggleSwitch.Header);
        AppendTextAttribute(html, "header-text", toggleSwitch.HeaderText, context);
        html.Append("></hmi-toggle-switch>");
    }

    private static async ValueTask AppendSelectionGroupAsync(
        StringBuilder html,
        string elementName,
        HmiSelectionGroupBase selectionGroup,
        IHmiProject? project,
        HmiScreenBase containingScreen,
        HmiHtmlConvertContext context,
        CancellationToken cancellationToken)
    {
        var textRows = await ResolveSelectionGroupTextRowsAsync(selectionGroup, project, containingScreen, context, cancellationToken).ConfigureAwait(false);
        html.Append('<').Append(elementName);
        AppendCommonAttributes(html, selectionGroup, context);
        var surfaceBackground = context.EffectiveProperties.Resolve(selectionGroup,
            nameof(HmiPaintedScreenItemBase.BackgroundColor), selectionGroup.BackgroundColor);
        if (GetFillPattern(selectionGroup, context) == HmiFillPattern.Transparent)
            AppendAttribute(html, "surface-background-color", "transparent");
        else if (surfaceBackground?.StaticValue is HmiColor surfaceColor)
            AppendAttribute(html, "surface-background-color", ToCss(surfaceColor));
        AppendAttribute(html, "frame-border-style", GetBorderStyleCss(selectionGroup, context));
        if (ResolveColorFlash(context.EffectiveProperties.Resolve(selectionGroup, nameof(HmiPaintedScreenItemBase.BorderColor), selectionGroup.BorderColor), context) is { } borderBlink)
            AppendAttribute(html, "frame-border-flash-duration", borderBlink.Duration);
        if (ResolveColorFlash(context.EffectiveProperties.Resolve(selectionGroup, nameof(HmiPaintedScreenItemBase.ForegroundColor), selectionGroup.ForegroundColor), context) is { } foregroundBlink)
            AppendAttribute(html, "foreground-flash-duration", foregroundBlink.Duration);
        if (ResolveColorFlash(surfaceBackground, context) is { } backgroundBlink)
            AppendAttribute(html, "background-flash-duration", backgroundBlink.Duration);
        AppendStaticAttribute(html, "flat-indicators", selectionGroup.FlatIndicators);
        AppendStaticAttribute(html, "selected-index", selectionGroup.SelectedIndex);
        var selectedFields = selectionGroup switch
        {
            HmiCheckBoxGroup checkBox => checkBox.SelectedFields,
            HmiRadioButtonGroup radioBox => radioBox.SelectedFields,
            _ => null
        };
        var mask = ResolveSelectionMaskSnapshot(selectedFields, context) ?? selectedFields?.StaticValue;
        if (textRows.Length != 0 && mask is uint nativeMask)
        {
            // The component indexes displayed rows, while a linked list assigns explicit bit numbers.
            uint visibleMask = 0;
            if (selectionGroup is not HmiRadioButtonGroup || HasSingleSetBit(nativeMask))
                for (var index = 0; index < textRows.Length; index++)
                    if ((nativeMask & (1u << textRows[index].From)) != 0)
                        visibleMask |= 1u << index;
            mask = visibleMask;
        }
        AppendAttribute(html, "selected-fields", FormatAttributeValue(mask));
        var indicatorOnRight = selectionGroup switch
        {
            HmiCheckBoxGroup checkBox => checkBox.IndicatorOnRight,
            HmiRadioButtonGroup radioBox => radioBox.IndicatorOnRight,
            _ => null
        };
        if (indicatorOnRight is not null)
            AppendAttribute(html, "indicator-on-right", ResolveTagSnapshotValue(indicatorOnRight, context) ? "true" : "false");
        var drawInsideFrame = selectionGroup switch
        {
            HmiCheckBoxGroup checkBox => checkBox.DrawStrokeInsideFrame,
            HmiRadioButtonGroup radioBox => radioBox.DrawStrokeInsideFrame,
            _ => null
        };
        if (drawInsideFrame is not null)
            AppendAttribute(html, "draw-stroke-inside-frame", ResolveStaticValue(drawInsideFrame, context) ? "true" : "false");
        AppendStaticAttribute(html, "selection-item-height", selectionGroup.SelectionItemHeight);
        AppendStaticAttribute(html, "selection-background-color", selectionGroup.SelectionBackgroundColor);
        AppendStaticAttribute(html, "selection-foreground-color", selectionGroup.SelectionForegroundColor);
        AppendStaticAttribute(html, "selection-border-color", selectionGroup.SelectionBorderColor);
        AppendStaticAttribute(html, "selection-border-width", selectionGroup.SelectionBorderWidth);
        html.Append('>');

        if (textRows.Length != 0)
        {
            foreach (var row in textRows)
                AppendSelectionGroupCaption(html, row.Text, context);
        }
        else if (selectionGroup.Items.Count == 0)
        {
            foreach (var state in GetInlineSelectionRows(selectionGroup, context, maxCount: 64))
                AppendSelectionGroupCaption(html, state.Text, context);
        }
        else
        {
            foreach (var item in selectionGroup.Items)
                await AppendSelectionGroupItemAsync(html, item, project, context, cancellationToken).ConfigureAwait(false);
        }

        html.Append("</").Append(elementName).Append('>');
    }

    private static void AppendSelectionGroupCaption(StringBuilder html, HmiMultilingualText? text, HmiHtmlConvertContext context)
    {
        html.Append("<span slot=\"item\"");
        AppendAttribute(html, "text", text?.GetDisplayText(context.CultureInfo), preserveEmpty: true);
        html.Append("></span>");
    }

    private static async ValueTask<HmiTextListEntry[]> ResolveSelectionGroupTextRowsAsync(
        HmiSelectionGroupBase selectionGroup, IHmiProject? project, HmiScreenBase containingScreen, HmiHtmlConvertContext context, CancellationToken cancellationToken)
    {
        var list = await ResolveSelectionTextListAsync(selectionGroup, project, containingScreen, context, cancellationToken).ConfigureAwait(false);
        var limit = list?.RangeType switch
        {
            HmiListRangeType.Binary => 32,
            HmiListRangeType.Bit => 2,
            _ => 0
        };
        if (list is null || limit == 0)
            return [];

        return list.Entries.Where(entry => entry.From >= 0 && entry.From < limit && !entry.Default &&
                entry.EntryType is null or HmiTextListEntryType.SingleValue)
            .GroupBy(entry => entry.From).OrderBy(group => group.Key).Select(group => group.First()).ToArray();
    }

    private static async ValueTask<HmiTextList?> ResolveSelectionTextListAsync(HmiSelectionGroupBase selectionGroup,
        IHmiProject? project, HmiScreenBase containingScreen, HmiHtmlConvertContext context, CancellationToken cancellationToken)
    {
        if (project is null || selectionGroup.TextListReference is null)
            return null;
        var reference = ResolveTagSnapshotValue(selectionGroup.TextListReference, context, allowTypeConversion: false);
        return await ResolveProjectTextListAsync(reference, project, containingScreen, cancellationToken).ConfigureAwait(false);
    }

    private static async ValueTask AppendSelectionListAsync(StringBuilder html, HmiSelectionGroupBase selectionGroup,
        IHmiProject? project, HmiScreenBase containingScreen, HmiHtmlConvertContext context, CancellationToken cancellationToken)
    {
        var list = await ResolveSelectionTextListAsync(selectionGroup, project, containingScreen, context, cancellationToken).ConfigureAwait(false);
        var binaryList = list?.RangeType == HmiListRangeType.Binary;
        var linkedRows = list is null ? [] : CreateTextListStates(list);
        if (list?.RangeType is HmiListRangeType.Binary or HmiListRangeType.Bit)
        {
            var lastIndex = binaryList ? 31 : 1;
            linkedRows = linkedRows.Where(state => state.Value >= 0 && state.Value <= lastIndex).ToArray();
        }
        var hasLinkedRows = linkedRows.Length != 0;
        uint? selectedFields = !hasLinkedRows && selectionGroup is HmiListBox { SelectedFields: not null } listBox
            ? ResolveSelectionMaskSnapshot(listBox.SelectedFields, context) ?? ResolveStaticValue(listBox.SelectedFields, context) : null;
        double? selectedValue = selectionGroup.Indicator is not null
            ? ResolveStaticValue(selectionGroup.Indicator, context)
            : selectionGroup.Value is null ? null : ResolveStaticValue(selectionGroup.Value, context);
        var selectedIndex = selectionGroup.SelectedIndex is null
            ? -1
            : ResolveStaticValue(selectionGroup.SelectedIndex, context);
        IList<HmiState> rows;
        HmiState? selectedState;
        if (hasLinkedRows)
        {
            var output = ResolveFiniteTagSnapshotNumber(selectionGroup.TextListOutputValue, context);
            double? matchValue = binaryList
                ? GetSingleSetBitIndex(ToSelectionMask(output).GetValueOrDefault())
                : output;
            selectedState = linkedRows.FirstOrDefault(state => matchValue is double match && MatchesStateValue(state, match))
                ?? linkedRows.FirstOrDefault(state => state.IsDefault);
            rows = SortTextListStates(linkedRows, ResolveTextListSort(selectionGroup.TextListSort, context), context).ToArray();
        }
        else
        {
            rows = GetInlineSelectionRows(selectionGroup, context, maxCount: 32000);
            if (selectedFields is null && selectionGroup.SelectedRowNumber is { } rowNumber)
            {
                var row = ResolveFiniteTagSnapshotNumber(rowNumber, context);
                if (row >= 1 && row <= rows.Count && row == Math.Truncate(row))
                    selectedIndex = (int)row - 1;
            }
            selectedState = rows.FirstOrDefault(candidate => selectedValue is not null && candidate.Value == selectedValue)
                ?? (selectedIndex >= 0 && selectedIndex < rows.Count ? rows[selectedIndex] : null)
                ?? rows.FirstOrDefault();
        }

        html.Append("<select");
        AppendCommonAttributes(html, selectionGroup, context, additionalStyle: selectedFields is null ? CreateStateStyle(selectedState) : null);
        if (selectionGroup is HmiListBox)
            AppendAttribute(html, "size", "2");
        if (selectedFields is not null)
            AppendAttribute(html, "multiple", "multiple");
        if (!ResolveStaticValue(selectionGroup.Enabled, context))
            AppendAttribute(html, "disabled", "disabled");
        html.Append('>');
        if (hasLinkedRows && selectedState is null)
            html.Append("<option value=\"\" disabled=\"disabled\" hidden=\"hidden\" selected=\"selected\"></option>");
        for (var index = 0; index < rows.Count; index++)
        {
            var state = rows[index];
            html.Append("<option");
            if (state.Value is double value)
                AppendAttribute(html, "value", ToCss(hasLinkedRows && binaryList ? 1u << (int)value : value));
            AppendAttribute(html, "style", CreateStateStyle(state));
            AppendAttribute(html, "data-image-name", state.ImageName ?? state.Image?.ImageName);
            if (selectedFields is uint mask ? index < 32 && (mask & (1u << index)) != 0 : ReferenceEquals(state, selectedState))
                AppendAttribute(html, "selected", "selected");
            html.Append('>');
            AppendMultilingualText(html, state.Text, context);
            html.Append("</option>");
        }
        html.Append("</select>");
    }

    private static IList<HmiState> GetInlineSelectionRows(HmiSelectionGroupBase selectionGroup, HmiHtmlConvertContext context, int maxCount)
    {
        var states = selectionGroup.States;
        if (!TryGetDirectTagSnapshot(selectionGroup.ConfiguredStateCount, context, out var snapshot) ||
            snapshot is bool || !TryConvertPreviewValue<double>(snapshot, out var count) ||
            !(count >= 1 && count <= maxCount) || count != Math.Truncate(count) || count == states.Count)
            return states;

        return Enumerable.Range(0, (int)count)
            .Select(index => index < states.Count ? states[index] : new HmiState { Value = index }).ToArray();
    }

    private static async ValueTask AppendSelectionGroupItemAsync(
        StringBuilder html,
        HmiSelectionGroupItem item,
        IHmiProject? project,
        HmiHtmlConvertContext context,
        CancellationToken cancellationToken)
    {
        html.Append("<span slot=\"item\"");
        AppendAttribute(html, "text", item.Text);
        AppendAttribute(html, "image", await ResolveImageUriAsync(item.Image, project, cancellationToken, context.Options.CultureLcid).ConfigureAwait(false));
        AppendAttribute(html, "image-name", item.ImageName ?? item.Image?.ImageName);
        html.Append("></span>");
    }

    private static void AppendTextBox(StringBuilder html, HmiTextBox item, HmiHtmlConvertContext context)
    {
        html.Append("<textarea");
        var resize = ResolveStaticValue(item.Resizable, context) ? "both" : "none";
        AppendCommonAttributes(html, item, context,
            additionalStyle: $"overflow: auto;resize: {resize};" + CreateTextOrientationStyle(item, context) + CreateTextWrappingStyle(GetTextLayoutProperties(item, context).Wrapping));
        var wrapping = GetTextLayoutProperties(item, context).Wrapping;
        if (TryGetStaticValue(wrapping, out var wrappingMode) && wrappingMode is 0 or 1)
            AppendAttribute(html, "wrap", wrappingMode == 0 ? "off" : "soft");
        if (!ResolveStaticValue(item.Enabled, context))
            AppendAttribute(html, "disabled", "disabled");
        if (ResolveStaticValue(item.ReadOnly, context))
            AppendAttribute(html, "readonly", "readonly");
        if (item.FieldLength is not null && ResolveStaticValue(item.FieldLength, context) is > 0 and var length)
            AppendAttribute(html, "maxlength", length.ToString(CultureInfo.InvariantCulture));
        html.Append('>');
        var text = ResolveStaticValue(item.Text, context)?.GetText(context.CultureInfo) ?? "";
        // HTML removes one initial line feed from textarea content.
        if (text.Length > 0 && (text[0] == '\n' || text[0] == '\r'))
            html.Append('\n');
        html.Append(WebUtility.HtmlEncode(text));
        html.Append("</textarea>");
    }

    private static void AppendTextBlock(StringBuilder html, HmiScreenItemBase item, HmiProperty<HmiMultilingualText>? text, HmiHtmlConvertContext context)
    {
        var orientation = CreateTextOrientationStyle(item, context);
        var caption = ResolveStaticValue(text, context);
        var layout = GetTextLayoutProperties(item, context);
        var plainText = caption?.GetText(context.CultureInfo);
        var fit = item is HmiText && item.SourceFormat == "TIA WinCC Advanced/Professional"
            && orientation is null && !(TryGetStaticValue(layout.Wrapping, out var wrapping) && wrapping == 1)
            && !TryGetStaticValue(layout.Trimming, out _)
            && !string.IsNullOrEmpty(plainText) && plainText.IndexOfAny(['\r', '\n']) < 0
            && string.IsNullOrEmpty(caption?.GetFormattedText(context.CultureInfo));
        html.Append("<div");
        AppendCommonAttributes(html, item, context, additionalStyle: "overflow: hidden;" + orientation);
        html.Append(">");
        if (fit)
            html.Append("<hmi-fit-text data-hmi-text-content style=\"display:block;min-inline-size:0;max-inline-size:100%;overflow:hidden;white-space:pre;\">")
                .Append(WebUtility.HtmlEncode(plainText)).Append("</hmi-fit-text>");
        else
            AppendFormattedText(html, item, caption, context);
        html.Append("</div>");
    }

    private static (HmiProperty<int>? Wrapping, HmiProperty<int>? Trimming) GetTextLayoutProperties(HmiScreenItemBase item, HmiHtmlConvertContext context)
    {
        var wrapping = item is HmiText text ? text.TextWrapping : (item as HmiWidgetBase)?.TextWrapping;
        var trimming = item is HmiText shape ? shape.TextTrimming : (item as HmiWidgetBase)?.TextTrimming;
        return (context.EffectiveProperties.Resolve(item, "TextWrapping", wrapping), context.EffectiveProperties.Resolve(item, "TextTrimming", trimming));
    }

    private static string CreateTextWrappingStyle(HmiProperty<int>? wrapping)
    {
        if (!TryGetStaticValue(wrapping, out var mode)) return string.Empty;
        return mode == 0 ? "white-space: pre;overflow-wrap: normal;word-break: normal;"
            : mode == 1 ? "white-space: pre-wrap;overflow-wrap: normal;word-break: normal;" : string.Empty;
    }

    private static void AppendFormattedText(StringBuilder html, HmiScreenItemBase item, HmiMultilingualText? text, HmiHtmlConvertContext context)
    {
        var properties = GetTextLayoutProperties(item, context);
        var style = CreateTextWrappingStyle(properties.Wrapping);
        if (style.Length == 0 && item is HmiButton && text?.GetText(context.CultureInfo)?.IndexOfAny(['\r', '\n']) >= 0) style = "white-space: pre-line;";
        if (TryGetStaticValue(properties.Trimming, out var trimming))
        {
            if (trimming == 0) style += "text-overflow: clip;";
            // CSS ellipsis is reliable for a configured non-wrapping line. Wrapped ellipsis needs separate layout handling.
            else if (trimming == 1 && TryGetStaticValue(properties.Wrapping, out var wrapping) && wrapping == 0)
                style += "text-overflow: ellipsis;";
        }
        if (style.Length > 0)
            html.Append("<span data-hmi-text-content style=\"display: block;min-inline-size: 0;max-inline-size: 100%;overflow: hidden;").Append(style).Append("\">");
        AppendMultilingualText(html, text, context);
        if (style.Length > 0) html.Append("</span>");
    }

    private static string? CreateTextOrientationStyle(HmiScreenItemBase item, HmiHtmlConvertContext context)
    {
        if (item is not HmiText text || text.Font?.OrientationAngle is null)
            return null;
        var angle = ResolveStaticValue(text.Font.OrientationAngle, context);
        angle = (angle % 360 + 360) % 360;
        if (angle is not (90 or 270))
            return null;
        var horizontal = context.EffectiveProperties.Resolve(text, "HorizontalAlignment", text.HorizontalAlignment)?.StaticValue ?? HmiHorizontalAlignment.Left;
        var vertical = context.EffectiveProperties.Resolve(text, "VerticalAlignment", text.VerticalAlignment)?.StaticValue ?? HmiVerticalAlignment.Top;
        var cross = horizontal switch
        {
            HmiHorizontalAlignment.Left => angle == 90 ? "flex-start" : "flex-end",
            HmiHorizontalAlignment.Right => angle == 90 ? "flex-end" : "flex-start",
            HmiHorizontalAlignment.Stretch => "stretch",
            _ => "center"
        };
        var main = vertical switch
        {
            HmiVerticalAlignment.Top => angle == 90 ? "flex-end" : "flex-start",
            HmiVerticalAlignment.Bottom => angle == 90 ? "flex-start" : "flex-end",
            _ => "center"
        };
        return $"writing-mode: {(angle == 90 ? "sideways-lr" : "sideways-rl")};display: flex;text-align: start;justify-content: {main};align-items: {cross};";
    }

    private static void AppendRectangle(StringBuilder html, HmiRectangle rectangle, HmiHtmlConvertContext context)
    {
        html.Append("<div");
        AppendAttribute(html, "id", rectangle.Name);
        AppendRuntimeKey(html, rectangle, context);
        AppendTextAttribute(html, "title", rectangle.ToolTipText, context);
        AppendStaticAttribute(html, "tabindex", rectangle.TabIndex, context);
        AppendAttribute(html, "data-hmi-security-code", rectangle.SecurityCode);
        AppendDisabledAttribute(html, rectangle, context);
        html.Append(" style=\"position: absolute;");
        AppendPosition(html, rectangle, context);
        AppendDisabledStyle(html, rectangle, context);
        AppendOpacity(html, rectangle, context);
        AppendDesignShadow(html, rectangle, context);
        AppendStyle(html, rectangle, context);
        AppendFillAnimationStyle(html, rectangle, context);
        AppendRectangleRadius(html, rectangle, context);
        if (rectangle.BorderColor == null && rectangle.BorderWidth == null && rectangle.LineColor == null && rectangle.LineWidth == null)
            html.Append("border: 1px solid #000000;");
        AppendItemTransform(html, rectangle, context);
        html.Append("\"");
        html.Append(">");
        html.Append("</div>");
    }

    // Eight rows, MSB first. Zero bits paint the pattern color, one bits reveal the configured background.
    private static string? BitmapMarks(HmiPaintedScreenItemBase item, HmiFillPattern pattern, string color)
    {
        var rows = item.BitmapPatternRows?.StaticValue;
        if (pattern != HmiFillPattern.Dots || item is HmiBar || rows is not { Length: 16 } || !rows.All(Uri.IsHexDigit))
            return null;
        var path = new StringBuilder();
        for (var y = 0; y < 8; y++)
        {
            var row = Convert.ToByte(rows.Substring(y * 2, 2), 16);
            for (var x = 0; x < 8; x++)
                if ((row & (128 >> x)) == 0) path.Append($"M{x} {y}h1v1h-1Z");
        }
        return $"<path shape-rendering=\"crispEdges\" fill=\"{color}\" d=\"{path}\"/>";
    }

    private static void AppendFillPatternStyle(StringBuilder html, HmiPaintedScreenItemBase item, HmiHtmlConvertContext context, double surfaceOpacity = 1d)
    {
        var pattern = GetFillPattern(item, context);
        if (pattern is null)
            return;
        var color = GetPatternColor(item, context);
        var bitmap = BitmapMarks(item, pattern.Value, WithSurfaceOpacity(ToCss(color), surfaceOpacity));
        if (bitmap != null)
        {
            var svg = $"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"8\" height=\"8\">{bitmap}</svg>";
            var x = -item.X.GetStaticValueOrDefault() - context.PositionOffsetX;
            var y = -item.Y.GetStaticValueOrDefault() - context.PositionOffsetY;
            html.Append($"background-image: url(data:image/svg+xml,{Uri.EscapeDataString(svg)});")
                .Append($"background-size: 8px 8px;background-origin: border-box;background-position: {ToCss(x)}px {ToCss(y)}px;");
            return;
        }
        AppendFillPatternStyle(html, pattern.Value, color, surfaceOpacity);
    }

    private static void AppendFillPatternStyle(StringBuilder html, HmiFillPattern pattern, HmiColor patternColor, double surfaceOpacity = 1d)
    {
        if (pattern == HmiFillPattern.Solid || pattern.ToString().StartsWith("Gradient", StringComparison.Ordinal))
            return;
        if (pattern == HmiFillPattern.Transparent)
        {
            html.Append("background-color: transparent;");
            return;
        }

        var color = WithSurfaceOpacity(ToCss(patternColor), surfaceOpacity);
        var image = pattern switch
        {
            HmiFillPattern.Checkers => $"conic-gradient({color} 25%, transparent 0 50%, {color} 0 75%, transparent 0)",
            HmiFillPattern.CheckersFiner => $"conic-gradient({color} 25%, transparent 0 50%, {color} 0 75%, transparent 0)",
            HmiFillPattern.Horizontal => $"repeating-linear-gradient(to bottom, {color} 0 1px, transparent 1px 6px)",
            HmiFillPattern.WideHorizontal => $"repeating-linear-gradient(to bottom, {color} 0 2px, transparent 2px 6px)",
            HmiFillPattern.Vertical => $"repeating-linear-gradient(to right, {color} 0 1px, transparent 1px 6px)",
            HmiFillPattern.WideVertical => $"repeating-linear-gradient(to right, {color} 0 2px, transparent 2px 6px)",
            HmiFillPattern.BackwardDiagonal or HmiFillPattern.DiagonalLeftToRight or HmiFillPattern.Diagonal => $"repeating-linear-gradient(135deg, {color} 0 1px, transparent 1px 6px)",
            HmiFillPattern.WideDiagonalLeftToRight => $"repeating-linear-gradient(135deg, {color} 0 2px, transparent 2px 6px)",
            HmiFillPattern.ForwardDiagonal or HmiFillPattern.DiagonalRightToLeft => $"repeating-linear-gradient(45deg, {color} 0 1px, transparent 1px 6px)",
            HmiFillPattern.WideDiagonalRightToLeft => $"repeating-linear-gradient(45deg, {color} 0 2px, transparent 2px 6px)",
            HmiFillPattern.DiagonalCross or HmiFillPattern.DiagonalCrossFiner or HmiFillPattern.DiagonalCrossBold =>
                $"repeating-linear-gradient(45deg, {color} 0 1px, transparent 1px 6px), repeating-linear-gradient(135deg, {color} 0 1px, transparent 1px 6px)",
            HmiFillPattern.Bricks or HmiFillPattern.BricksDiagonal =>
                $"linear-gradient({color} 1px, transparent 1px), linear-gradient(90deg, {color} 1px, transparent 1px)",
            HmiFillPattern.HorizontalDifferentLines => $"repeating-linear-gradient(to bottom, {color} 0 1px, transparent 1px 4px, {color} 4px 6px, transparent 6px 10px)",
            HmiFillPattern.Cross or HmiFillPattern.SmallBoxes or HmiFillPattern.MediumBoxes or HmiFillPattern.LargeBoxes =>
                $"linear-gradient({color} 1px, transparent 1px), linear-gradient(90deg, {color} 1px, transparent 1px)",
            HmiFillPattern.Ovals => $"radial-gradient(ellipse at center, transparent 0 35%, {color} 36% 45%, transparent 46%)",
            HmiFillPattern.Diamonds => $"linear-gradient(45deg, transparent 42%, {color} 43% 57%, transparent 58%), linear-gradient(-45deg, transparent 42%, {color} 43% 57%, transparent 58%)",
            HmiFillPattern.Scales => $"radial-gradient(ellipse at 50% 0%, transparent 0 45%, {color} 46% 52%, transparent 53%)",
            HmiFillPattern.Waves => $"radial-gradient(ellipse at 50% 100%, transparent 0 42%, {color} 43% 50%, transparent 51%)",
            _ => $"radial-gradient(circle, {color} 0 1px, transparent 1px)"
        };
        html.Append("background-image: ").Append(image).Append(';');
        var size = pattern switch
        {
            HmiFillPattern.CheckersFiner or HmiFillPattern.DiagonalCrossFiner or HmiFillPattern.SmallBoxes => "4px 4px",
            HmiFillPattern.LargeBoxes or HmiFillPattern.Ovals or HmiFillPattern.Scales or HmiFillPattern.Waves => "12px 12px",
            _ => "8px 8px"
        };
        html.Append("background-size: ").Append(size).Append(';');
    }

    private readonly struct ColorGradient
    {
        public ColorGradient(HmiGradientDirection direction, IReadOnlyList<(HmiColor Color, double Offset)> stops)
        {
            Direction = direction;
            Stops = stops;
        }

        public HmiGradientDirection Direction { get; }

        public IReadOnlyList<(HmiColor Color, double Offset)> Stops { get; }
    }

    private static ColorGradient? GetColorGradient(HmiPaintedScreenItemBase item)
    {
        return item switch
        {
            HmiShapeBase shape => CreateColorGradient(
                shape.BackgroundColor, shape.FirstGradientColor, shape.FirstGradientOffset,
                shape.MiddleGradientColor, shape.SecondGradientColor, shape.SecondGradientOffset,
                shape.UseFirstGradient, shape.UseSecondGradient, shape.GradientDirection) ?? CreateUnifiedColorGradient(shape.FillPattern, shape.BackgroundColor, shape.AlternateBackgroundColor),
            HmiWidgetBase widget => CreateColorGradient(
                widget.BackgroundColor, widget.FirstGradientColor, widget.FirstGradientOffset,
                widget.MiddleGradientColor, widget.SecondGradientColor, widget.SecondGradientOffset,
                widget.UseFirstGradient, widget.UseSecondGradient, widget.GradientDirection) ?? CreateUnifiedColorGradient(widget.FillPattern, widget.BackgroundColor, widget.AlternateBackgroundColor),
            HmiWindowBase window => CreateColorGradient(
                window.BackgroundColor, window.FirstGradientColor, window.FirstGradientOffset,
                window.MiddleGradientColor, window.SecondGradientColor, window.SecondGradientOffset,
                window.UseFirstGradient, window.UseSecondGradient, window.GradientDirection) ?? CreateUnifiedColorGradient(window.FillPattern, window.BackgroundColor, window.AlternateBackgroundColor),
            _ => null
        };
    }

    private static ColorGradient? GetColorGradient(HmiScreenBase screen) => CreateColorGradient(
        screen.BackgroundColor, screen.FirstGradientColor, screen.FirstGradientOffset,
        screen.MiddleGradientColor, screen.SecondGradientColor, screen.SecondGradientOffset,
        screen.UseFirstGradient, screen.UseSecondGradient, screen.GradientDirection) ?? CreateUnifiedColorGradient(screen.FillPattern, screen.BackgroundColor, screen.AlternateBackgroundColor);

    private static ColorGradient? CreateUnifiedColorGradient(HmiProperty<HmiFillPattern>? pattern, HmiProperty<HmiColor>? first, HmiProperty<HmiColor>? second)
    {
        HmiGradientDirection? direction = pattern?.StaticValue switch {
            HmiFillPattern.GradientHorizontal => HmiGradientDirection.HorizontalFromLeft,
            HmiFillPattern.GradientVertical => HmiGradientDirection.VerticalFromTop,
            HmiFillPattern.GradientForwardDiagonal => HmiGradientDirection.DiagonalUp,
            HmiFillPattern.GradientBackwardDiagonal => HmiGradientDirection.DiagonalDown,
            _ => null };
        return direction.HasValue && first?.StaticValue is HmiColor start && second?.StaticValue is HmiColor end
            ? new ColorGradient(direction.Value, new[] { (start, 0d), (end, 100d) }) : null;
    }

    private static ColorGradient? CreateColorGradient(
        HmiProperty<HmiColor>? backgroundColor,
        HmiProperty<HmiColor>? firstColor,
        HmiProperty<double>? firstOffset,
        HmiProperty<HmiColor>? middleColor,
        HmiProperty<HmiColor>? secondColor,
        HmiProperty<double>? secondOffset,
        HmiProperty<bool>? useFirst,
        HmiProperty<bool>? useSecond,
        HmiProperty<HmiGradientDirection>? direction)
    {
        var firstEnabled = useFirst.GetStaticValueOrDefault() && firstColor is not null;
        var secondEnabled = useSecond.GetStaticValueOrDefault() && secondColor is not null;
        if (!firstEnabled && !secondEnabled)
            return null;

        var middle = middleColor?.StaticValue
            ?? backgroundColor?.StaticValue
            ?? firstColor?.StaticValue
            ?? secondColor?.StaticValue;
        if (middle is null)
            return null;

        var firstStop = Clamp(firstOffset.GetStaticValueOrDefault(50d), 0d, 100d);
        var secondStop = Clamp(secondOffset.GetStaticValueOrDefault(50d), 0d, 100d);
        var stops = new List<(HmiColor Color, double Offset)>();
        if (firstEnabled)
            stops.Add((firstColor!.StaticValue, 0d));
        else
            stops.Add((middle.Value, 0d));

        if (firstEnabled && secondEnabled)
        {
            stops.Add((middle.Value, Math.Min(firstStop, secondStop)));
            stops.Add((middle.Value, Math.Max(firstStop, secondStop)));
        }
        else
        {
            stops.Add((middle.Value, firstEnabled ? firstStop : secondStop));
        }

        stops.Add((secondEnabled ? secondColor!.StaticValue : middle.Value, 100d));
        return new ColorGradient(direction?.StaticValue ?? HmiGradientDirection.HorizontalFromLeft, stops);
    }

    private static void AppendColorGradientStyle(StringBuilder html, ColorGradient? gradient, string property = "background-image", double surfaceOpacity = 1d)
    {
        if (gradient is not { } value)
            return;

        html.Append(property).Append(": linear-gradient(").Append(ToCss(value.Direction));
        foreach (var (color, offset) in value.Stops)
            html.Append(", ").Append(WithSurfaceOpacity(ToCss(color), surfaceOpacity)).Append(' ').Append(ToCss(offset)).Append('%');
        html.Append(");");
        if (property == "background-image")
            html.Append("background-size: 100% 100%;background-repeat: no-repeat;");
    }

    private static void AppendFillAnimationStyle(StringBuilder html, HmiShapeBase item, HmiHtmlConvertContext context)
    {
        if (GetFillPattern(item, context) == HmiFillPattern.Transparent ||
            !TryGetFillPercentage(item.FillAnimation, context, out var percentage) || GetFillColor(item, context) is not HmiColor fillColor)
            return;

        var direction = ResolveFillAnimationDirection(item.FillAnimation, context) switch
        {
            HmiFillDirection.Up => "to top",
            HmiFillDirection.Down => "to bottom",
            HmiFillDirection.Left => "to left",
            _ => "to right"
        };
        var color = ResolveColorFlash(GetFillColorProperty(item, context), context) is { } blink
            ? $"var(--hmi-level-fill-color, {ToCss(blink.Primary)})"
            : ToCss(fillColor);
        html.Append("background-color: transparent;");
        html.Append("background-image: linear-gradient(")
            .Append(direction).Append(", ")
            .Append(color).Append(" 0%, ")
            .Append(color).Append(' ').Append(ToCss(percentage)).Append("%, transparent ")
            .Append(ToCss(percentage)).Append("%, transparent 100%);");
    }

    private static void AppendRectangleRadius(StringBuilder html, HmiRectangle rectangle, HmiHtmlConvertContext context)
    {
        if (rectangle.CornerRadius is null && rectangle.TopLeftRadius is null && rectangle.TopRightRadius is null &&
            rectangle.BottomRightRadius is null && rectangle.BottomLeftRadius is null)
            return;

        var uniform = rectangle.CornerRadius is null
            ? 0d
            : Math.Max(0d, ResolveStaticValue(rectangle.CornerRadius, context));
        var fallback = (x: uniform, y: uniform);
        var topLeft = rectangle.TopLeftRadius is null ? fallback : ResolveStaticValue(rectangle.TopLeftRadius, context);
        var topRight = rectangle.TopRightRadius is null ? fallback : ResolveStaticValue(rectangle.TopRightRadius, context);
        var bottomRight = rectangle.BottomRightRadius is null ? fallback : ResolveStaticValue(rectangle.BottomRightRadius, context);
        var bottomLeft = rectangle.BottomLeftRadius is null ? fallback : ResolveStaticValue(rectangle.BottomLeftRadius, context);

        html.Append("border-radius: ")
            .Append(ToCss(Math.Max(0d, topLeft.x))).Append("px ")
            .Append(ToCss(Math.Max(0d, topRight.x))).Append("px ")
            .Append(ToCss(Math.Max(0d, bottomRight.x))).Append("px ")
            .Append(ToCss(Math.Max(0d, bottomLeft.x))).Append("px / ")
            .Append(ToCss(Math.Max(0d, topLeft.y))).Append("px ")
            .Append(ToCss(Math.Max(0d, topRight.y))).Append("px ")
            .Append(ToCss(Math.Max(0d, bottomRight.y))).Append("px ")
            .Append(ToCss(Math.Max(0d, bottomLeft.y))).Append("px;");
    }

    private static async ValueTask AppendGraphicViewAsync(
        StringBuilder html,
        HmiGraphicView graphicView,
        IHmiProject? project,
        HmiHtmlConvertContext context,
        CancellationToken cancellationToken)
    {
        var image = graphicView.Image.GetStaticValue();
        var imageUri = await ResolveImageUriAsync(image, project, cancellationToken, context.Options.CultureLcid).ConfigureAwait(false);
        if (string.IsNullOrWhiteSpace(imageUri))
            imageUri = ResolveMetafileDataUri(graphicView.Source.GetStaticValue() ?? string.Empty) ?? graphicView.Source.GetStaticValue();

        AppendImage(html, graphicView, imageUri, context);
    }

    private static void AppendImage(StringBuilder html, HmiScreenItemBase item, string? uri, HmiHtmlConvertContext context)
    {
        if (string.IsNullOrWhiteSpace(uri))
        {
            AppendDiv(html, item, null, null, context);
            return;
        }

        var imageUri = uri!;
        if (item is HmiGraphicView { ImageOverflowPadding: { } padding } overflowingGraphic)
        {
            static double Extent(double value) => IsFinite(value) ? Math.Max(0, value) : 0;
            var left = Extent(ResolveStaticValue(padding.Left, context));
            var top = Extent(ResolveStaticValue(padding.Top, context));
            var right = Extent(ResolveStaticValue(padding.Right, context));
            var bottom = Extent(ResolveStaticValue(padding.Bottom, context));
            var width = Extent(ResolveStaticValue(item.Width, context));
            var height = Extent(ResolveStaticValue(item.Height, context));
            html.Append("<div");
            AppendCommonAttributes(html, item, context, additionalStyle: "overflow: visible;");
            html.Append("><img");
            AppendAttribute(html, "data-hmi-graphic-overflow-image", "true");
            AppendImageSource(html, imageUri, GetGraphicImageColorKey(overflowingGraphic, context));
            AppendAttribute(html, "style", $"position: absolute; left: {ToCss(left == 0 ? 0 : -left)}px; top: {ToCss(top == 0 ? 0 : -top)}px; width: {ToCss(Extent(width + left + right))}px; height: {ToCss(Extent(height + top + bottom))}px; max-width: none; display: block;");
            html.Append("></div>");
            return;
        }
        string? imageLayoutStyle = null;
        if (item is HmiGraphicView layoutGraphic && (layoutGraphic.ImageScaled != null || layoutGraphic.ImageKeepAspectRatio != null || layoutGraphic.ImageHorizontalAlignment != null || layoutGraphic.ImageVerticalAlignment != null))
        {
            var keep = ResolveStaticValue(layoutGraphic.ImageKeepAspectRatio, context);
            var scaled = layoutGraphic.ImageScaled == null || ResolveStaticValue(layoutGraphic.ImageScaled, context);
            var horizontal = layoutGraphic.ImageHorizontalAlignment == null ? HmiHorizontalAlignment.Center : ResolveStaticValue(layoutGraphic.ImageHorizontalAlignment, context);
            var vertical = layoutGraphic.ImageVerticalAlignment == null ? HmiVerticalAlignment.Center : ResolveStaticValue(layoutGraphic.ImageVerticalAlignment, context);
            var x = horizontal == HmiHorizontalAlignment.Left ? 0 : horizontal == HmiHorizontalAlignment.Right ? 100 : 50;
            var y = vertical == HmiVerticalAlignment.Top ? 0 : vertical == HmiVerticalAlignment.Bottom ? 100 : 50;
            imageLayoutStyle = $"object-fit: {(!scaled ? "none" : keep ? "contain" : "fill")}; object-position: {x}% {y}%;";
            if (layoutGraphic.ImageKeepAspectRatio != null)
            {
                var normalized = SvgImageAspectRatio.TryOverrideDataUri(imageUri, keep);
                if (normalized == null) { AppendDiv(html, item, context.Options.UnsupportedItemPlaceholderCssClass, "Graphic image", context); return; }
                imageUri = normalized;
            }
        }
        html.Append("<img");
        AppendCommonAttributes(html, item, context, additionalStyle: imageLayoutStyle);
        AppendImageSource(html, imageUri, item is HmiGraphicView graphicView ? GetGraphicImageColorKey(graphicView, context) : null);
        html.Append(">");
    }

    private static string? GetGraphicImageColorKey(HmiGraphicView graphicView, HmiHtmlConvertContext context)
    {
        return ResolveStaticValue(graphicView.ImageBackgroundTransparent, context) && graphicView.ImageBackgroundColor is not null
            ? FormatImageColorKey(ResolveStaticValue(graphicView.ImageBackgroundColor, context))
            : null;
    }

    private static string? FormatImageColorKey(HmiColor? color) =>
        color is { } key ? $"{key.Red},{key.Green},{key.Blue}" : null;

    private static void AppendImageSource(StringBuilder html, string? uri, string? key)
    {
        AppendAttribute(html, key is null ? "src" : "data-hmi-image-src", uri);
        AppendAttribute(html, "data-hmi-image-color-key", key);
    }

    private static void AppendSymbolLibraryControl(StringBuilder html, HmiSymbolLibraryControl symbolLibraryControl, HmiHtmlConvertContext context)
    {
        var symbolImage = symbolLibraryControl.Symbol;
        var appearance = ResolveStaticValue(symbolLibraryControl.SymbolAppearance ?? symbolLibraryControl.FillColorMode, context);
        var flip = ResolveStaticValue(symbolLibraryControl.Flip, context);
        var rotation = ResolveStaticValue(symbolLibraryControl.Rotation, context);
        var wmf = symbolImage != null && (symbolImage.ImageType == HmiImageType.Wmf || string.Equals(GetImageExtension(symbolImage), ".wmf", StringComparison.OrdinalIgnoreCase) ||
             (symbolImage.MimeType?.IndexOf("wmf", StringComparison.OrdinalIgnoreCase) ?? -1) >= 0);
        if (symbolImage != null && wmf && (appearance != HmiSymbolLibraryFillColorMode.Original || flip != HmiSymbolLibraryFlip.None || rotation != HmiSymbolLibraryRotation.Angle0))
        {
            var colorProperty = symbolLibraryControl.ForeColor ?? symbolLibraryControl.FillColor ?? symbolLibraryControl.ForegroundColor;
            HmiColor? color = colorProperty == null ? null : ResolveStaticValue(colorProperty, context);
            // Keep the embedded graphic visible until its dynamic color has a process value.
            var pendingColor = colorProperty is HmiDynamicProperty<HmiColor>;
            var mode = pendingColor && appearance is HmiSymbolLibraryFillColorMode.Solid or HmiSymbolLibraryFillColorMode.Shaded
                ? HmiSymbolLibraryFillColorMode.Original : appearance;
            var colored = SymbolLibraryMetafileColorizer.TryRecolor(symbolImage.Data, mode, color);
            if (colored != null && (flip != HmiSymbolLibraryFlip.None || rotation != HmiSymbolLibraryRotation.Angle0))
                colored = SymbolLibraryMetafileTransformer.TryTransform(colored, flip, rotation);
            if (colored == null)
            {
                AppendDiv(html, symbolLibraryControl, context.Options.UnsupportedItemPlaceholderCssClass, "Symbol library control", context);
                return;
            }
            symbolImage = new HmiImage { Id = symbolImage.Id, Name = symbolImage.Name, ImageType = symbolImage.ImageType, MimeType = symbolImage.MimeType, Data = colored };
        }
        var symbolSvg = ResolveImageSvg(symbolImage);
        var blink = ResolveStaticValue(symbolLibraryControl.BlinkMode, context);
        if (blink != HmiSymbolLibraryBlinkMode.NoFlashing)
        {
            var speed = symbolLibraryControl.BlinkSpeed == null ? HmiSymbolLibraryBlinkSpeed.Medium : ResolveStaticValue(symbolLibraryControl.BlinkSpeed, context);
            var interval = speed switch { HmiSymbolLibraryBlinkSpeed.Fast => 250, HmiSymbolLibraryBlinkSpeed.Medium => 500, HmiSymbolLibraryBlinkSpeed.Slow => 1000, _ => 0 };
            if (symbolLibraryControl.BlinkIntervalMilliseconds != null) interval = ResolveStaticValue(symbolLibraryControl.BlinkIntervalMilliseconds, context);
            var normal = CreateSymbolLibraryMarkup(symbolImage, symbolLibraryControl, context);
            string? alternate = null;
            if (blink is HmiSymbolLibraryBlinkMode.Solid or HmiSymbolLibraryBlinkMode.Shaded && wmf && symbolLibraryControl.Symbol != null)
            {
                HmiColor? color = symbolLibraryControl.BlinkColor == null ? null : ResolveStaticValue(symbolLibraryControl.BlinkColor, context);
                var bytes = SymbolLibraryMetafileColorizer.TryRecolor(symbolLibraryControl.Symbol.Data,
                    blink == HmiSymbolLibraryBlinkMode.Solid ? HmiSymbolLibraryFillColorMode.Solid : HmiSymbolLibraryFillColorMode.Shaded, color);
                if (bytes != null) bytes = SymbolLibraryMetafileTransformer.TryTransform(bytes, flip, rotation);
                if (bytes != null) alternate = CreateSymbolLibraryMarkup(new HmiImage { ImageType = HmiImageType.Wmf, Data = bytes }, symbolLibraryControl, context);
            }
            if (interval <= 0 || interval > int.MaxValue / 2 || normal == null || (blink != HmiSymbolLibraryBlinkMode.Invisible && alternate == null))
            { AppendDiv(html, symbolLibraryControl, context.Options.UnsupportedItemPlaceholderCssClass, "Symbol library control", context); return; }
            html.Append("<div");
            AppendSymbolLibraryAttributes(html, symbolLibraryControl, context, transformGeometry: wmf);
            AppendAttribute(html, "data-hmi-symbol-blink-interval", interval.ToString(CultureInfo.InvariantCulture));
            html.Append(">");
            html.Append("<style>@keyframes hmi-symbol-on{0%{opacity:1}50%{opacity:0}100%{opacity:1}}@keyframes hmi-symbol-off{0%{opacity:0}50%{opacity:1}100%{opacity:0}}@media(prefers-reduced-motion:reduce){[data-hmi-symbol-phase=normal]{animation:none!important;opacity:1!important}[data-hmi-symbol-phase=alternate]{animation:none!important;opacity:0!important}}</style>");
            // Native CActiveSymbol starts its blink flag at 1: colored modes start on BlinkColor;
            // invisible mode starts visible. Reduced-motion users always get the normal appearance.
            var invisible = blink == HmiSymbolLibraryBlinkMode.Invisible;
            html.Append("<div data-hmi-symbol-phase=\"normal\" style=\"position: absolute; inset: 0; opacity: ").Append(invisible ? 1 : 0).Append("; animation: ").Append(invisible ? "hmi-symbol-on " : "hmi-symbol-off ").Append(interval * 2).Append("ms step-end infinite;\">").Append(normal).Append("</div>");
            if (alternate != null) html.Append("<div data-hmi-symbol-phase=\"alternate\" aria-hidden=\"true\" style=\"position: absolute; inset: 0; opacity: 1; animation: hmi-symbol-on ").Append(interval * 2).Append("ms step-end infinite;\">").Append(alternate).Append("</div>");
            html.Append("</div>");
            return;
        }
        if (symbolLibraryControl.RasterLayout != null)
        {
            var markup = CreateSymbolLibraryMarkup(symbolImage, symbolLibraryControl, context);
            if (markup == null) { AppendDiv(html, symbolLibraryControl, context.Options.UnsupportedItemPlaceholderCssClass, "Symbol library control", context); return; }
            html.Append("<div"); AppendSymbolLibraryAttributes(html, symbolLibraryControl, context, transformGeometry: wmf);
            html.Append('>').Append(markup).Append("</div>"); return;
        }
        if (!string.IsNullOrWhiteSpace(symbolSvg))
        {
            html.Append("<div");
            AppendSymbolLibraryAttributes(html, symbolLibraryControl, context, transformGeometry: wmf);
            html.Append(">");
            html.Append(NormalizeEmbeddedSymbolSvg(symbolSvg!, symbolLibraryControl));
            html.Append("</div>");
            return;
        }

        var imageUri = ResolveImageUri(symbolImage);
        if (string.IsNullOrWhiteSpace(imageUri))
        {
            AppendDiv(html, symbolLibraryControl, context.Options.UnsupportedItemPlaceholderCssClass, "Symbol library control", context);
            return;
        }

        html.Append("<div");
        AppendSymbolLibraryAttributes(html, symbolLibraryControl, context, transformGeometry: wmf);
        html.Append(">");
        html.Append("<img");
        AppendAttribute(html, "src", imageUri);
        AppendAttribute(html, "alt", symbolLibraryControl.Symbol?.Name ?? symbolLibraryControl.Name);
        AppendAttribute(html, "data-hmi-symbol-id", symbolLibraryControl.SymbolId);
        html.Append(" style=\"width: 100%; height: 100%; display: block;");
        html.Append(symbolLibraryControl.FixedAspectRatio.GetStaticValueOrDefault() ? "object-fit: contain;" : "object-fit: fill;");
        html.Append("\">");
        html.Append("</div>");
    }

    private static string? CreateSymbolLibraryMarkup(HmiImage? image, HmiSymbolLibraryControl control, HmiHtmlConvertContext context)
    {
        if (control.RasterLayout != null)
        {
            var layout = ResolveStaticValue(control.RasterLayout, context);
            var rasterUri = ResolveImageUri(image);
            if (string.IsNullOrWhiteSpace(rasterUri) || layout is < HmiSymbolLibraryRasterLayout.Stretch or > HmiSymbolLibraryRasterLayout.Tile) return null;
            if (layout == HmiSymbolLibraryRasterLayout.Tile)
            {
                var tile = new StringBuilder("<div data-hmi-symbol-tile=\"true\" role=\"img\"");
                AppendAttribute(tile, "aria-label", image?.Name ?? control.Name);
                AppendAttribute(tile, "style", "width: 100%; height: 100%; image-rendering: pixelated; background-repeat: repeat; background-position: 0 0; background-size: auto; background-image: url(\"" + rasterUri + "\");");
                return tile.Append("></div>").ToString();
            }
            var raster = new StringBuilder("<img"); AppendAttribute(raster, "src", rasterUri); AppendAttribute(raster, "alt", image?.Name ?? control.Name);
            if (layout == HmiSymbolLibraryRasterLayout.Stretch)
                return raster.Append(" style=\"width: 100%; height: 100%; display: block; object-fit: fill; image-rendering: pixelated;\">").ToString();
            // Native type-0 bitmaps stay at intrinsic size unless too large. Their fit uses
            // an integer aspect ratio scaled by 1000, with integer centering, not CSS contain.
            if (image?.ImageType != HmiImageType.Bmp || image.Data.Length < 54 || image.Data[0] != 'B' || image.Data[1] != 'M') return null;
            var imageWidth = image.Data[18] | image.Data[19] << 8 | image.Data[20] << 16 | image.Data[21] << 24;
            var imageHeight = image.Data[22] | image.Data[23] << 8 | image.Data[24] << 16 | image.Data[25] << 24;
            var width = Math.Truncate(ResolveStaticValue(control.Width, context)); var height = Math.Truncate(ResolveStaticValue(control.Height, context));
            if (imageWidth <= 0 || imageHeight <= 0 || !IsFinite(width) || !IsFinite(height) || width <= 0 || height <= 0 || width > int.MaxValue / 1000 || height > int.MaxValue / 1000 || imageWidth > int.MaxValue / 1000) return null;
            var drawWidth = imageWidth; var drawHeight = imageHeight;
            if (imageWidth > width || imageHeight > height)
            {
                var ratio = imageWidth * 1000 / imageHeight; if (ratio == 0) return null;
                drawWidth = (int)width; drawHeight = (int)height;
                if ((int)width * 1000 / (int)height < ratio) drawHeight = (int)width * 1000 / ratio;
                else drawWidth = (int)height * ratio / 1000;
            }
            var left = (int)(width - drawWidth) / 2; var top = (int)(height - drawHeight) / 2;
            AppendAttribute(raster, "style", $"position: absolute; left: {left}px; top: {top}px; width: {drawWidth}px; height: {drawHeight}px; image-rendering: pixelated;");
            return raster.Append('>').ToString();
        }
        var svg = ResolveImageSvg(image);
        if (!string.IsNullOrWhiteSpace(svg)) return NormalizeEmbeddedSymbolSvg(svg!, control);
        var uri = ResolveImageUri(image);
        if (string.IsNullOrWhiteSpace(uri)) return null;
        var html = new StringBuilder("<img");
        AppendAttribute(html, "src", uri); AppendAttribute(html, "alt", image?.Name ?? control.Name);
        AppendAttribute(html, "data-hmi-symbol-id", control.SymbolId);
        html.Append(" style=\"width: 100%; height: 100%; display: block;").Append(control.FixedAspectRatio.GetStaticValueOrDefault() ? "object-fit: contain;" : "object-fit: fill;").Append("\">");
        return html.ToString();
    }

    private static string NormalizeEmbeddedSymbolSvg(string svg, HmiSymbolLibraryControl symbolLibraryControl)
    {
        var svgStart = svg.IndexOf("<svg", StringComparison.OrdinalIgnoreCase);
        if (svgStart < 0)
            return svg;

        var svgTagEnd = svg.IndexOf('>', svgStart);
        if (svgTagEnd < 0)
            return svg;

        var rootTag = svg.Substring(svgStart, svgTagEnd - svgStart);
        // The control's layout policy takes precedence over the image's intrinsic policy.
        var aspectRatio = symbolLibraryControl.FixedAspectRatio.GetStaticValueOrDefault()
            ? "xMidYMid meet" : "none";
        if (TryGetAttributeValue(rootTag, "preserveAspectRatio") != null)
            rootTag = ReplaceAttributeValue(rootTag, 0, rootTag.Length, "preserveAspectRatio", aspectRatio);
        var existingStyle = TryGetAttributeValue(rootTag, "style");
        var normalizedStyle = AppendCssDeclaration(existingStyle, "width: 100%; height: 100%; display: block;");
        var attributes = new StringBuilder();
        if (existingStyle == null)
            attributes.Append(" style=\"").Append(normalizedStyle).Append('"');
        else
            rootTag = ReplaceAttributeValue(rootTag, 0, rootTag.Length, "style", normalizedStyle);
        if (rootTag.IndexOf("preserveAspectRatio", StringComparison.OrdinalIgnoreCase) < 0)
            attributes.Append(" preserveAspectRatio=\"").Append(aspectRatio).Append('"');
        if (!string.IsNullOrWhiteSpace(symbolLibraryControl.SymbolId))
            attributes.Append(" data-hmi-symbol-id=\"").Append(WebUtility.HtmlEncode(symbolLibraryControl.SymbolId)).Append('"');

        return svg.Substring(0, svgStart) + rootTag + attributes + svg.Substring(svgTagEnd);
    }

    private static string? TryGetAttributeValue(string tag, string attributeName)
    {
        var pattern = attributeName + "=\"";
        var start = tag.IndexOf(pattern, StringComparison.OrdinalIgnoreCase);
        if (start < 0)
            return null;

        start += pattern.Length;
        var end = tag.IndexOf('"', start);
        return end < 0 ? null : WebUtility.HtmlDecode(tag.Substring(start, end - start));
    }

    private static string AppendCssDeclaration(string? existingStyle, string declaration)
    {
        if (string.IsNullOrWhiteSpace(existingStyle))
            return declaration;

        var separator = existingStyle!.TrimEnd().EndsWith(";", StringComparison.Ordinal) ? " " : "; ";
        return existingStyle + separator + declaration;
    }

    private static string ReplaceAttributeValue(string value, int tagStart, int tagEnd, string attributeName, string attributeValue)
    {
        var pattern = attributeName + "=\"";
        var attributeStart = value.IndexOf(pattern, tagStart, tagEnd - tagStart, StringComparison.OrdinalIgnoreCase);
        if (attributeStart < 0)
            return value;

        var valueStart = attributeStart + pattern.Length;
        var valueEnd = value.IndexOf('"', valueStart);
        if (valueEnd < 0 || valueEnd > tagEnd)
            return value;

        return value.Substring(0, valueStart) + WebUtility.HtmlEncode(attributeValue) + value.Substring(valueEnd);
    }

    private static void AppendSymbolLibraryAttributes(StringBuilder html, HmiSymbolLibraryControl symbolLibraryControl, HmiHtmlConvertContext context, bool transformGeometry = false)
    {
        AppendAttribute(html, "id", symbolLibraryControl.Name);
        AppendRuntimeKey(html, symbolLibraryControl, context);
        AppendTextAttribute(html, "title", symbolLibraryControl.ToolTipText, context);
        AppendStaticAttribute(html, "tabindex", symbolLibraryControl.TabIndex, context);
        AppendAttribute(html, "data-hmi-security-code", symbolLibraryControl.SecurityCode);
        AppendDisabledAttribute(html, symbolLibraryControl, context);
        AppendAttribute(html, "data-hmi-symbol-id", symbolLibraryControl.SymbolId);
        AppendAttribute(html, "data-hmi-symbol-appearance", FormatAttributeValue(symbolLibraryControl.SymbolAppearance?.StaticValue));
        AppendAttribute(html, "data-hmi-fill-color-mode", FormatAttributeValue(symbolLibraryControl.FillColorMode?.StaticValue));
        AppendAttribute(html, "data-hmi-blink-mode", FormatAttributeValue(symbolLibraryControl.BlinkMode?.StaticValue));
        html.Append(" style=\"position: absolute; overflow: hidden;");
        AppendPosition(html, symbolLibraryControl, context);
        AppendDisabledStyle(html, symbolLibraryControl, context);
        AppendOpacity(html, symbolLibraryControl, context);
        AppendDesignShadow(html, symbolLibraryControl, context);
        if (symbolLibraryControl.BackFillStyle.GetStaticValueOrDefault() == HmiSymbolLibraryBackFillStyle.Solid && symbolLibraryControl.BackColor?.StaticValue != null)
            html.Append("background-color: ").Append(ToCss(symbolLibraryControl.BackColor.StaticValue)).Append(";");
        if (!transformGeometry) AppendSymbolLibraryTransform(html, symbolLibraryControl);
        html.Append("\"");
    }

    private static void AppendSymbolLibraryTransform(StringBuilder html, HmiSymbolLibraryControl symbolLibraryControl)
    {
        var transforms = new List<string>();
        switch (symbolLibraryControl.Flip.GetStaticValueOrDefault(HmiSymbolLibraryFlip.None))
        {
            case HmiSymbolLibraryFlip.Horizontal:
                transforms.Add("scaleX(-1)");
                break;
            case HmiSymbolLibraryFlip.Vertical:
                transforms.Add("scaleY(-1)");
                break;
            case HmiSymbolLibraryFlip.Both:
                transforms.Add("scale(-1, -1)");
                break;
        }

        switch (symbolLibraryControl.Rotation.GetStaticValueOrDefault(HmiSymbolLibraryRotation.Angle0))
        {
            case HmiSymbolLibraryRotation.Angle90:
                transforms.Add("rotate(90deg)");
                break;
            case HmiSymbolLibraryRotation.Angle180:
                transforms.Add("rotate(180deg)");
                break;
            case HmiSymbolLibraryRotation.Angle270:
                transforms.Add("rotate(270deg)");
                break;
        }

        if (transforms.Count > 0)
            html.Append("transform: ").Append(string.Join(" ", transforms)).Append(";transform-origin: center;");
    }

    private static void AppendInnerImage(StringBuilder html, string? uri, bool grayscale = false, double pressedOffset = 0, HmiColor? imageKey = null, int? stretchMode = null, bool naturalSize = false)
    {
        if (string.IsNullOrWhiteSpace(uri))
            return;

        html.Append("<img");
        AppendImageSource(html, uri, FormatImageColorKey(imageKey));
        html.Append(naturalSize ? " style=\"width: auto; height: auto; display: block;" : " style=\"width: 100%; height: 100%; display: block;");
        // A converted metafile's SVG canvas can be much larger than its button.
        const string svg = "data:image/svg+xml";
        var limitVector = naturalSize && stretchMode is null && uri.Length > svg.Length
            && uri.StartsWith(svg, StringComparison.OrdinalIgnoreCase) && uri[svg.Length] is ';' or ',';
        if (limitVector) html.Append(" max-width: 100%; max-height: 100%;");
        var fit = limitVector ? "contain" : stretchMode switch { 0 => "none", 2 => "contain", 3 => "cover", _ => "fill" };
        html.Append(" object-fit: ").Append(fit).Append("; object-position: center;");
        if (grayscale)
            html.Append(" filter: grayscale(1);");
        if (pressedOffset > 0)
            html.Append(" transform: translate(").Append(ToCss(pressedOffset)).Append("px, ")
                .Append(ToCss(pressedOffset)).Append("px);");
        html.Append("\">");
    }

    private static void AppendSymbolImage(StringBuilder html, HmiSymbolContainer symbolContainer, HmiImageSource image, string uri)
    {
        html.Append("<img");
        AppendAttribute(html, "src", uri);
        AppendAttribute(html, "alt", image.ImageName ?? symbolContainer.Name);
        AppendAttribute(html, "data-hmi-image-id", image.ImageId);
        AppendAttribute(html, "data-hmi-image-name", image.ImageName);
        html.Append(" style=\"position: absolute; inset: 0; width: 100%; height: 100%; display: block;");
        html.Append(symbolContainer.FixedAspectRatio.GetStaticValueOrDefault() ? "object-fit: contain;" : "object-fit: fill;");
        html.Append("\">");
    }

    private static void AppendDynamicSvg(StringBuilder html, HmiDynamicSvg dynamicSvg, HmiHtmlConvertContext context)
    {
        html.Append("<node-projects-svghmi");
        AppendCommonAttributes(html, dynamicSvg, context);
        AppendAttribute(html, "src", dynamicSvg.Image.GetStaticValue()?.Uri);
        foreach (var property in dynamicSvg.Properties)
            AppendAttribute(html, ToDynamicSvgAttributeName(property.Name), FormatDynamicSvgPropertyValue(property.Value.GetStaticValue()));
        html.Append("></node-projects-svghmi>");
    }

    private static void AppendGauge(StringBuilder html, HmiGauge gauge, HmiHtmlConvertContext context)
    {
        html.Append("<hmi-gauge");
        if (gauge.CenteredDial) html.Append(" data-centered-dial");
        AppendCommonAttributes(html, gauge, context);
        AppendStaticAttribute(html, "background-color", context.EffectiveProperties.Resolve(gauge, nameof(HmiPaintedScreenItemBase.BackgroundColor), gauge.BackgroundColor));
        AppendStaticAttribute(html, "value", gauge.Value);
        AppendStaticAttribute(html, "fill-level", gauge.FillLevel);
        AppendBooleanAttribute(html, "show-fill-level", gauge.ShowFillLevel.GetStaticValueOrDefault(true));
        AppendStaticAttribute(html, "begin-value", gauge.BeginValue);
        AppendStaticAttribute(html, "end-value", gauge.EndValue);
        AppendStaticAttribute(html, "origin-value", gauge.OriginValue);
        if (gauge.NeedleWidth is not null || gauge.NeedleColor is not null)
        {
            AppendBooleanAttribute(html, "show-needle", true);
            AppendStaticAttribute(html, "needle-width", gauge.NeedleWidth);
            AppendStaticAttribute(html, "needle-color", gauge.NeedleColor);
        }
        AppendStaticAttribute(html, "division-count", gauge.DivisionCount);
        AppendStaticAttribute(html, "sub-division-count", gauge.SubDivisionCount);
        AppendBooleanAttribute(html, "major-ticks-only", gauge.MajorTicksOnly.GetStaticValueOrDefault());
        AppendBooleanAttribute(html, "major-ticks-bold", gauge.MajorTicksBold.GetStaticValueOrDefault());
        AppendStaticAttribute(html, "major-tick-length", gauge.MajorTickLength);
        AppendBooleanAttribute(html, "hide-scale", !gauge.ShowScale.GetStaticValueOrDefault(true));
        AppendBooleanAttribute(html, "hide-tick-labels", !gauge.ShowTickLabels.GetStaticValueOrDefault(true));
        AppendStaticAttribute(html, "tick-label-interval", gauge.TickLabelInterval);
        AppendStaticAttribute(html, "tick-label-decimal-places", gauge.TickLabelDecimalPlaces);
        AppendBooleanAttribute(html, "tick-label-exponential-format", gauge.TickLabelExponentialFormat.GetStaticValueOrDefault());
        AppendStaticAttribute(html, "bar-mode", gauge.BarMode);
        AppendStaticAttribute(html, "scale-mode", gauge.ScaleMode);
        AppendStaticAttribute(html, "orientation", gauge.Orientation);
        AppendBooleanAttribute(html, "show-value", (gauge.CurrentValueVisible ?? gauge.ShowValue).GetStaticValueOrDefault(true));
        AppendStaticAttribute(html, "current-value-decimal-places", gauge.CurrentValueDecimalPlaces);
        AppendStaticAttribute(html, "current-value-color", gauge.CurrentValueColor);
        AppendAttribute(html, "current-value-font", FormatFont(gauge.CurrentValueFont?.GetForCulture(context.CultureInfo?.LCID)));
        AppendStaticAttribute(html, "value-position", gauge.ValuePosition);
        AppendStaticAttribute(html, "label-color", gauge.LabelColor);
        AppendStaticAttribute(html, "scale-background-color", gauge.ScaleBackgroundColor);
        AppendStaticAttribute(html, "scale-foreground-color", gauge.ScaleForegroundColor);
        AppendStaticAttribute(html, "tick-color", gauge.TickColor);
        AppendAttribute(html, "label-font", FormatFont(gauge.LabelFont?.GetForCulture(context.CultureInfo?.LCID)));
        html.Append("></hmi-gauge>");
    }

    private static string AppendGroupSegmentStyle(StringBuilder html, HmiAlarmIndicator indicator,
        IList<int>? classes, int word, HmiHtmlConvertContext context)
    {
        if (classes is null) return "";
        var priority = 0;
        var label = "";
        HmiAlarmIndicatorColors? colors = null;
        foreach (var index in classes)
        {
            if (index is < 1 or > 16) continue;
            var bit = 1 << (16 - index);
            var active = ((word >> 16) & bit) != 0;
            var pending = (word & bit) == 0;
            var rank = pending ? (active ? 3 : 2) : active ? 1 : 0;
            if (rank <= priority) continue;
            var state = !active ? HmiAlarmIndicatorState.WentUnacknowledged
                : pending ? HmiAlarmIndicatorState.CameIn : HmiAlarmIndicatorState.CameInAcknowledged;
            var entry = indicator.MessageClassAppearances.FirstOrDefault(x => x.Index == index && x.States != null);
            if (string.IsNullOrEmpty(entry?.Label) || !entry.States!.TryGetValue(state, out var selected)) continue;
            priority = rank;
            colors = selected;
            label = entry.Label;
        }
        if (colors is null) return "";
        html.Append("background-color:").Append(ToCss(colors.Background)).Append(";color:").Append(ToCss(colors.Foreground)).Append(';');
        var rate = indicator.FlashingRate is null ? 1000 : ResolveStaticValue(indicator.FlashingRate, context);
        var animations = new List<string>();
        void Flash(string channel, HmiColor on, HmiColor? off)
        {
            if (!off.HasValue) return;
            html.Append("--hmi-").Append(channel).Append("-color-on:").Append(ToCss(on)).Append(';')
                .Append("--hmi-").Append(channel).Append("-color-off:").Append(ToCss(off.Value)).Append(';');
            animations.Add($"hmi-{channel}-color-flash {ToCss(rate > 0 ? rate : 1000)}ms steps(1,end) infinite");
        }
        Flash("foreground", colors.Foreground, colors.AlternateForeground);
        Flash("background", colors.Background, colors.AlternateBackground);
        if (animations.Count > 0) html.Append("animation:").Append(string.Join(",", animations)).Append(';');
        return label;
    }

    private static void AppendAlarmIndicator(StringBuilder html, HmiAlarmIndicator indicator, HmiHtmlConvertContext context)
    {
        var alarmState = indicator.AlarmState is null ? (int?)null : ResolveStaticValue(indicator.AlarmState, context);
        var noAlarmState = indicator.NoAlarmState is null ? 0 : ResolveStaticValue(indicator.NoAlarmState, context);
        var visualState = indicator.VisualState is null
            ? alarmState.HasValue && alarmState.Value != noAlarmState
                ? HmiAlarmIndicatorState.CameIn
                : HmiAlarmIndicatorState.Normal
            : ResolveStaticValue(indicator.VisualState, context);
        var numberOfAlarms = indicator.NumberOfAlarms is null ? (int?)null : ResolveStaticValue(indicator.NumberOfAlarms, context);
        var text = indicator.Text is null ? null : ResolveStaticValue(indicator.Text, context);
        var isLocked = indicator.IsLocked is not null && ResolveStaticValue(indicator.IsLocked, context);
        var lockedText = indicator.LockedText is null ? null : ResolveStaticValue(indicator.LockedText, context);
        var isActive = visualState != HmiAlarmIndicatorState.Normal;
        var isFlashingRequired = indicator.IsFlashingRequired is not null &&
            ResolveStaticValue(indicator.IsFlashingRequired, context);
        var content = isLocked && !string.IsNullOrEmpty(lockedText)
            ? lockedText
            : numberOfAlarms is > 0
                ? numberOfAlarms.Value.ToString(CultureInfo.InvariantCulture)
                : !string.IsNullOrEmpty(text)
                    ? text
                    : alarmState.HasValue && isActive ? "!" : string.Empty;

        var style = new StringBuilder("display: flex; overflow: hidden;");
        var animations = new List<string>();
        if (indicator.VerticalAlignment is null)
            style.Append("align-items: center;");
        if (indicator.HorizontalAlignment is null)
            style.Append("justify-content: center;");
        if (isActive && indicator.FlashingColor is not null)
        {
            var flashingColor = ResolveStaticValue(indicator.FlashingColor, context);
            if (isFlashingRequired)
            {
                var backgroundColor = indicator.BackgroundColor is null
                    ? "transparent"
                    : ToCss(ResolveStaticValue(indicator.BackgroundColor, context));
                var flashingRate = indicator.FlashingRate is null
                    ? 1000
                    : ResolveStaticValue(indicator.FlashingRate, context);
                style.Append("--hmi-background-color-off: ").Append(backgroundColor).Append(';')
                    .Append("--hmi-background-color-on: ").Append(ToCss(flashingColor)).Append(';');
                animations.Add("hmi-background-color-flash " +
                    ToCss(flashingRate > 0 ? flashingRate / 1000d : 1d) +
                    "s steps(1, end) infinite");
            }
            else
            {
                style.Append("box-shadow: inset 0 0 0 0.35em ").Append(ToCss(flashingColor)).Append(';');
            }
        }
        if (isActive && indicator.FlashingForegroundColor is not null)
        {
            var flashingForegroundColor = ResolveStaticValue(indicator.FlashingForegroundColor, context);
            if (indicator.IsForegroundFlashingRequired is not null &&
                ResolveStaticValue(indicator.IsForegroundFlashingRequired, context))
            {
                var foregroundColor = indicator.ForegroundColor is null
                    ? "inherit"
                    : ToCss(ResolveStaticValue(indicator.ForegroundColor, context));
                var flashingRate = indicator.FlashingRate is null
                    ? 1000
                    : ResolveStaticValue(indicator.FlashingRate, context);
                style.Append("--hmi-foreground-color-off: ").Append(foregroundColor).Append(';')
                    .Append("--hmi-foreground-color-on: ").Append(ToCss(flashingForegroundColor)).Append(';');
                animations.Add("hmi-foreground-color-flash " +
                    ToCss(flashingRate > 0 ? flashingRate / 1000d : 1d) +
                    "s steps(1, end) infinite");
            }
            else
            {
                style.Append("color: ").Append(ToCss(flashingForegroundColor)).Append(';');
            }
        }
        if (animations.Count > 0)
            style.Append("animation: ").Append(string.Join(", ", animations)).Append(';');
        if (isLocked && indicator.LockedForegroundColor is not null)
            style.Append("color: ").Append(ToCss(ResolveStaticValue(indicator.LockedForegroundColor, context))).Append(';');
        if (isLocked && indicator.LockedBackgroundColor is not null)
            style.Append("background-color: ").Append(ToCss(ResolveStaticValue(indicator.LockedBackgroundColor, context))).Append(';');

        html.Append("<div");
        AppendCommonAttributes(html, indicator, context, additionalStyle: style.ToString());
        AppendAttribute(html, "class", "hmi-alarm-indicator");
        AppendAttribute(html, "role", "status");
        AppendAttribute(html, "aria-label", "Alarm indicator");
        AppendAttribute(html, "data-active", isActive ? "true" : "false");
        AppendStaticValueAttribute(html, "data-visual-state", indicator.VisualState, context);
        AppendStaticValueAttribute(html, "data-group-relevant", indicator.IsGroupRelevant, context);
        AppendStaticValueAttribute(html, "data-significant-mask", indicator.SignificantMask, context);
        AppendStaticValueAttribute(html, "data-event-acknowledgement-mask", indicator.EventAcknowledgementMask, context);
        AppendStaticValueAttribute(html, "data-use-global-alarm-classes", indicator.UseGlobalAlarmClasses, context);
        AppendStaticValueAttribute(html, "data-use-global-settings", indicator.UseGlobalSettings, context);
        AppendStaticValueAttribute(html, "data-user-value-1", indicator.UserValue1, context);
        AppendStaticValueAttribute(html, "data-user-value-2", indicator.UserValue2, context);
        AppendStaticValueAttribute(html, "data-user-value-3", indicator.UserValue3, context);
        AppendStaticValueAttribute(html, "data-user-value-4", indicator.UserValue4, context);
        AppendStaticValueAttribute(html, "data-selected-message-class", indicator.SelectedMessageClass, context);
        AppendAttribute(html, "data-text-flashing-message-classes", string.Join(",", indicator.MessageClassAppearances
            .Where(x => x.IsTextFlashingRequired is not null && ResolveStaticValue(x.IsTextFlashingRequired, context))
            .OrderBy(x => x.Index)
            .Select(x => x.Index.ToString(CultureInfo.InvariantCulture))));
        AppendAttribute(html, "data-background-flashing-message-classes", string.Join(",", indicator.MessageClassAppearances
            .Where(x => x.IsBackgroundFlashingRequired is not null && ResolveStaticValue(x.IsBackgroundFlashingRequired, context))
            .OrderBy(x => x.Index)
            .Select(x => x.Index.ToString(CultureInfo.InvariantCulture))));
        AppendStaticValueAttribute(html, "data-flashing-required", indicator.IsFlashingRequired, context);
        AppendStaticValueAttribute(html, "data-flashing-color", indicator.FlashingColor, context);
        AppendStaticValueAttribute(html, "data-foreground-flashing-required", indicator.IsForegroundFlashingRequired, context);
        AppendStaticValueAttribute(html, "data-flashing-foreground-color", indicator.FlashingForegroundColor, context);
        AppendStaticValueAttribute(html, "data-flashing-rate", indicator.FlashingRate, context);
        AppendStaticValueAttribute(html, "data-alarm-state", indicator.AlarmState, context);
        AppendStaticValueAttribute(html, "data-no-alarm-state", indicator.NoAlarmState, context);
        AppendStaticValueAttribute(html, "data-number-of-alarms", indicator.NumberOfAlarms, context);
        AppendStaticValueAttribute(html, "data-text", indicator.Text, context);
        AppendStaticValueAttribute(html, "data-equal-segment-widths", indicator.UseEqualSegmentWidths, context);
        AppendStaticValueAttribute(html, "data-locked", indicator.IsLocked, context);
        AppendStaticValueAttribute(html, "data-locked-text", indicator.LockedText, context);
        AppendStaticValueAttribute(html, "data-locked-foreground-color", indicator.LockedForegroundColor, context);
        AppendStaticValueAttribute(html, "data-locked-background-color", indicator.LockedBackgroundColor, context);
        if (indicator.Segments.Count > 0)
            AppendAttribute(html, "data-segment-count", indicator.Segments.Count.ToString(CultureInfo.InvariantCulture));
        AppendIntegerListAttribute(html, "data-show-acknowledged-alarm-classes", indicator.ShowAcknowledgedAlarmClasses, context);
        AppendIntegerListAttribute(html, "data-show-pending-alarm-classes", indicator.ShowPendingAlarmClasses, context);
        html.Append('>');
        if (indicator.Segments.Count > 0)
        {
            var grouped = !isLocked && alarmState.HasValue && indicator.MessageClassAppearances.Any(x => x.States != null)
                && indicator.Segments.Any(s => s.MessageClasses != null && ResolveStaticValue(s.MessageClasses, context)?.Count > 0);
            var useEqualWidths = indicator.UseEqualSegmentWidths is not null &&
                ResolveStaticValue(indicator.UseEqualSegmentWidths, context);
            foreach (var segment in indicator.Segments.OrderBy(candidate => candidate.Index))
            {
                var width = segment.Width is null ? 0d : ResolveStaticValue(segment.Width, context);
                html.Append("<span");
                AppendAttribute(html, "class", "hmi-alarm-indicator-segment");
                AppendAttribute(html, "data-segment-index", segment.Index.ToString(CultureInfo.InvariantCulture));
                AppendIntegerListAttribute(html, "data-message-classes", segment.MessageClasses, context);
                html.Append(" style=\"");
                if (width <= 0)
                    html.Append("display: none;");
                else if (useEqualWidths)
                    html.Append("flex: 1 1 0;");
                else
                    html.Append("flex: 0 0 ").Append(ToCss(width)).Append("px;");
                var label = "";
                if (grouped && segment.MessageClasses != null)
                {
                    if (width > 0) html.Append("display:flex;align-items:center;justify-content:center;overflow:hidden;");
                    label = AppendGroupSegmentStyle(html, indicator, ResolveStaticValue(segment.MessageClasses, context),
                        alarmState.GetValueOrDefault(), context);
                }
                html.Append("height: 100%; min-width: 0; border-right: 1px solid currentColor;\">")
                    .Append(WebUtility.HtmlEncode(label)).Append("</span>");
            }
            if (grouped)
            {
                html.Append("</div>");
                return;
            }

            var horizontalAlignment = indicator.HorizontalAlignment is null
                ? HmiHorizontalAlignment.Center
                : ResolveStaticValue(indicator.HorizontalAlignment, context);
            var verticalAlignment = indicator.VerticalAlignment is null
                ? HmiVerticalAlignment.Center
                : ResolveStaticValue(indicator.VerticalAlignment, context);
            html.Append("<span class=\"hmi-alarm-indicator-label\" style=\"position: absolute; inset: 0; display: flex; pointer-events: none; justify-content: ")
                .Append(ToFlexCss(horizontalAlignment)).Append("; align-items: ")
                .Append(ToCss(verticalAlignment)).Append(";\">")
                .Append(WebUtility.HtmlEncode(content)).Append("</span>");
        }
        else
        {
            html.Append(WebUtility.HtmlEncode(content));
        }
        html.Append("</div>");
    }

    private static void AppendStaticValueAttribute<T>(
        StringBuilder html,
        string name,
        HmiProperty<T>? property,
        HmiHtmlConvertContext context)
    {
        if (property is not null)
            AppendAttribute(html, name, FormatAttributeValue(ResolveStaticValue(property, context)));
    }

    private static void AppendIntegerListAttribute(
        StringBuilder html,
        string name,
        HmiProperty<IList<int>>? property,
        HmiHtmlConvertContext context)
    {
        if (property is not null)
            AppendAttribute(html, name, string.Join(",", ResolveStaticValue(property, context) ?? Array.Empty<int>()));
    }

    private static void AppendTrendCompanion(StringBuilder html, HmiTrendCompanion companion, HmiHtmlConvertContext context)
    {
        html.Append("<hmi-trend-companion");
        AppendCommonAttributes(html, companion, context);
        AppendAttribute(html, "control-name", companion.Name);
        AppendAttribute(html, "source-control-id", companion.SourceControlId);
        AppendAttribute(html, "source-control-name", companion.SourceControlName.GetStaticValue());
        AppendStaticBooleanValueAttribute(html, "auto-show", companion.AutoShow);
        AppendStaticBooleanValueAttribute(html, "auto-position", companion.AutoPosition);
        AppendStaticBooleanValueAttribute(html, "share-space-with-source-control", companion.ShareSpaceWithSourceControl);
        if (context.Options.IncludeInvisibleItems)
            AppendBooleanAttribute(html, "data-companion-engineering-preview", true);
        else if (companion.AutoShow is { } autoShow && ResolveStaticValue(autoShow, context))
            AppendBooleanAttribute(html, "data-companion-auto-hidden", true);
        AppendAttribute(html, "mode", companion.Mode.GetStaticValue().ToString(CultureInfo.InvariantCulture));
        AppendAttribute(html, "toolbar-buttons", FormatTrendToolbarButtons(companion.ToolbarButtons, context.CultureInfo));
        AppendStaticBooleanValueAttribute(html, "show-toolbar", companion.ShowToolbar);
        AppendStaticBooleanValueAttribute(html, "show-toolbar-tooltips", companion.ShowToolbarTooltips);
        AppendStaticAttribute(html, "toolbar-alignment", companion.ToolbarAlignment);
        AppendAttribute(html, "export-file-name", companion.ExportFileName);
        AppendAttribute(html, "export-format-name", companion.ExportFormatName);
        AppendStaticAttribute(html, "export-selection", companion.ExportSelection);
        AppendStaticBooleanValueAttribute(html, "export-show-dialog", companion.ExportShowDialog);
        AppendStaticBooleanValueAttribute(html, "export-file-name-changeable", companion.ExportFileNameChangeable);
        AppendStaticAttribute(html, "row-background-color", companion.RowBackgroundColor);
        AppendStaticAttribute(html, "row-foreground-color", companion.RowForegroundColor);
        AppendStaticBooleanValueAttribute(html, "use-alternating-row-colors", companion.UseAlternatingRowColors);
        AppendStaticBooleanValueAttribute(html, "use-source-foreground-colors", companion.UseSourceForegroundColors);
        AppendStaticBooleanValueAttribute(html, "use-source-background-colors", companion.UseSourceBackgroundColors);
        AppendStaticAttribute(html, "alternating-row-background-color", companion.AlternatingRowBackgroundColor);
        AppendStaticAttribute(html, "alternating-row-foreground-color", companion.AlternatingRowForegroundColor);
        AppendStaticAttribute(html, "header-background-color", companion.ColumnHeaderBackgroundColor);
        AppendStaticAttribute(html, "header-foreground-color", companion.ColumnHeaderForegroundColor);
        AppendStaticBooleanValueAttribute(html, "show-horizontal-grid-lines", companion.ShowHorizontalGridLines);
        AppendStaticBooleanValueAttribute(html, "show-vertical-grid-lines", companion.ShowVerticalGridLines);
        AppendStaticAttribute(html, "grid-line-width", companion.GridLineWidth);
        AppendStaticAttribute(html, "grid-line-color", companion.GridLineColor);
        AppendStaticAttribute(html, "header-grid-line-color", companion.ColumnHeaderGridLineColor);
        AppendStaticAttribute(html, "selection-type", companion.SelectionType);
        AppendStaticAttribute(html, "selection-coloring", companion.SelectionColoring);
        AppendStaticBooleanValueAttribute(html, "use-system-selection-colors", companion.UseSystemSelectionColors);
        AppendStaticAttribute(html, "selected-cell-background-color", companion.SelectedCellBackgroundColor);
        AppendStaticAttribute(html, "selected-cell-foreground-color", companion.SelectedCellForegroundColor);
        AppendStaticAttribute(html, "selected-row-background-color", companion.SelectedRowBackgroundColor);
        AppendStaticAttribute(html, "selected-row-foreground-color", companion.SelectedRowForegroundColor);
        AppendStaticBooleanValueAttribute(html, "use-selected-header-colors", companion.UseSelectedHeaderColors);
        AppendStaticAttribute(html, "selected-header-background-color", companion.SelectedHeaderBackgroundColor);
        AppendStaticAttribute(html, "selected-header-foreground-color", companion.SelectedHeaderForegroundColor);
        AppendStaticAttribute(html, "selection-frame-mode", companion.SelectionFrameMode);
        AppendStaticAttribute(html, "selection-frame-width", companion.SelectionFrameWidth);
        AppendStaticAttribute(html, "selection-frame-color", companion.SelectionFrameColor);
        AppendStaticBooleanValueAttribute(html, "use-system-selection-frame-color", companion.UseSystemSelectionFrameColor);
        AppendStaticBooleanValueAttribute(html, "auto-complete-rows", companion.AutoCompleteRows);
        AppendStaticBooleanValueAttribute(html, "auto-complete-columns", companion.AutoCompleteColumns);
        AppendStaticBooleanValueAttribute(html, "show-row-labels", companion.ShowRowLabels);
        AppendStaticAttribute(html, "row-label-alignment", companion.RowLabelAlignment);
        AppendStaticBooleanValueAttribute(html, "show-column-headers", companion.ShowColumnHeaders);
        if (companion.MatchColumnHeaderAlignmentToContent)
            AppendAttribute(html, "column-header-alignment", "Content");
        else
            AppendStaticAttribute(html, "column-header-alignment", companion.ColumnHeaderAlignment);
        AppendStaticAttribute(html, "column-header-sort-trigger", companion.ColumnHeaderSortTrigger);
        AppendStaticAttribute(html, "column-sort-sequence", companion.ColumnSortSequence);
        AppendStaticBooleanValueAttribute(html, "show-sort-icon", companion.ShowSortIcon);
        AppendStaticBooleanValueAttribute(html, "show-sort-index", companion.ShowSortIndex);
        AppendStaticBooleanValueAttribute(html, "shorten-cell-contents", companion.ShortenCellContents);
        AppendStaticBooleanValueAttribute(html, "shorten-column-titles", companion.ShortenColumnTitles);
        AppendStaticAttribute(html, "cell-padding-top", companion.CellPaddingTop);
        AppendStaticAttribute(html, "cell-padding-right", companion.CellPaddingRight);
        AppendStaticAttribute(html, "cell-padding-bottom", companion.CellPaddingBottom);
        AppendStaticAttribute(html, "cell-padding-left", companion.CellPaddingLeft);
        var columns = companion.Columns.Select(column => {
            var properties = new List<string>();
            AddTrendJsonNumber(properties, "mode", column.Mode);
            AddTrendJsonNumber(properties, "infoBlock", column.InfoBlock);
            AddTrendJsonString(properties, "name", column.Name);
            AddTrendJsonString(properties, "header", column.HeaderText?.GetText(context.CultureInfo));
            AddTrendJsonString(properties, "alignment", column.Alignment?.StaticValue.ToString());
            AddTrendJsonNumber(properties, "sortDirection", column.SortDirection);
            AddTrendJsonNumber(properties, "sortIndex", column.SortIndex);
            AddTrendJsonBoolean(properties, "visible", column.Visible?.StaticValue);
            AddTrendJsonNumber(properties, "width", column.Width?.StaticValue);
            AddTrendJsonBoolean(properties, "useSourceFormat", column.UseSourceFormat);
            AddTrendJsonNumber(properties, "decimalPlaces", column.DecimalPlaces);
            AddTrendJsonBoolean(properties, "automaticDecimalPlaces", column.AutomaticDecimalPlaces);
            AddTrendJsonBoolean(properties, "exponentialFormat", column.ExponentialFormat);
            AddTrendJsonString(properties, "timeFormat", column.TimeFormat);
            AddTrendJsonString(properties, "dateFormat", column.DateFormat);
            AddTrendJsonBoolean(properties, "showDate", column.ShowDate);
            AddTrendJsonString(properties, "durationFormat", column.DurationFormat);
            return "{" + string.Join(",", properties) + "}";
        });
        AppendAttribute(html, "columns", "[" + string.Join(",", columns) + "]");
        html.Append("></hmi-trend-companion>");
    }

    private static void AppendTrendControl(StringBuilder html, HmiTrendControlBase trendControl, HmiHtmlConvertContext context)
    {
        html.Append("<hmi-trend-control");
        if (context.Options.TrendSnapshot?.Invoke(trendControl) is { } snapshot)
            AppendAttribute(html, "runtime-data", RuntimeJson(snapshot));
        AppendCommonAttributes(html, trendControl, context, additionalStyle: CreateTrendControlStyle(trendControl, context));
        AppendAttribute(html, "data-window-resizable", ResolvePropertyPreview(trendControl.Resizable, context));
        AppendAttribute(html, "data-window-movable", ResolvePropertyPreview(trendControl.Movable, context));
        AppendAttribute(html, "data-window-closeable", ResolvePropertyPreview(trendControl.Closeable, context));
        AppendAttribute(html, "control-name", trendControl.Name);
        AppendAttribute(html, "type-name", trendControl is HmiFunctionTrendControl ? "Function trend control" : "Trend control");
        AppendStaticAttribute(html, "chart-style", trendControl is HmiFunctionTrendControl
            ? HmiProperty.Static(HmiTrendChartStyle.XYPlot) : trendControl.ChartStyle);
        AppendAttribute(html, "chart-title", trendControl.ChartTitleText?.GetText(context.CultureInfo) ?? trendControl.ChartTitle, preserveEmpty: true);
        AppendStaticAttribute(html, "window-background-color", trendControl.WindowBackgroundColor);
        AppendStaticBooleanValueAttribute(html, "display-chart-title", trendControl.DisplayChartTitle);
        AppendStaticBooleanValueAttribute(html, "show-toolbar", trendControl.ShowToolbar);
        AppendStaticBooleanValueAttribute(html, "show-toolbar-tooltips", trendControl.ShowToolbarTooltips);
        AppendStaticAttribute(html, "toolbar-alignment", trendControl.ToolbarAlignment);
        AppendStaticBooleanValueAttribute(html, "use-toolbar-background-color", trendControl.UseToolbarBackgroundColor);
        AppendStaticAttribute(html, "toolbar-background-color", trendControl.ToolbarBackgroundColor);
        AppendStaticAttribute(html, "toolbar-button-size", trendControl.ToolbarButtonSize);
        AppendAttribute(html, "toolbar-buttons", FormatTrendToolbarButtons(trendControl.ToolbarButtons, context.CultureInfo));
        AppendAttribute(html, "export-file-name", trendControl.ExportFileName);
        AppendAttribute(html, "export-format-name", trendControl.ExportFormatName);
        AppendStaticAttribute(html, "export-selection", trendControl.ExportSelection);
        AppendStaticBooleanValueAttribute(html, "export-show-dialog", trendControl.ExportShowDialog);
        AppendStaticBooleanValueAttribute(html, "export-file-name-changeable", trendControl.ExportFileNameChangeable);
        AppendStaticBooleanValueAttribute(html, "show-status-bar", trendControl.ShowStatusBar);
        AppendAttribute(html, "status-bar-text", trendControl.StatusBarText?.GetText(context.CultureInfo), preserveEmpty: true);
        AppendStaticBooleanValueAttribute(html, "show-status-bar-tooltips", trendControl.ShowStatusBarTooltips);
        AppendAttribute(html, "status-bar-panels", FormatTrendStatusBarPanels(trendControl.StatusBarPanels, context.CultureInfo));
        AppendStaticBooleanValueAttribute(html, "use-status-bar-background-color", trendControl.UseStatusBarBackgroundColor);
        AppendStaticBooleanValueAttribute(html, "display-pen-icons", trendControl.DisplayPenIcons);
        AppendStaticBooleanValueAttribute(html, "use-trend-name-as-label", trendControl.UseTrendNameAsLabel);
        AppendStaticBooleanValueAttribute(html, "display-value-bar", trendControl.DisplayValueBar);
        AppendStaticBooleanValueAttribute(html, "use-graphic-value-bar", trendControl.UseGraphicValueBar);
        AppendStaticAttribute(html, "value-bar-color", trendControl.ValueBarColor);
        AppendStaticAttribute(html, "value-bar-width", trendControl.ValueBarWidth);
        AppendStaticBooleanValueAttribute(html, "show-value-bar-in-x-axis", trendControl.ShowValueBarInXAxis);
        AppendStaticBooleanValueAttribute(html, "display-statistic-rulers", trendControl.DisplayStatisticRulers);
        AppendStaticBooleanValueAttribute(html, "use-graphic-statistic-rulers", trendControl.UseGraphicStatisticRulers);
        AppendStaticAttribute(html, "statistic-ruler-color", trendControl.StatisticRulerColor);
        AppendStaticAttribute(html, "statistic-ruler-width", trendControl.StatisticRulerWidth);
        AppendStaticBooleanValueAttribute(html, "display-scroll-mechanism", trendControl.DisplayScrollMechanism);
        AppendStaticAttribute(html, "scroll-bar-visibility", trendControl.ScrollBarVisibility, context);
        AppendStaticBooleanValueAttribute(html, "chart-live-mode", trendControl.ChartLiveMode);
        AppendStaticBooleanValueAttribute(html, "auto-scale", trendControl.AutoScale);
        AppendStaticBooleanValueAttribute(html, "x-axis-scale-visible", trendControl.XAxisScaleVisible);
        AppendStaticAttribute(html, "x-axis-color", trendControl.XAxisColor);
        AppendStaticBooleanValueAttribute(html, "x-axis-in-trend-color", trendControl.XAxisInTrendColor);
        AppendStaticAttribute(html, "x-axis-alignment", trendControl.XAxisAlignment);
        AppendAttribute(html, "x-axis-label", trendControl.XAxisLabelText?.GetText(context.CultureInfo) ?? trendControl.XAxisLabel);
        AppendStaticBooleanValueAttribute(html, "x-axis-date-visible", trendControl.XAxisDateVisible);
        AppendStaticAttribute(html, "x-axis-date-format", trendControl.XAxisDateFormat);
        AppendStaticBooleanValueAttribute(html, "x-axis-flipped", trendControl.XAxisFlipped);
        AppendStaticBooleanValueAttribute(html, "x-axis-vertical", trendControl.XAxisVertical);
        AppendStaticAttribute(html, "time-format", trendControl.TimeFormat);
        AppendStaticAttribute(html, "time-base", trendControl.TimeBase);
        AppendAttribute(html, "project-time-zone", trendControl.ProjectTimeZoneId);
        AppendStaticBooleanValueAttribute(html, "display-milliseconds", trendControl.DisplayMilliseconds);
        AppendStaticAttribute(html, "x-axis-time-span", trendControl.XAxisTimeSpan);
        AppendAttribute(html, "x-axis-time-span-unit", trendControl.XAxisTimeSpanUnit);
        AppendStaticBooleanValueAttribute(html, "x-axis-grid-visible", trendControl.XAxisGridVisible);
        AppendStaticBooleanValueAttribute(html, "major-grid-visible", trendControl.MajorGridVisible);
        AppendStaticAttribute(html, "major-grid-color", trendControl.MajorGridColor);
        AppendStaticBooleanValueAttribute(html, "minor-grid-visible", trendControl.MinorGridVisible);
        AppendStaticAttribute(html, "minor-grid-color", trendControl.MinorGridColor);
        AppendStaticBooleanValueAttribute(html, "grid-in-trend-color", trendControl.GridInTrendColor);
        AppendStaticBooleanValueAttribute(html, "foreground-trend-grid", trendControl.ForegroundTrendGrid);
        AppendStaticBooleanValueAttribute(html, "y-axis-scale-visible", trendControl.YAxisScaleVisible);
        AppendStaticAttribute(html, "y-axis-color", trendControl.YAxisColor);
        AppendStaticBooleanValueAttribute(html, "y-axis-in-trend-color", trendControl.YAxisInTrendColor);
        AppendStaticAttribute(html, "y-axis-alignment", trendControl.YAxisAlignment);
        AppendAttribute(html, "y-axis-label", trendControl.YAxisLabelText?.GetText(context.CultureInfo) ?? trendControl.YAxisLabel);
        AppendStaticBooleanValueAttribute(html, "y-axis-grid-visible", trendControl.YAxisGridVisible);
        AppendStaticBooleanValueAttribute(html, "show-percentage-axis", trendControl.ShowPercentageAxis);
        AppendStaticAttribute(html, "percentage-axis-color", trendControl.PercentageAxisColor);
        AppendStaticAttribute(html, "percentage-axis-alignment", trendControl.PercentageAxisAlignment);
        AppendStaticAttribute(html, "minimum-value", trendControl.MinimumValue);
        AppendStaticAttribute(html, "maximum-value", trendControl.MaximumValue);
        AppendStaticAttribute(html, "y-axis-decimal-places", trendControl.YAxisDecimalPlaces);
        AppendAttribute(html, "pens", FormatTrendPens(trendControl.Pens, context.CultureInfo));
        AppendAttribute(html, "value-axes", FormatTrendValueAxes(trendControl.ValueAxes, context.CultureInfo));
        AppendAttribute(html, "x-value-axes", FormatTrendXValueAxes(trendControl.XValueAxes));
        if (trendControl is HmiFunctionTrendControl function && context.Options.FunctionTrendSeries?.Invoke(function) is { } series)
            AppendAttribute(html, "xy-runtime-data", System.Text.Json.JsonSerializer.Serialize(series.Select(trend => new
            {
                number = trend.Number,
                points = trend.Points.Select(point => new
                {
                    x = point.X is double x && IsFinite(x) ? x : (double?)null,
                    y = point.Y is double y && IsFinite(y) ? y : (double?)null,
                    quality = point.Quality,
                    breakBefore = point.BreakBefore
                })
            })));
        AppendAttribute(html, "trend-windows", FormatTrendWindows(trendControl.TrendWindows));
        AppendStaticBooleanValueAttribute(html, "connect-trend-windows", trendControl.ConnectTrendWindows);
        AppendStaticAttribute(html, "trend-window-divider-width", trendControl.TrendWindowDividerWidth);
        AppendStaticAttribute(html, "trend-window-divider-color", trendControl.TrendWindowDividerColor);
        if (trendControl.ReverseTrendWindowOrder)
            AppendAttribute(html, "reverse-trend-window-order", "true");
        AppendAttribute(html, "time-axes", FormatTrendTimeAxes(trendControl.TimeAxes, context.CultureInfo));
        AppendAttribute(html, "data-table-header-background-color", ResolvePropertyPreview(trendControl.HeaderBackgroundColor, context));
        AppendAttribute(html, "data-table-header-foreground-color", ResolvePropertyPreview(trendControl.HeaderForegroundColor, context));
        AppendAttribute(html, "data-table-header-border-color", ResolvePropertyPreview(trendControl.HeaderBorderColor, context));
        AppendAttribute(html, "data-table-header-border-width", ResolvePropertyPreview(trendControl.HeaderBorderWidth, context));
        AppendAttribute(html, "data-table-background-color", ResolvePropertyPreview(trendControl.ContentBackgroundColor, context));
        AppendAttribute(html, "data-table-foreground-color", ResolvePropertyPreview(trendControl.ContentForegroundColor, context));
        AppendAttribute(html, "data-table-grid-lines-visible", ResolvePropertyPreview(trendControl.ShowTableGridLines, context));
        AppendAttribute(html, "data-table-grid-line-color", ResolvePropertyPreview(trendControl.TableGridLineColor, context));
        AppendAttribute(html, "data-table-alternating-row-background-color", ResolvePropertyPreview(trendControl.AlternatingRowBackgroundColor, context));
        html.Append("></hmi-trend-control>");
    }

    private static string CreateControlWindowStyle(
        HmiWindowBase window,
        HmiHtmlConvertContext context,
        string baseStyle)
    {
        if (window.Resizable is null || !ResolveStaticValue(window.Resizable, context))
            return baseStyle;
        return baseStyle + "resize: both;";
    }

    private static string CreateAlarmControlStyle(HmiAlarmControl alarmControl, HmiHtmlConvertContext context, HmiAlarmColumnSet? set)
    {
        var style = new StringBuilder(CreateControlWindowStyle(
            alarmControl,
            context,
            "display: flex; flex-direction: column;"));
        var horizontalOverflow = alarmControl.ShowHorizontalScrollbar is not null &&
            ResolveStaticValue(alarmControl.ShowHorizontalScrollbar, context) ? "auto" : "hidden";
        var verticalOverflow = alarmControl.ShowVerticalScrollbar is not null &&
            ResolveStaticValue(alarmControl.ShowVerticalScrollbar, context) ? "auto" : "hidden";
        horizontalOverflow = ScrollBarOverflow(set?.HorizontalScrollBarVisibility,
            ScrollBarOverflow(alarmControl.HorizontalScrollBarVisibility, horizontalOverflow));
        verticalOverflow = ScrollBarOverflow(set?.VerticalScrollBarVisibility,
            ScrollBarOverflow(alarmControl.VerticalScrollBarVisibility, verticalOverflow));
        style.Append("overflow-x: ").Append(horizontalOverflow).Append(';')
            .Append("overflow-y: ").Append(verticalOverflow).Append(';');
        if (alarmControl.GridLineColor is not null)
        {
            var gridLineColor = ResolveStaticValue(alarmControl.GridLineColor, context);
            style.Append("--hmi-grid-line-color: ").Append(ToCss(gridLineColor)).Append(';');
        }
        AppendFontStyle(style, alarmControl.ContentFont?.GetForCulture(context.CultureInfo?.LCID));
        return style.ToString();

        static string ScrollBarOverflow(HmiProperty<int>? property, string fallback) =>
            TryGetStaticValue(property, out var mode) ? mode switch { 0 => "auto", 1 => "scroll", 2 => "hidden", _ => fallback } : fallback;
    }

    private static void AppendAlarmSortingHeading(StringBuilder html, HmiAlarmColumn column, HmiHtmlConvertContext context,
        string heading, bool showIcon, bool showIndex, bool allowResize, bool canToggleAutoScroll, bool autoScroll)
    {
        var mode = ResolveStaticValue(column.SortMode, context);
        var index = ResolveStaticValue(column.SortIndex, context);
        if (mode is not (1 or 2) || index <= 0)
        {
            AppendGridHeaderText(html, heading, column.HeaderTextTrimming);
            return;
        }

        var priority = index.ToString(CultureInfo.InvariantCulture);
        var direction = mode == 1 ? "Ascending" : "Descending";
        html.Append("<span style=\"display: flex; align-items: center; gap: 0.25em;");
        if (allowResize) html.Append("padding-inline-end: 7px;");
        html.Append("\"><span style=\"flex: 1 1 auto; min-width: 0; overflow: hidden;\">");
        AppendGridHeaderText(html, heading, column.HeaderTextTrimming);
        html.Append("</span><span class=\"hmi-alarm-sort-indicator\" role=\"img\" style=\"flex: none; white-space: nowrap;\"");
        var label = $"Configured sort: {direction}";
        var indexVisible = showIndex && !autoScroll;
        AppendAttribute(html, "aria-label", indexVisible ? $"{label}, priority {priority}" : label);
        if (showIndex && canToggleAutoScroll)
        {
            AppendAttribute(html, "data-alarm-sort-label", label);
            AppendAttribute(html, "data-alarm-sort-has-icon", showIcon ? "true" : "false");
            if (!showIcon && autoScroll) html.Append(" hidden");
        }
        html.Append('>');
        if (showIcon) html.Append(mode == 1 ? '▲' : '▼');
        if (showIndex && canToggleAutoScroll)
        {
            html.Append("<span data-alarm-sort-priority=\"\"");
            if (autoScroll) html.Append(" hidden");
            html.Append('>').Append(priority).Append("</span>");
        }
        else if (indexVisible) html.Append(priority);
        html.Append("</span></span>");
    }

    private static void AppendAlarmViewSettings(StringBuilder html, HmiAlarmColumnSet? set, HmiHtmlConvertContext context)
    {
        if (set is null) return;
        AppendAttribute(html, "data-column-set-name", set.Name, preserveEmpty: true);
        AppendAttribute(html, "data-view-allow-sort", ResolvePropertyPreview(set.AllowSort, context));
        AppendAttribute(html, "data-view-allow-filter", ResolvePropertyPreview(set.AllowFilter, context));
        AppendAttribute(html, "data-view-allow-column-reorder", ResolvePropertyPreview(set.AllowColumnReorder, context));
        AppendAttribute(html, "data-view-allow-column-resize", ResolvePropertyPreview(set.AllowColumnResize, context));
        AppendAttribute(html, "data-view-background-color", ResolvePropertyPreview(set.BackgroundColor, context));
        AppendAttribute(html, "data-view-foreground-color", ResolvePropertyPreview(set.ForegroundColor, context));
        AppendAttribute(html, "data-view-header-background-color", ResolvePropertyPreview(set.HeaderBackgroundColor, context));
        AppendAttribute(html, "data-view-header-foreground-color", ResolvePropertyPreview(set.HeaderForegroundColor, context));
        AppendAttribute(html, "data-view-header-border-color", ResolvePropertyPreview(set.HeaderBorderColor, context));
        AppendAttribute(html, "data-view-grid-line-color", ResolvePropertyPreview(set.GridLineColor, context));
        AppendAttribute(html, "data-view-grid-line-width", ResolvePropertyPreview(set.GridLineWidth, context));
        AppendAttribute(html, "data-view-grid-line-visibility", ResolvePropertyPreview(set.GridLineVisibility, context));
        AppendAttribute(html, "data-view-cell-padding-left", ResolvePropertyPreview(set.CellPaddingLeft, context));
        AppendAttribute(html, "data-view-cell-padding-top", ResolvePropertyPreview(set.CellPaddingTop, context));
        AppendAttribute(html, "data-view-cell-padding-right", ResolvePropertyPreview(set.CellPaddingRight, context));
        AppendAttribute(html, "data-view-cell-padding-bottom", ResolvePropertyPreview(set.CellPaddingBottom, context));
        AppendAttribute(html, "data-view-row-height", ResolvePropertyPreview(set.RowHeight, context));
        AppendAttribute(html, "data-view-horizontal-scrollbar-visibility", ResolvePropertyPreview(set.HorizontalScrollBarVisibility, context));
        AppendAttribute(html, "data-view-vertical-scrollbar-visibility", ResolvePropertyPreview(set.VerticalScrollBarVisibility, context));
        AppendAttribute(html, "data-view-grid-selection-mode", ResolvePropertyPreview(set.GridSelectionMode, context));
        AppendAttribute(html, "data-view-select-full-row", ResolvePropertyPreview(set.SelectFullRow, context));
        AppendAttribute(html, "data-view-alternate-background-color", ResolvePropertyPreview(set.AlternateBackgroundColor, context));
        AppendAttribute(html, "data-view-alternate-foreground-color", ResolvePropertyPreview(set.AlternateForegroundColor, context));
        AppendAttribute(html, "data-view-selection-background-color", ResolvePropertyPreview(set.SelectionBackgroundColor, context));
        AppendAttribute(html, "data-view-selection-foreground-color", ResolvePropertyPreview(set.SelectionForegroundColor, context));
        AppendAttribute(html, "data-view-selection-border-color", ResolvePropertyPreview(set.SelectionBorderColor, context));
        AppendAttribute(html, "data-view-header-selection-background-color", ResolvePropertyPreview(set.HeaderSelectionBackgroundColor, context));
        AppendAttribute(html, "data-view-header-selection-foreground-color", ResolvePropertyPreview(set.HeaderSelectionForegroundColor, context));
        AppendAttribute(html, "data-view-selection-border-width", ResolvePropertyPreview(set.SelectionBorderWidth, context));
        AppendAttribute(html, "data-view-coloring-mode", ResolvePropertyPreview(set.ColoringMode, context));
        AppendAttribute(html, "data-view-column-header-type", ResolvePropertyPreview(set.ColumnHeaderType, context));
        AppendAttribute(html, "data-view-row-header-type", ResolvePropertyPreview(set.RowHeaderType, context));
        Font("content", set.ContentFont); Font("header", set.HeaderFont);

        void Font(string role, HmiFont? font)
        {
            if (font is null) return;
            var style = new StringBuilder();
            AppendFontStyle(style, font.GetForCulture(context.CultureInfo?.LCID), encodeName: false);
            AppendAttribute(html, "data-view-" + role + "-font-style", style.ToString(), preserveEmpty: true);
        }
    }

    private static void AppendAlarmMessageBlocks(StringBuilder html, HmiAlarmControl control, HmiHtmlConvertContext context)
    {
        if (control.MessageBlocks.Count == 0) return;
        html.Append("<details class=\"hmi-alarm-message-blocks\" style=\"flex: 0 0 auto;\"><summary>Configured message blocks</summary><table><thead><tr><th>Name</th><th>Caption</th><th>Date format</th><th>Time format</th></tr></thead><tbody>");
        foreach (var block in control.MessageBlocks)
        {
            html.Append("<tr");
            AppendAttribute(html, "data-message-block-name", block.Name, preserveEmpty: true);
            AppendAttribute(html, "data-alignment", ResolvePropertyPreview(block.Alignment, context));
            AppendAttribute(html, "data-decimal-places", ResolvePropertyPreview(block.DecimalPlaces, context));
            AppendAttribute(html, "data-leading-zeros", ResolvePropertyPreview(block.LeadingZeros, context));
            AppendAttribute(html, "data-automatic-decimal-places", ResolvePropertyPreview(block.AutomaticDecimalPlaces, context));
            AppendAttribute(html, "data-exponential-format", ResolvePropertyPreview(block.ExponentialFormat, context));
            AppendAttribute(html, "data-show-date", ResolvePropertyPreview(block.ShowDate, context));
            html.Append("><td>").Append(WebUtility.HtmlEncode(block.Name)).Append("</td><td>").Append(WebUtility.HtmlEncode(block.Caption?.GetText(context.CultureInfo)))
                .Append("</td><td>").Append(WebUtility.HtmlEncode(block.DateFormat)).Append("</td><td>").Append(WebUtility.HtmlEncode(block.TimeFormat)).Append("</td></tr>");
        }
        html.Append("</tbody></table></details>");
    }

    private static string CreateAlarmHeaderStyle(HmiAlarmControl alarmControl, HmiHtmlConvertContext context)
    {
        var style = new StringBuilder("min-height: 2em; flex: 0 0 auto; display: flex; align-items: center; border-bottom: 1px solid currentColor; padding: 2px 4px; font-weight: bold;");
        AppendColorStyle(style, "background-color", alarmControl.HeaderBackgroundColor);
        AppendColorStyle(style, "color", alarmControl.HeaderForegroundColor);
        if (alarmControl.HeaderBorderColor is not null)
            style.Append("border-bottom-color: ").Append(ToCss(ResolveStaticValue(alarmControl.HeaderBorderColor, context))).Append(';');
        AppendFontStyle(style, alarmControl.HeaderFont?.GetForCulture(context.CultureInfo?.LCID));
        return style.ToString();
    }

    private static string CreateAlarmTableStyle(HmiAlarmControl alarmControl, HmiHtmlConvertContext context, HmiAlarmColumnSet? set)
    {
        var style = new StringBuilder("width: 100%; border-collapse: collapse; table-layout: fixed;");
        var background = set?.BackgroundColor ?? alarmControl.TableBackgroundColor;
        var foreground = set?.ForegroundColor ?? alarmControl.TableForegroundColor;
        if (background is not null) style.Append("background-color: ").Append(ToCss(ResolveStaticValue(background, context))).Append(';');
        if (foreground is not null) style.Append("color: ").Append(ToCss(ResolveStaticValue(foreground, context))).Append(';');
        AppendFontStyle(style, set?.ContentFont?.GetForCulture(context.CultureInfo?.LCID));
        var alternatingBackground = set?.AlternateBackgroundColor ?? alarmControl.AlternatingRowBackgroundColor;
        var alternatingForeground = set?.AlternateForegroundColor ?? alarmControl.AlternatingRowForegroundColor;
        if (alternatingBackground is not null)
            style.Append("--hmi-alarm-alternating-row-background: ")
                .Append(ToCss(ResolveStaticValue(alternatingBackground, context))).Append(';');
        if (alternatingForeground is not null)
            style.Append("--hmi-alarm-alternating-row-foreground: ")
                .Append(ToCss(ResolveStaticValue(alternatingForeground, context))).Append(';');
        return style.ToString();
    }

    private static string CreateAlarmGridCellStyle(HmiAlarmControl alarmControl, HmiHtmlConvertContext context, HmiAlarmColumnSet? set)
    {
        var horizontal = alarmControl.ShowHorizontalGridLines is null || ResolveStaticValue(alarmControl.ShowHorizontalGridLines, context);
        var vertical = alarmControl.ShowVerticalGridLines is null || ResolveStaticValue(alarmControl.ShowVerticalGridLines, context);
        var width = alarmControl.GridLineWidth is null
            ? 1d
            : Math.Max(0d, ResolveStaticValue(alarmControl.GridLineWidth, context));
        if (TryGetStaticValue(set?.GridLineVisibility, out var mode))
        {
            if (mode == 0) { horizontal = false; vertical = false; }
            else if (mode == 1) { horizontal = false; vertical = true; }
            else if (mode == 2) { horizontal = true; vertical = false; }
        }
        if (TryGetStaticValue(set?.GridLineWidth, out var configuredWidth) && IsFinite(configuredWidth) && configuredWidth >= 0) width = configuredWidth;
        var style = new StringBuilder($"border-style: solid; border-color: var(--hmi-grid-line-color, currentColor); border-width: {(horizontal ? ToCss(width) : "0")}px {(vertical ? ToCss(width) : "0")}px;");
        AppendColorStyle(style, "border-color", set?.GridLineColor);
        Padding("top", set?.CellPaddingTop ?? alarmControl.CellPaddingTop); Padding("right", set?.CellPaddingRight ?? alarmControl.CellPaddingRight);
        Padding("bottom", set?.CellPaddingBottom ?? alarmControl.CellPaddingBottom); Padding("left", set?.CellPaddingLeft ?? alarmControl.CellPaddingLeft);
        return style.ToString();

        void Padding(string side, HmiProperty<double>? property)
        {
            if (property is null) return;
            var value = ResolveStaticValue(property, context);
            if (IsFinite(value) && value >= 0) style.Append("padding-").Append(side).Append(": ").Append(ToCss(value)).Append("px;");
        }
    }

    private static void AppendAlarmSelectionRectangleStyle(
        StringBuilder style,
        HmiAlarmControl alarmControl,
        HmiHtmlConvertContext context)
    {
        if (alarmControl.SelectionRectangleMode is null ||
            ResolveStaticValue(alarmControl.SelectionRectangleMode, context) == 0)
            return;

        var width = alarmControl.SelectionRectangleWidth is null
            ? 1d
            : Math.Max(0d, ResolveStaticValue(alarmControl.SelectionRectangleWidth, context));
        style.Append("outline: ").Append(ToCss(width)).Append("px solid ");
        if (alarmControl.UseAutomaticSelectionRectangleColor is not null &&
            ResolveStaticValue(alarmControl.UseAutomaticSelectionRectangleColor, context))
            style.Append("currentColor");
        else if (alarmControl.SelectionRectangleColor is not null)
            style.Append(ToCss(ResolveStaticValue(alarmControl.SelectionRectangleColor, context)));
        else
            style.Append("currentColor");
        style.Append(";outline-offset: -").Append(ToCss(width)).Append("px;");
    }

    private static string CreateAlarmShorteningStyle(HmiProperty<bool>? property, HmiHtmlConvertContext context)
    {
        if (property is null) return string.Empty;
        return ResolveStaticValue(property, context)
            ? "overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"
            : "overflow: hidden; text-overflow: clip;";
    }

    private static void AppendGridColumnTextTrimmingMetadata(StringBuilder html,
        IEnumerable<(string? Name, HmiProperty<int>? Header, HmiProperty<int>? Content)> columns, HmiHtmlConvertContext context, string? columnSetName = null)
    {
        var list = columns.ToArray();
        if (!list.Any(column => column.Header != null || column.Content != null)) return;
        html.Append("<template class=\"hmi-grid-column-text-trimming\"");
        AppendAttribute(html, "data-column-set-name", columnSetName, preserveEmpty: true);
        html.Append('>');
        for (var index = 0; index < list.Length; index++)
        {
            var column = list[index];
            html.Append("<div");
            AppendAttribute(html, "data-column-index", index.ToString(CultureInfo.InvariantCulture));
            AppendAttribute(html, "data-column-source-name", column.Name, preserveEmpty: true);
            AppendAttribute(html, "data-header-text-trimming", ResolvePropertyPreview(column.Header, context));
            AppendAttribute(html, "data-content-text-trimming", ResolvePropertyPreview(column.Content, context));
            html.Append("></div>");
        }
        html.Append("</template>");
    }

    private static string CreateGridHeaderTextTrimmingStyle(HmiProperty<int>? trimming)
    {
        if (!TryGetStaticValue(trimming, out var value)) return string.Empty;
        return value == 0 ? "overflow: visible;text-overflow: clip;white-space: normal;"
            : value == 1 ? "overflow: hidden;text-overflow: ellipsis;white-space: nowrap;" : string.Empty;
    }

    private static void AppendGridHeaderText(StringBuilder html, string text, HmiProperty<int>? trimming)
    {
        var ellipsis = TryGetStaticValue(trimming, out var value) && value == 1;
        if (ellipsis) html.Append("<span style=\"display: block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;\">");
        html.Append(WebUtility.HtmlEncode(text));
        if (ellipsis) html.Append("</span>");
    }

    private static string CreateAlarmHeaderShadingStyle(HmiAlarmControl alarmControl, HmiHtmlConvertContext context)
    {
        if (!ResolveStaticValue(alarmControl.UseTableHeaderShading, context))
            return string.Empty;

        var shadows = new List<string>(2);
        if (alarmControl.TableHeaderLightShadowColor is { } light)
            shadows.Add("inset 1px 1px 0 " + ToCss(ResolveStaticValue(light, context)));
        if (alarmControl.TableHeaderDarkShadowColor is { } dark)
            shadows.Add("inset -1px -1px 0 " + ToCss(ResolveStaticValue(dark, context)));
        return shadows.Count > 0 ? $"box-shadow: {string.Join(", ", shadows)};" : string.Empty;
    }

    private static string CreateAlarmTableHeaderCellStyle(
        HmiAlarmControl alarmControl,
        HmiHtmlConvertContext context,
        string gridCellStyle,
        HmiAlarmColumnSet? set)
    {
        var style = new StringBuilder(gridCellStyle);
        style.Append(CreateAlarmShorteningStyle(alarmControl.ShortenColumnTitles, context));
        AppendColorStyle(style, "background-color", set?.HeaderBackgroundColor ?? alarmControl.TableHeaderBackgroundColor);
        AppendColorStyle(style, "color", set?.HeaderForegroundColor ?? alarmControl.TableHeaderForegroundColor);
        if (alarmControl.TableHeaderHorizontalAlignment is not null)
            style.Append("text-align: ")
                .Append(ToCss(ResolveStaticValue(alarmControl.TableHeaderHorizontalAlignment, context))).Append(';');
        AppendColorStyle(style, "border-color", set?.HeaderBorderColor ?? alarmControl.TableHeaderBorderColor);
        if (alarmControl.TableHeaderBorderWidth is not null)
            style.Append("border-width: ")
                .Append(ToCss(Math.Max(0d, ResolveStaticValue(alarmControl.TableHeaderBorderWidth, context))))
                .Append("px;");
        if (set?.RowHeight is not null && ResolveStaticValue(set.RowHeight, context) > 0)
            style.Append($"height: {ToCss(ResolveStaticValue(set.RowHeight, context))}px;");
        var headerFont = (set?.HeaderFont ?? alarmControl.HeaderFont)?.GetForCulture(context.CultureInfo?.LCID);
        AppendFontStyle(style, headerFont);
        if (headerFont?.Bold.GetStaticValue() is false && headerFont.Weight.GetStaticValue() is not > 0) style.Append("font-weight: normal;");
        return style.ToString();
    }

    private static string CreateTrendControlStyle(HmiTrendControlBase trendControl, HmiHtmlConvertContext context)
    {
        var style = new StringBuilder(CreateControlWindowStyle(trendControl, context, "overflow: hidden;"));
        AppendFontVariables(style, "content", trendControl.ContentFont?.GetForCulture(context.CultureInfo?.LCID));
        AppendFontVariables(style, "header", trendControl.HeaderFont?.GetForCulture(context.CultureInfo?.LCID));
        AppendFontVariables(style, "toolbar", trendControl.ToolbarFont?.GetForCulture(context.CultureInfo?.LCID));
        AppendColorStyle(style, "--hmi-trend-toolbar-foreground", trendControl.ToolbarForegroundColor);
        AppendFontVariables(style, "status", trendControl.StatusBarFont?.GetForCulture(context.CultureInfo?.LCID));
        if (trendControl.ToolbarBackgroundColor is not null &&
            (trendControl.UseToolbarBackgroundColor is null || ResolveStaticValue(trendControl.UseToolbarBackgroundColor, context)))
            style.Append("--hmi-trend-toolbar-background: ")
                .Append(ToCss(ResolveStaticValue(trendControl.ToolbarBackgroundColor, context))).Append(';');
        if (trendControl.ToolbarButtonSize is not null)
        {
            var toolbarButtonSize = ResolveStaticValue(trendControl.ToolbarButtonSize, context);
            style.Append("--hmi-trend-toolbar-button-size: ")
                .Append(Math.Max(1, toolbarButtonSize == 0 ? 28 : toolbarButtonSize)).Append("px;");
        }
        if (trendControl.StatusBarBackgroundColor is not null &&
            (trendControl.UseStatusBarBackgroundColor is null || ResolveStaticValue(trendControl.UseStatusBarBackgroundColor, context)))
            style.Append("--hmi-trend-status-background: ")
                .Append(ToCss(ResolveStaticValue(trendControl.StatusBarBackgroundColor, context))).Append(';');
        if (trendControl.StatusBarForegroundColor is not null)
            style.Append("--hmi-trend-status-foreground: ")
                .Append(ToCss(ResolveStaticValue(trendControl.StatusBarForegroundColor, context))).Append(';');
        if (trendControl.PercentageAxisColor is not null)
            style.Append("--hmi-trend-percentage-axis-color: ")
                .Append(ToCss(ResolveStaticValue(trendControl.PercentageAxisColor, context))).Append(';');
        if (trendControl.ValueBarColor is not null)
            style.Append("--hmi-trend-value-bar-color: ")
                .Append(ToCss(ResolveStaticValue(trendControl.ValueBarColor, context))).Append(';');
        if (trendControl.ValueBarWidth is not null)
            style.Append("--hmi-trend-value-bar-width: ")
                .Append(Math.Max(0, ResolveStaticValue(trendControl.ValueBarWidth, context)).ToString(System.Globalization.CultureInfo.InvariantCulture))
                .Append("px;");
        if (trendControl.MajorGridColor is not null)
            style.Append("--hmi-trend-major-grid-color: ")
                .Append(ToCss(ResolveStaticValue(trendControl.MajorGridColor, context))).Append(';');
        if (trendControl.MinorGridColor is not null)
            style.Append("--hmi-trend-minor-grid-color: ")
                .Append(ToCss(ResolveStaticValue(trendControl.MinorGridColor, context))).Append(';');
        if (trendControl.XAxisColor is not null)
            style.Append("--hmi-trend-x-axis-color: ")
                .Append(ToCss(ResolveStaticValue(trendControl.XAxisColor, context))).Append(';');
        if (trendControl.YAxisColor is not null)
            style.Append("--hmi-trend-y-axis-color: ")
                .Append(ToCss(ResolveStaticValue(trendControl.YAxisColor, context))).Append(';');
        return style.ToString();
    }

    private static void AppendFontVariables(StringBuilder style, string role, HmiFont? font)
    {
        if (font is null)
            return;
        var prefix = $"--hmi-trend-{role}-";
        var name = font.Name.GetStaticValue();
        if (!string.IsNullOrWhiteSpace(name))
            style.Append(prefix).Append("font-family: ").Append(WebUtility.HtmlEncode(name)).Append(';');
        if (TryGetStaticValue(font.Size, out var size))
            style.Append(prefix).Append("font-size: ").Append(ToCss(size)).Append("px;");
        if (font.Weight.GetStaticValue() is { } weight && weight > 0)
            style.Append(prefix).Append("font-weight: ").Append(weight.ToString(CultureInfo.InvariantCulture)).Append(';');
        else if (font.Bold.GetStaticValueOrDefault())
            style.Append(prefix).Append("font-weight: bold;");
        if (font.Italic.GetStaticValueOrDefault())
            style.Append(prefix).Append("font-style: italic;");
        var decorations = new List<string>();
        if (font.Underline.GetStaticValueOrDefault())
            decorations.Add("underline");
        if (font.Strikethrough.GetStaticValueOrDefault())
            decorations.Add("line-through");
        if (role == "toolbar")
        {
            if (font.Italic?.StaticValue == false) style.Append(prefix).Append("font-style: normal;");
            if (font.Bold?.StaticValue == false && (font.Weight?.StaticValue ?? 0) <= 0) style.Append(prefix).Append("font-weight: normal;");
            if (font.Underline?.StaticValue == false && font.Strikethrough?.StaticValue == false) style.Append(prefix).Append("text-decoration: none;");
        }
        if (decorations.Count > 0)
            style.Append(prefix).Append("text-decoration: ").Append(string.Join(" ", decorations)).Append(';');
    }

    private static void AppendToolbarFontStyle(StringBuilder style, HmiFont? font)
    {
        AppendFontStyle(style, font);
        if (font?.Italic?.StaticValue == false) style.Append("font-style: normal;");
        if (font?.Bold?.StaticValue == false && (font.Weight?.StaticValue ?? 0) <= 0) style.Append("font-weight: normal;");
        if (font?.Underline?.StaticValue == false && font.Strikethrough?.StaticValue == false) style.Append("text-decoration: none;");
    }

    private static void AppendFontStyle(StringBuilder style, HmiFont? font, bool encodeName = true)
    {
        if (font is null)
            return;
        var name = font.Name.GetStaticValue();
        if (!string.IsNullOrWhiteSpace(name))
            style.Append("font-family: ").Append(encodeName ? WebUtility.HtmlEncode(name) : name).Append(';');
        if (TryGetStaticValue(font.Size, out var size))
            style.Append("font-size: ").Append(ToCss(size)).Append("px;");
        if (font.Weight.GetStaticValue() is { } weight && weight > 0)
            style.Append("font-weight: ").Append(weight.ToString(CultureInfo.InvariantCulture)).Append(';');
        else if (font.Bold.GetStaticValueOrDefault())
            style.Append("font-weight: bold;");
        if (font.Italic.GetStaticValueOrDefault())
            style.Append("font-style: italic;");
        var decorations = new List<string>();
        if (font.Underline.GetStaticValueOrDefault())
            decorations.Add("underline");
        if (font.Strikethrough.GetStaticValueOrDefault())
            decorations.Add("line-through");
        if (decorations.Count > 0)
            style.Append("text-decoration: ").Append(string.Join(" ", decorations)).Append(';');
    }

    private static void AppendColorStyle(StringBuilder style, string propertyName, HmiProperty<HmiColor>? property)
    {
        if (property?.StaticValue is { } color)
            style.Append(propertyName).Append(": ").Append(ToCss(color)).Append(';');
    }

    private static void AppendStaticBooleanValueAttribute(
        StringBuilder html,
        string name,
        HmiProperty<bool>? property)
    {
        if (property != null)
            AppendAttribute(html, name, property.StaticValue ? "true" : "false");
    }

    private static string? FormatTrendTimeAxes(IEnumerable<HmiTrendTimeAxis> axes, CultureInfo? cultureInfo)
    {
        var entries = axes.Select(axis =>
        {
            var properties = new List<string>();
            AddTrendJsonString(properties, "name", axis.Name);
            AddTrendJsonString(properties, "trendWindowName", axis.TrendWindowName);
            AddTrendJsonBoolean(properties, "visible", axis.Visible?.StaticValue);
            AddTrendJsonBoolean(properties, "showDate", axis.ShowDate?.StaticValue);
            AddTrendJsonString(properties, "dateFormat", axis.DateFormat?.StaticValue);
            AddTrendJsonString(properties, "color", axis.Color?.StaticValue is HmiColor color ? ToCss(color) : null);
            AddTrendJsonBoolean(properties, "inTrendColor", axis.InTrendColor?.StaticValue);
            AddTrendJsonString(properties, "alignment", axis.Alignment?.StaticValue.ToString());
            AddTrendJsonString(properties, "label", axis.LabelText?.GetText(cultureInfo) ?? axis.Label);
            AddTrendJsonString(properties, "timeFormat", axis.TimeFormat?.StaticValue.ToString());
            AddTrendJsonString(properties, "timeFormatPattern", axis.TimeFormatPattern?.StaticValue);
            AddTrendJsonBoolean(properties, "displayMilliseconds", axis.DisplayMilliseconds?.StaticValue);
            AddTrendJsonNumber(properties, "timeRangeBaseCode", axis.TimeRangeBaseCode?.StaticValue);
            AddTrendJsonNumber(properties, "timeRangeFactor", axis.TimeRangeFactor?.StaticValue);
            AddTrendJsonNumber(properties, "timeRangeBaseMilliseconds", axis.TimeRangeBaseMilliseconds?.StaticValue);
            AddTrendJsonNumber(properties, "timeSpan", axis.TimeSpan?.StaticValue);
            AddTrendJsonString(properties, "timeSpanUnit", axis.TimeSpanUnit);
            AddTrendJsonString(properties, "rangeType", axis.RangeType?.StaticValue.ToString());
            AddTrendJsonString(properties, "startTime", axis.StartTime?.StaticValue.ToString("O", CultureInfo.InvariantCulture));
            AddTrendJsonString(properties, "endTime", axis.EndTime?.StaticValue.ToString("O", CultureInfo.InvariantCulture));
            AddTrendJsonNumber(properties, "measurementPoints", axis.MeasurementPoints?.StaticValue);
            AddTrendJsonBoolean(properties, "refreshEnabled", axis.RefreshEnabled?.StaticValue);
            return "{" + string.Join(",", properties) + "}";
        }).ToArray();
        return entries.Length == 0 ? null : "[" + string.Join(",", entries) + "]";
    }

    private static string? FormatTrendXValueAxes(IEnumerable<HmiTrendXValueAxis> axes)
    {
        var entries = axes.Select(axis =>
        {
            var properties = new List<string>();
            AddTrendJsonString(properties, "name", axis.Name);
            AddTrendJsonString(properties, "trendWindowName", axis.TrendWindowName);
            AddTrendJsonString(properties, "label", axis.Label);
            AddTrendJsonBoolean(properties, "visible", axis.Visible?.StaticValue);
            AddTrendJsonBoolean(properties, "autoRange", axis.AutoRange?.StaticValue);
            AddTrendJsonBoolean(properties, "exponentialFormat", axis.ExponentialFormat?.StaticValue);
            AddTrendJsonNumber(properties, "minimum", axis.MinimumValue?.StaticValue);
            AddTrendJsonNumber(properties, "maximum", axis.MaximumValue?.StaticValue);
            AddTrendJsonNumber(properties, "divisionCount", axis.DivisionCount?.StaticValue);
            if (axis.AutoDecimalPlaces?.StaticValue != true)
                AddTrendJsonNumber(properties, "decimalPlaces", axis.DecimalPlaces?.StaticValue);
            AddTrendJsonNumber(properties, "scaleType", axis.ScaleType is null ? (double?)null : (int)axis.ScaleType.StaticValue);
            AddTrendJsonString(properties, "color", axis.Color?.StaticValue is HmiColor color ? ToCss(color) : null);
            AddTrendJsonString(properties, "alignment", axis.Alignment?.StaticValue.ToString());
            return "{" + string.Join(",", properties) + "}";
        }).ToArray();
        return entries.Length == 0 ? null : "[" + string.Join(",", entries) + "]";
    }

    private static string? FormatTrendWindows(IEnumerable<HmiTrendWindow> windows)
    {
        var entries = windows.Select(window =>
        {
            var properties = new List<string>();
            AddTrendJsonString(properties, "name", window.Name);
            AddTrendJsonBoolean(properties, "visible", window.Visible?.StaticValue);
            AddTrendJsonNumber(properties, "spacePortion", window.SpacePortion?.StaticValue);
            AddTrendJsonNumber(properties, "sizeFactor", window.SizeFactor?.StaticValue);
            AddTrendJsonString(properties, "backgroundColor", window.BackgroundColor?.StaticValue is HmiColor background ? ToCss(background) : null);
            AddTrendJsonBoolean(properties, "xAxisGridVisible", window.XAxisGridVisible?.StaticValue);
            AddTrendJsonBoolean(properties, "yAxisGridVisible", window.YAxisGridVisible?.StaticValue);
            AddTrendJsonBoolean(properties, "majorGridVisible", window.MajorGridVisible?.StaticValue);
            AddTrendJsonString(properties, "majorGridColor", window.MajorGridColor?.StaticValue is HmiColor major ? ToCss(major) : null);
            AddTrendJsonBoolean(properties, "minorGridVisible", window.MinorGridVisible?.StaticValue);
            AddTrendJsonString(properties, "minorGridColor", window.MinorGridColor?.StaticValue is HmiColor minor ? ToCss(minor) : null);
            AddTrendJsonBoolean(properties, "gridInTrendColor", window.GridInTrendColor?.StaticValue);
            AddTrendJsonBoolean(properties, "foregroundTrendGrid", window.ForegroundTrendGrid?.StaticValue);
            AddTrendJsonNumber(properties, "rulerLayer", window.RulerLayer?.StaticValue);
            AddTrendJsonBoolean(properties, "useGraphicValueBar", window.UseGraphicValueBar?.StaticValue);
            AddTrendJsonString(properties, "valueBarColor", window.ValueBarColor?.StaticValue is HmiColor ruler ? ToCss(ruler) : null);
            AddTrendJsonNumber(properties, "valueBarWidth", window.ValueBarWidth?.StaticValue);
            AddTrendJsonBoolean(properties, "useGraphicStatisticRulers", window.UseGraphicStatisticRulers?.StaticValue);
            AddTrendJsonString(properties, "statisticRulerColor", window.StatisticRulerColor?.StaticValue is HmiColor statistic ? ToCss(statistic) : null);
            AddTrendJsonNumber(properties, "statisticRulerWidth", window.StatisticRulerWidth?.StaticValue);
            return "{" + string.Join(",", properties) + "}";
        }).ToArray();
        return entries.Length == 0 ? null : "[" + string.Join(",", entries) + "]";
    }

    // Use the same axis wire fields as legacy per-pen configurations.
    private static string? FormatTrendValueAxes(IEnumerable<HmiTrendValueAxis> axes, CultureInfo? cultureInfo) =>
        FormatTrendPens(axes.Select((axis, index) => new HmiTrendPen
        {
            Number = index + 1, ValueAxisName = axis.Name, ValueAxisLabel = axis.LabelText?.GetText(cultureInfo) ?? axis.Label,
            TrendWindowName = axis.TrendWindowName,
            MinimumValue = axis.MinimumValue, MaximumValue = axis.MaximumValue,
            DecimalPlaces = axis.DecimalPlaces, AxisScaleType = axis.ScaleType,
            ValueAxisDivisionCount = axis.DivisionCount, ValueAxisAutoScale = axis.AutoScale,
            ExponentialFormat = axis.ExponentialFormat, AutoDecimalPlaces = axis.AutoDecimalPlaces,
            ValueAxisVisible = axis.Visible, ValueAxisColor = axis.Color,
            ValueAxisInTrendColor = axis.InTrendColor, ValueAxisAlignment = axis.Alignment
        }));

    private static string? FormatTrendPens(IEnumerable<HmiTrendPen> pens, CultureInfo? cultureInfo = null)
    {
        var entries = pens.Select(pen =>
        {
            var properties = new List<string>
            {
                "\"number\":" + pen.Number.ToString(CultureInfo.InvariantCulture)
            };
            AddTrendJsonString(properties, "name", pen.Name);
            AddTrendJsonString(properties, "label", pen.LabelText?.GetText(cultureInfo) ?? pen.Label);
            AddTrendJsonString(properties, "trendWindowName", pen.TrendWindowName);
            AddTrendJsonString(properties, "timeAxisName", pen.TimeAxisName);
            AddTrendJsonString(properties, "xValueAxisName", pen.XValueAxisName);
            AddTrendJsonString(properties, "xDataSourceName", pen.XDataSourceName);
            if (pen.XValueAxisName is not null || pen.XDataSourceName is not null)
                AddTrendJsonString(properties, "yDataSourceName", pen.DataSourceName);
            AddTrendJsonString(properties, "color", pen.Color?.StaticValue is HmiColor color ? ToCss(color) : null);
            AddTrendJsonBoolean(properties, "visible", pen.Visible?.StaticValue);
            AddTrendJsonNumber(properties, "width", pen.Width?.StaticValue);
            AddTrendJsonNumber(properties, "barWidthPercent", pen.BarWidthPercent?.StaticValue);
            AddTrendJsonNumber(properties, "lineType", pen.LineType?.StaticValue is HmiTrendLineType lineType ? (int)lineType : null);
            AddTrendJsonNumber(properties, "style", pen.Style?.StaticValue is HmiLineStyle style ? (int)style : null);
            AddTrendJsonBoolean(properties, "fill", pen.FillVisible?.StaticValue);
            AddTrendJsonString(properties, "fillColor", pen.FillColor?.StaticValue is HmiColor fillColor ? ToCss(fillColor) : null);
            AddTrendJsonBoolean(properties, "lowerLimitColoring", pen.LowerLimitColoring?.StaticValue);
            AddTrendJsonNumber(properties, "lowerLimit", pen.LowerLimitValue?.StaticValue);
            AddTrendJsonString(properties, "lowerLimitColor", pen.LowerLimitColor?.StaticValue is HmiColor lowerLimitColor ? ToCss(lowerLimitColor) : null);
            AddTrendJsonBoolean(properties, "upperLimitColoring", pen.UpperLimitColoring?.StaticValue);
            AddTrendJsonNumber(properties, "upperLimit", pen.UpperLimitValue?.StaticValue);
            AddTrendJsonString(properties, "upperLimitColor", pen.UpperLimitColor?.StaticValue is HmiColor upperLimitColor ? ToCss(upperLimitColor) : null);
            AddTrendJsonBoolean(properties, "uncertainColoring", pen.UncertainColoring?.StaticValue);
            AddTrendJsonString(properties, "uncertainColor", pen.UncertainColor?.StaticValue is HmiColor uncertainColor ? ToCss(uncertainColor) : null);
            AddTrendJsonBoolean(properties, "showAlarms", pen.ShowAlarms?.StaticValue);
            AddTrendJsonString(properties, "valueAlignment", pen.ValueAlignment?.StaticValue.ToString());
            AddTrendJsonString(properties, "marker", pen.Marker?.StaticValue);
            AddTrendJsonString(properties, "markerColor", pen.MarkerColor?.StaticValue is HmiColor markerColor ? ToCss(markerColor) : null);
            AddTrendJsonNumber(properties, "markerSize", pen.MarkerSize?.StaticValue);
            AddTrendJsonNumber(properties, "minimum", pen.MinimumValue?.StaticValue);
            AddTrendJsonNumber(properties, "maximum", pen.MaximumValue?.StaticValue);
            AddTrendJsonNumber(properties, "axisScaleType", pen.AxisScaleType?.StaticValue is HmiTrendAxisScaleType axisScaleType ? (int)axisScaleType : null);
            AddTrendJsonBoolean(properties, "exponentialFormat", pen.ExponentialFormat?.StaticValue);
            AddTrendJsonBoolean(properties, "autoDecimalPlaces", pen.AutoDecimalPlaces?.StaticValue);
            AddTrendJsonNumber(properties, "decimalPlaces", pen.DecimalPlaces?.StaticValue);
            AddTrendJsonNumber(properties, "valueAxisDivisionCount", pen.ValueAxisDivisionCount?.StaticValue);
            AddTrendJsonBoolean(properties, "valueAxisAutoScale", pen.ValueAxisAutoScale?.StaticValue);
            AddTrendJsonString(properties, "valueAxisName", pen.ValueAxisName);
            AddTrendJsonBoolean(properties, "valueAxisVisible", pen.ValueAxisVisible?.StaticValue);
            AddTrendJsonString(properties, "valueAxisColor", pen.ValueAxisColor?.StaticValue is HmiColor valueAxisColor ? ToCss(valueAxisColor) : null);
            AddTrendJsonBoolean(properties, "valueAxisInTrendColor", pen.ValueAxisInTrendColor?.StaticValue);
            AddTrendJsonString(properties, "valueAxisAlignment", pen.ValueAxisAlignment?.StaticValue.ToString());
            AddTrendJsonString(properties, "valueAxisLabel", pen.ValueAxisLabelText?.GetText(cultureInfo) ?? pen.ValueAxisLabel);
            AddTrendJsonString(properties, "unit", pen.EngineeringUnitText?.GetText(cultureInfo) ?? pen.EngineeringUnit);
            return "{" + string.Join(",", properties) + "}";
        }).ToArray();
        return entries.Length == 0 ? null : "[" + string.Join(",", entries) + "]";
    }

    private static string? FormatTrendToolbarButtons(IEnumerable<HmiTrendToolbarButton> buttons, CultureInfo? cultureInfo)
    {
        var entries = buttons.Select(button =>
        {
            var properties = new List<string>();
            AddTrendJsonNumber(properties, "controlId", button.ControlId);
            AddTrendJsonNumber(properties, "customActionId", button.CustomActionId);
            AddTrendJsonNumber(properties, "activation", button.Activation);
            if (button.TogglesValueRuler)
                AddTrendJsonBoolean(properties, "togglesValueRuler", true);
            if (button.TogglesStatisticsRulers)
                AddTrendJsonBoolean(properties, "togglesStatisticsRulers", true);
            if (button.CalculatesStatistics)
                AddTrendJsonBoolean(properties, "calculatesStatistics", true);
            if (button.ExportsData)
                AddTrendJsonBoolean(properties, "exportsData", true);
            if (button.TogglesDisplayUpdate)
                AddTrendJsonBoolean(properties, "togglesDisplayUpdate", true);
            if (button.TogglesRelativeAxis)
                AddTrendJsonBoolean(properties, "togglesRelativeAxis", true);
            if (button.SelectsTimeRange)
                AddTrendJsonBoolean(properties, "selectsTimeRange", true);
            if (button.OpensProperties)
                AddTrendJsonBoolean(properties, "opensProperties", true);
            if (button.SelectsTrends)
                AddTrendJsonBoolean(properties, "selectsTrends", true);
            AddTrendJsonString(properties, "zoomCommand", button.ZoomCommand?.ToString());
            AddTrendJsonString(properties, "archiveNavigation", button.ArchiveNavigation?.ToString());
            AddTrendJsonString(properties, "foregroundNavigation", button.ForegroundNavigation?.ToString());
            AddTrendJsonBoolean(properties, "active", button.Active?.StaticValue);
            AddTrendJsonString(properties, "sourceType", button.SourceType);
            AddTrendJsonBoolean(properties, "visible", button.Visible?.StaticValue);
            AddTrendJsonBoolean(properties, "enabled", button.Enabled?.StaticValue);
            AddTrendJsonBoolean(properties, "beginGroup", button.BeginGroup?.StaticValue);
            AddTrendJsonNumber(properties, "order", button.Order?.StaticValue);
            AddTrendJsonString(properties, "tooltip", button.Tooltip?.GetText(cultureInfo));
            return "{" + string.Join(",", properties) + "}";
        }).ToArray();
        return entries.Length == 0 ? null : "[" + string.Join(",", entries) + "]";
    }

    private static string? FormatTrendStatusBarPanels(IEnumerable<HmiTrendStatusBarPanel> panels, CultureInfo? cultureInfo)
    {
        var entries = panels.Select(panel =>
        {
            var properties = new List<string>();
            AddTrendJsonString(properties, "sourceType", panel.SourceType);
            AddTrendJsonBoolean(properties, "visible", panel.Visible?.StaticValue);
            AddTrendJsonNumber(properties, "order", panel.Order?.StaticValue);
            AddTrendJsonString(properties, "text", panel.Text?.GetText(cultureInfo));
            AddTrendJsonString(properties, "tooltip", panel.Tooltip?.GetText(cultureInfo));
            AddTrendJsonNumber(properties, "width", panel.Width?.StaticValue);
            AddTrendJsonBoolean(properties, "autoSize", panel.AutoSize?.StaticValue);
            return "{" + string.Join(",", properties) + "}";
        }).ToArray();
        return entries.Length == 0 ? null : "[" + string.Join(",", entries) + "]";
    }

    private static void AddTrendJsonString(ICollection<string> properties, string name, string? value)
    {
        if (value != null)
            properties.Add(JsonQuote(name) + ":" + JsonQuote(value));
    }

    private static void AddTrendJsonBoolean(ICollection<string> properties, string name, bool? value)
    {
        if (value.HasValue)
            properties.Add(JsonQuote(name) + ":" + (value.Value ? "true" : "false"));
    }

    private static void AddTrendJsonNumber(ICollection<string> properties, string name, double? value)
    {
        if (value.HasValue && !double.IsNaN(value.Value) && !double.IsInfinity(value.Value))
            properties.Add(JsonQuote(name) + ":" + value.Value.ToString("R", CultureInfo.InvariantCulture));
    }

    private static string JsonQuote(string value)
    {
        var result = new StringBuilder(value.Length + 2).Append('"');
        foreach (var character in value)
        {
            switch (character)
            {
                case '"': result.Append("\\\""); break;
                case '\\': result.Append("\\\\"); break;
                case '\b': result.Append("\\b"); break;
                case '\f': result.Append("\\f"); break;
                case '\n': result.Append("\\n"); break;
                case '\r': result.Append("\\r"); break;
                case '\t': result.Append("\\t"); break;
                default:
                    if (character < ' ')
                        result.Append("\\u").Append(((int)character).ToString("X4", CultureInfo.InvariantCulture));
                    else
                        result.Append(character);
                    break;
            }
        }
        return result.Append('"').ToString();
    }

    private static void AppendBooleanAttribute(StringBuilder html, string name, bool value)
    {
        if (!value)
            return;

        html.Append(' ').Append(name);
    }

    private static void AppendTextAttribute(
        StringBuilder html,
        string name,
        HmiProperty<HmiMultilingualText>? property,
        HmiHtmlConvertContext context)
    {
        var value = ResolveStaticValue(property, context);
        if (value == null)
            return;

        AppendAttribute(html, name, name == "title" ? value.GetPlainText(context.CultureInfo) : value.GetDisplayText(context.CultureInfo));
    }

    private static void AppendStaticAttribute<T>(StringBuilder html, string name, HmiProperty<T>? property)
    {
        AppendStaticAttribute(html, name, property, null);
    }

    private static void AppendStaticAttribute<T>(
        StringBuilder html,
        string name,
        HmiProperty<T>? property,
        HmiHtmlConvertContext? context)
    {
        if (property == null)
            return;

        var resolvedValue = context.HasValue ? ResolveStaticValue(property, context.Value) : property.StaticValue;
        if (resolvedValue == null)
            return;

        object value = resolvedValue;
        if (value is bool boolean)
        {
            AppendBooleanAttribute(html, name, boolean);
            return;
        }

        AppendAttribute(html, name, FormatAttributeValue(value));
    }

    private static T? ResolveStaticValue<T>(HmiProperty<T>? property, HmiHtmlConvertContext context)
    {
        if (property is HmiFaceplateInterfaceProperty<T> faceplateInterfaceProperty &&
            context.TryGetFaceplateInterfaceValue(faceplateInterfaceProperty.InterfaceName, out var interfaceValue) &&
            TryConvertPreviewValue(interfaceValue, out T? converted))
        {
            return converted;
        }

        var mapping = ResolveMapping(property, context);
        if (mapping is { } selection &&
            TryConvertPreviewValue(selection.Entry == null ? selection.Converter.DefaultValue : selection.Entry.Value, out converted))
        {
            return converted;
        }

        return property == null ? default : property.StaticValue;
    }

    private static (HmiValueConverter Converter, HmiValueMappingEntry? Entry)? ResolveMapping<T>(
        HmiProperty<T>? property, HmiHtmlConvertContext context)
    {
        if (property is HmiDynamicProperty<T> dynamicProperty &&
            dynamicProperty.BindingSettings is { UseIndirectAddressing: not true, ResourceList: null, ValueConverter: { MappingTable: { } table } converter } settings &&
            (settings.TagName ?? (property as HmiTagProperty<T>)?.TagName) is { } tagName &&
            context.TryGetTagValue(tagName, out var tagValue) &&
            table.TryEvaluate(tagValue, context.Options.MultiBitSelection, out var entry))
            return (converter, entry);

        return null;
    }

    private static (HmiColor Primary, HmiColor Alternate, string Duration)? ResolveColorFlash(
        HmiProperty<HmiColor>? property, HmiHtmlConvertContext context)
    {
        if (ResolveMapping(property, context)?.Entry is
            { Value: HmiColor primary, AlternateValue: HmiColor alternate } row &&
            row.GetFlashPeriodMilliseconds() is double period)
            return (primary, alternate, (period / 1000).ToString("G", CultureInfo.InvariantCulture));

        if (property is HmiBlinkProperty<HmiColor> { StaticValue: HmiColor off, BlinkValue: HmiColor on } blink)
            return (off, on, GetBlinkDuration(blink.Rate));
        return null;
    }

    private static bool TryConvertPreviewValue<T>(object? value, out T? converted)
    {
        if (value is T typed)
        {
            converted = typed;
            return true;
        }

        if (typeof(T) == typeof(HmiMultilingualText) && value is string text)
        {
            converted = (T)(object)HmiMultilingualText.FromText(text);
            return true;
        }

        if (typeof(T) == typeof(string) && value is HmiMultilingualText multilingualText)
        {
            converted = (T)(object)(multilingualText.GetDisplayText(null) ?? string.Empty);
            return true;
        }

        try
        {
            if (value != null)
            {
                converted = (T)Convert.ChangeType(value, typeof(T), CultureInfo.InvariantCulture);
                return true;
            }
        }
        catch
        {
        }

        converted = default;
        return false;
    }

    private static string? FormatAttributeValue(object? value)
    {
        if (value == null)
            return null;
        if (value is bool boolean)
            return boolean ? "true" : "false";
        if (value is HmiColor color)
            return ToCss(color);
        if (value is IFormattable formattable)
            return formattable.ToString(null, CultureInfo.InvariantCulture);
        return value.ToString();
    }

    private static void AppendMultilingualText(StringBuilder html, HmiMultilingualText? text, HmiHtmlConvertContext context)
    {
        if (text == null)
            return;

        var formattedBody = text.GetFormattedTextBody(context.CultureInfo);
        if (!string.IsNullOrWhiteSpace(formattedBody))
        {
            html.Append(formattedBody);
            return;
        }

        html.Append(WebUtility.HtmlEncode(text.GetText(context.CultureInfo)));
    }

    private static string? FormatFont(HmiFont? font)
    {
        if (font == null)
            return null;

        var values = new List<string>();
        AddFontValue(values, "name", font.Name);
        AddFontValue(values, "size", font.Size);
        AddFontValue(values, "characterWidth", font.CharacterWidth);
        AddFontValue(values, "escapementAngle", font.EscapementAngle);
        AddFontValue(values, "orientationAngle", font.OrientationAngle);
        AddFontValue(values, "weight", font.Weight);
        AddFontValue(values, "bold", font.Bold);
        AddFontValue(values, "italic", font.Italic);
        AddFontValue(values, "underline", font.Underline);
        AddFontValue(values, "strikethrough", font.Strikethrough);
        AddFontValue(values, "characterSet", font.CharacterSet);
        AddFontValue(values, "outputPrecision", font.OutputPrecision);
        AddFontValue(values, "clippingPrecision", font.ClippingPrecision);
        AddFontValue(values, "quality", font.Quality);
        AddFontValue(values, "pitchAndFamily", font.PitchAndFamily);

        return values.Count == 0 ? null : "{" + string.Join(",", values) + "}";
    }

    private static void AddFontValue<T>(List<string> values, string name, HmiProperty<T>? property)
    {
        if (property == null || property.StaticValue == null)
            return;

        values.Add("\"" + EscapeJsonString(name) + "\":" + FormatJsonValue(property.StaticValue));
    }

    private static string FormatJsonValue(object value)
    {
        if (value is bool boolean)
            return boolean ? "true" : "false";
        if (value is string text)
            return "\"" + EscapeJsonString(text) + "\"";
        if (value is IFormattable formattable)
            return formattable.ToString(null, CultureInfo.InvariantCulture);
        return "\"" + EscapeJsonString(value.ToString() ?? string.Empty) + "\"";
    }

    private static string EscapeJsonString(string value)
    {
        var escaped = new StringBuilder();
        foreach (var character in value)
        {
            switch (character)
            {
                case '\\':
                    escaped.Append("\\\\");
                    break;
                case '"':
                    escaped.Append("\\\"");
                    break;
                case '\b':
                    escaped.Append("\\b");
                    break;
                case '\f':
                    escaped.Append("\\f");
                    break;
                case '\n':
                    escaped.Append("\\n");
                    break;
                case '\r':
                    escaped.Append("\\r");
                    break;
                case '\t':
                    escaped.Append("\\t");
                    break;
                default:
                    escaped.Append(character);
                    break;
            }
        }

        return escaped.ToString();
    }

    private static string? FormatDynamicSvgPropertyValue(object? value)
    {
        if (value == null)
            return null;
        if (value is bool boolean)
            return boolean ? "true" : "false";
        if (value is HmiColor color)
            return ToHmiColor(color);
        if (value is IFormattable formattable)
            return formattable.ToString(null, CultureInfo.InvariantCulture);
        return value.ToString();
    }

    private static string? ToDynamicSvgAttributeName(string? name)
    {
        if (string.IsNullOrWhiteSpace(name))
            return null;

        var result = new StringBuilder();
        for (var i = 0; i < name!.Length; i++)
        {
            var character = name[i];
            if (char.IsUpper(character))
            {
                if (i > 0)
                    result.Append('-');
                result.Append(char.ToLowerInvariant(character));
            }
            else
            {
                result.Append(character);
            }
        }

        return result.ToString();
    }

    private static void AppendDiv(StringBuilder html, HmiScreenItemBase item, string? cssClass, string? content, HmiHtmlConvertContext context)
    {
        html.Append("<div");
        AppendCommonAttributes(html, item, context);
        AppendAttribute(html, "class", cssClass);
        html.Append(">");
        if (!string.IsNullOrEmpty(content))
            html.Append(WebUtility.HtmlEncode(content));
        html.Append("</div>");
    }

    private static void AppendCommonAttributes(
        StringBuilder html,
        HmiScreenItemBase item,
        HmiHtmlConvertContext context,
        bool includePaintedStyle = true,
        string? additionalStyle = null,
        bool includeInteractionAttributes = true)
    {
        if (includeInteractionAttributes) AppendAttribute(html, "id", item.Name);
        if (includeInteractionAttributes) AppendRuntimeKey(html, item, context);
        AppendTextAttribute(html, "title", item.ToolTipText, context);
        if (includeInteractionAttributes) AppendStaticAttribute(html, "tabindex", item.TabIndex, context);
        var focusColor = item is HmiWidgetBase focusWidget ? focusWidget.FocusColor : (item as HmiWindowBase)?.FocusColor;
        var focusWidth = item is HmiWidgetBase widthWidget ? widthWidget.FocusWidth : (item as HmiWindowBase)?.FocusWidth;
        var hasFocusColor = TryGetStaticValue(focusColor, out var configuredFocusColor);
        var hasFocusWidth = TryGetStaticValue(focusWidth, out var configuredFocusWidth) && IsFinite(configuredFocusWidth) && configuredFocusWidth >= 0;
        AppendAttribute(html, "data-focus-color", ResolvePropertyPreview(focusColor, context));
        AppendAttribute(html, "data-focus-width", ResolvePropertyPreview(focusWidth, context));
        if (hasFocusColor || hasFocusWidth) AppendAttribute(html, "data-hmi-focus-appearance", "true");
        AppendAttribute(html, "data-hmi-security-code", item.SecurityCode);
        AppendStaticAttribute(html, "data-adapt-border-to-content", item.AdaptBorderToContent, context);
        if (item is HmiText or HmiWidgetBase)
        {
            var textLayout = GetTextLayoutProperties(item, context);
            AppendAttribute(html, "data-text-wrapping", ResolvePropertyPreview(textLayout.Wrapping, context));
            AppendAttribute(html, "data-text-trimming", ResolvePropertyPreview(textLayout.Trimming, context));
        }
        if (item is HmiTextWidgetBase textWidget)
        {
            if (TryGetStaticValue(textWidget.AboveUpperLimitColor, out var upperLimitColor)) AppendAttribute(html, "data-above-upper-limit-color", ToCss(upperLimitColor));
            if (TryGetStaticValue(textWidget.BelowLowerLimitColor, out var lowerLimitColor)) AppendAttribute(html, "data-below-lower-limit-color", ToCss(lowerLimitColor));
        }
        AppendDisabledAttribute(html, item, context);
        if (includeInteractionAttributes) AppendHotKeyAttributes(html, item, context);
        html.Append(" style=\"position: absolute;");
        AppendPosition(html, item, context);
        AppendAdaptBorderToContentStyle(html, item, context);
        AppendDisabledStyle(html, item, context);
        AppendOpacity(html, item, context);
        AppendDesignShadow(html, item, context);
        if (includePaintedStyle && item is HmiPaintedScreenItemBase paintedItem)
            AppendStyle(html, paintedItem, context);
        if (!string.IsNullOrWhiteSpace(additionalStyle))
            html.Append(additionalStyle);
        if (hasFocusColor) html.Append("--hmi-focus-color: ").Append(ToCss(configuredFocusColor)).Append(';');
        if (hasFocusWidth) html.Append("--hmi-focus-width: ").Append(ToCss(configuredFocusWidth)).Append("px;");
        AppendItemTransform(html, item, context);
        html.Append("\"");
    }

    private static void AppendItemTransform(StringBuilder html, HmiScreenItemBase item, HmiHtmlConvertContext context)
    {
        if (item.RotationAngle == null)
            return;

        html.Append("transform: rotate(").Append(ToCss(ResolveFiniteTagSnapshotNumber(item.RotationAngle, context))).Append("deg);");
        if (item.RotationCenterX != null || item.RotationCenterY != null ||
            item.RotationCenterXPercent != null || item.RotationCenterYPercent != null)
        {
            var placement = item.RotationCenterPlacement.GetStaticValueOrDefault(string.Empty);
            html.Append("transform-origin: ")
                .Append(GetTransformOriginCoordinate(item.RotationCenterX, item.RotationCenterXPercent, item.X, placement, context)).Append(' ')
                .Append(GetTransformOriginCoordinate(item.RotationCenterY, item.RotationCenterYPercent, item.Y, placement, context)).Append(';');
        }
        else
        {
            html.Append("transform-origin: center;");
        }
    }

    private static string GetTransformOriginCoordinate(HmiProperty<double>? coordinate, HmiProperty<double>? percentage,
        HmiProperty<double>? position, string placement, HmiHtmlConvertContext context)
    {
        if (TryResolveTagSnapshotValue(percentage, context, allowTypeConversion: true, out var percent) && IsFinite(percent))
            return ToCss(percent) + "%";
        if (coordinate is null)
            return percentage is null ? "50%" : ToCss(percentage.StaticValue) + "%";

        var value = coordinate.GetStaticValueOrDefault();
        return placement switch
        {
            "AbsoluteFromCenter" => $"calc(50% + {ToCss(value)}px)",
            "NormedFromCenter" => ToCss((1 + value) * 50) + "%",
            "AbsoluteToContainer" => ToCss(value - position.GetStaticValueOrDefault()) + "px",
            _ => ToCss(value) + "px"
        };
    }

    private static void AppendSymbolAttributes(StringBuilder html, HmiSymbolContainer symbolContainer, HmiHtmlConvertContext context)
    {
        AppendAttribute(html, "id", symbolContainer.Name);
        AppendRuntimeKey(html, symbolContainer, context);
        AppendTextAttribute(html, "title", symbolContainer.ToolTipText, context);
        AppendStaticAttribute(html, "tabindex", symbolContainer.TabIndex, context);
        AppendAttribute(html, "data-hmi-security-code", symbolContainer.SecurityCode);
        AppendDisabledAttribute(html, symbolContainer, context);
        AppendAttribute(html, "data-hmi-fill-color-mode", symbolContainer.FillColorMode == null ? null : symbolContainer.FillColorMode.StaticValue.ToString());
        AppendAttribute(html, "data-hmi-flip", symbolContainer.Flip == null ? null : symbolContainer.Flip.StaticValue.ToString());
        html.Append(" style=\"position: absolute; overflow: hidden;");
        AppendPosition(html, symbolContainer, context);
        AppendDisabledStyle(html, symbolContainer, context);
        AppendOpacity(html, symbolContainer, context);
        AppendDesignShadow(html, symbolContainer, context);
        AppendStyle(html, symbolContainer, context);
        AppendSymbolTransform(html, symbolContainer);
        html.Append("\"");
    }

    private static void AppendSymbolTransform(StringBuilder html, HmiSymbolContainer symbolContainer)
    {
        var transforms = new List<string>();
        var flip = symbolContainer.Flip.GetStaticValueOrDefault(HmiSymbolFlipMode.None);
        switch (flip)
        {
            case HmiSymbolFlipMode.Horizontal:
                transforms.Add("scaleX(-1)");
                break;
            case HmiSymbolFlipMode.Vertical:
                transforms.Add("scaleY(-1)");
                break;
            case HmiSymbolFlipMode.HorizontalAndVertical:
                transforms.Add("scale(-1, -1)");
                break;
        }

        if (symbolContainer.RotationAngle != null)
            transforms.Add("rotate(" + ToCss(symbolContainer.RotationAngle.GetStaticValueOrDefault()) + "deg)");

        if (transforms.Count > 0)
            html.Append("transform: ").Append(string.Join(" ", transforms)).Append(";transform-origin: center;");
    }

    private static void AppendPosition(StringBuilder html, HmiScreenItemBase item, HmiHtmlConvertContext context)
    {
        html.Append("left: ").Append(ToCss(item.X.GetStaticValueOrDefault() + context.PositionOffsetX)).Append("px;");
        html.Append("top: ").Append(ToCss(item.Y.GetStaticValueOrDefault() + context.PositionOffsetY)).Append("px;");
        AppendSize(html, item.Width.GetStaticValueOrDefault(), item.Height.GetStaticValueOrDefault());
    }

    private static void AppendOpacity(StringBuilder html, HmiScreenItemBase item, HmiHtmlConvertContext context)
    {
        var opacity = ResolveItemOpacity(item, context);
        var engineeringOpacity = context.Options.IncludeInvisibleItems && item.Visible != null && !ResolveStaticValue(item.Visible, context) ? 0.5d : 1d;
        if (opacity is > 0d and < 1d && (item is HmiText { KeepTextOpaqueUnderPartialTransparency: true } or
            HmiWidgetBase { KeepFieldOpaqueUnderPartialTransparency: true }))
            opacity = null;
        if (opacity.HasValue || engineeringOpacity != 1d)
            html.Append("opacity: ").Append(ToCss(Clamp(opacity ?? 1d, 0d, 1d) * engineeringOpacity)).Append(';');
    }

    private static double? ResolveItemOpacity(HmiScreenItemBase item, HmiHtmlConvertContext context)
    {
        var opacity = context.EffectiveProperties.Resolve(item, nameof(HmiScreenItemBase.Opacity), item.Opacity);
        var opacityValue = opacity?.StaticValue;
        if (item.TransparencyPercent is { } transparency)
        {
            var percent = ResolveFiniteTagSnapshotNumber(transparency, context);
            if (IsFinite(percent)) opacityValue = 1d - Clamp(percent, 0d, 100d) / 100d;
        }
        return opacityValue;
    }

    private static string WithSurfaceOpacity(string color, double opacity) =>
        opacity == 1d ? color : $"color-mix(in srgb, {color} {ToCss(opacity * 100)}%, transparent)";

    private static void AppendAdaptBorderToContentStyle(
        StringBuilder html,
        HmiScreenItemBase item,
        HmiHtmlConvertContext context)
    {
        if (ResolveStaticValue(item.AdaptBorderToContent, context))
            html.Append("width: max-content;height: max-content;white-space: nowrap;");
    }

    private static bool IsPreviewEnabled(HmiScreenItemBase item, HmiHtmlConvertContext context) => item is HmiIOField
        ? ResolveTagSnapshotValue(item.Enabled, context)
        : ResolveStaticValue(item.Enabled, context);

    private static bool UsesDisabledForeground(HmiPaintedScreenItemBase item, HmiHtmlConvertContext context) =>
        !IsPreviewEnabled(item, context) && (item is HmiIOField
            ? ResolveTagSnapshotValue(item.UseDisabledForegroundColor, context)
            : ResolveStaticValue(item.UseDisabledForegroundColor, context));

    private static void AppendDisabledAttribute(StringBuilder html, HmiScreenItemBase item, HmiHtmlConvertContext context)
    {
        if (!IsPreviewEnabled(item, context))
            AppendAttribute(html, "aria-disabled", "true");
        if (item is HmiPaintedScreenItemBase paintedItem)
        {
            AppendStaticValueAttribute(html, "data-disabled-foreground-color", paintedItem.DisabledForegroundColor, context);
            AppendStaticValueAttribute(html, "data-disabled-foreground-shadow-color", paintedItem.DisabledForegroundShadowColor, context);
            AppendStaticValueAttribute(html, "data-use-disabled-foreground-color", paintedItem.UseDisabledForegroundColor, context);
        }
    }

    private static void AppendDisabledStyle(StringBuilder html, HmiScreenItemBase item, HmiHtmlConvertContext context)
    {
        if (!IsPreviewEnabled(item, context))
            html.Append("pointer-events: none;");
    }

    private static void AppendHotKeyAttributes(StringBuilder html, HmiScreenItemBase item, HmiHtmlConvertContext context)
    {
        var hotKeyProperty = item switch
        {
            HmiButtonBase button => button.HotKey,
            HmiIOField ioField => ioField.HotKey,
            _ => null
        };
        var hotKey = ResolveStaticValue(hotKeyProperty, context);
        if (string.IsNullOrWhiteSpace(hotKey))
            return;

        AppendAttribute(html, "data-hmi-hot-key", hotKey);
        AppendAttribute(html, "aria-keyshortcuts", ToAriaKeyShortcuts(hotKey));
    }

    private static string ToAriaKeyShortcuts(string hotKey) =>
        string.Join("+", hotKey.Split('+').Select(part => part.ToUpperInvariant() switch
        {
            "CTRL" => "Control",
            "WIN" => "Meta",
            _ => part
        }));

    private static void AppendDesignShadow(StringBuilder html, HmiScreenItemBase item, HmiHtmlConvertContext context)
    {
        HmiProperty<bool>? configuredShadow = item switch
        {
            HmiShapeBase shape => shape.UseDesignShadowSettings,
            HmiWidgetBase widget => widget.UseDesignShadowSettings,
            HmiWindowBase window => window.UseDesignShadowSettings,
            _ => null
        };
        var useDesignShadow = context.EffectiveProperties.Resolve(item, nameof(HmiShapeBase.UseDesignShadowSettings), configuredShadow);
        if (useDesignShadow.GetStaticValueOrDefault())
            html.Append("filter: drop-shadow(3px 3px 3px rgba(0, 0, 0, 0.35));");
    }

    private static void AppendSize(StringBuilder html, double width, double height)
    {
        if (width > 0)
            html.Append("width: ").Append(ToCss(width)).Append("px;");
        if (height > 0)
            html.Append("height: ").Append(ToCss(height)).Append("px;");
    }

    private static void AppendScreenStyle(StringBuilder html, HmiScreenBase screen, string? backgroundImageUri)
    {
        if (screen.BackgroundColor != null)
            html.Append("background-color: ").Append(ToCss(screen.BackgroundColor.StaticValue)).Append(";");
        if (screen.FillPattern is not null)
        {
            AppendFillPatternStyle(
                html,
                screen.FillPattern.StaticValue,
                screen.PatternColor?.StaticValue ?? HmiColor.FromArgb(255, 0, 0, 0));
            AppendScreenFillPatternAlignment(html, screen);
        }
        AppendColorGradientStyle(html, GetColorGradient(screen));
        if (!string.IsNullOrWhiteSpace(backgroundImageUri))
        {
            html.Append("background-image: url(&quot;").Append(WebUtility.HtmlEncode(backgroundImageUri)).Append("&quot;);");
            switch (screen.BackgroundImageLayout?.StaticValue ?? HmiBackgroundImageLayout.Normal)
            {
                case HmiBackgroundImageLayout.Tile:
                    html.Append("background-repeat: repeat;background-size: auto;");
                    break;
                case HmiBackgroundImageLayout.StretchToViewport:
                case HmiBackgroundImageLayout.StretchToScreen:
                    html.Append("background-repeat: no-repeat;background-size: 100% 100%;");
                    break;
                default:
                    html.Append("background-repeat: no-repeat;background-size: auto;");
                    break;
            }
        }
    }

    private static void AppendScreenFillPatternAlignment(StringBuilder html, HmiScreenBase screen)
    {
        if (screen.FillPatternAlignment?.StaticValue != HmiFillPatternAlignment.StretchToViewport ||
            screen.FillPattern?.StaticValue is HmiFillPattern.Solid or HmiFillPattern.Transparent)
            return;

        var width = screen.Width.GetStaticValueOrDefault();
        var height = screen.Height.GetStaticValueOrDefault();
        if (width <= 0 || height <= 0)
            return;

        var tileSize = screen.FillPattern?.StaticValue is HmiFillPattern.CheckersFiner or HmiFillPattern.DiagonalCrossFiner ? 4d : 8d;
        html.Append("background-size: ")
            .Append(ToCss(tileSize / width * 100d)).Append("% ")
            .Append(ToCss(tileSize / height * 100d)).Append("%;");
    }

    private static HmiColor? ResolveIoFieldLimitBackground(HmiIOField field, HmiHtmlConvertContext context)
    {
        if (context.Options.TagLimitStates is not { } states ||
            !ResolveTagSnapshotValue(field.UseTagLimitBackground, context, allowTypeConversion: false) ||
            (GetDirectTagName(field.ProcessValue) ?? GetDirectTagName(field.Text)) is not { } tagName ||
            !states.TryGetValue(context.ScopeTagName(tagName), out var state))
            return null;

        var color = state switch
        {
            HmiTagLimitState.AboveUpperLimit => field.AboveUpperLimitColor,
            HmiTagLimitState.BelowLowerLimit => field.BelowLowerLimitColor,
            _ => null,
        };
        return color is null ? null : ResolveTagSnapshotValue(color, context, allowTypeConversion: false);
    }

    private static void AppendStyle(StringBuilder html, HmiPaintedScreenItemBase item, HmiHtmlConvertContext context)
    {
        var opacity = item is HmiText { KeepTextOpaqueUnderPartialTransparency: true } ? ResolveItemOpacity(item, context) : null;
        var surfaceOpacity = opacity is > 0d and < 1d ? opacity.Value : 1d;
        string Paint(HmiColor color) => WithSurfaceOpacity(ToCss(color), surfaceOpacity);
        var foregroundColor = context.EffectiveProperties.Resolve(item, nameof(HmiPaintedScreenItemBase.ForegroundColor), item.ForegroundColor);
        if (item is HmiBar bar && !ResolveBarFlag(bar.ShowScale, context) && GetBarThresholdFillColor(bar, context) is { } thresholdColor)
            foregroundColor = thresholdColor;
        var useDisabledForegroundColor = UsesDisabledForeground(item, context);
        if (useDisabledForegroundColor)
        {
            var disabledForeground = context.EffectiveProperties.Resolve(
                item,
                nameof(HmiPaintedScreenItemBase.DisabledForegroundColor),
                item.DisabledForegroundColor);
            foregroundColor = item is HmiIOField &&
                TryResolveTagSnapshotValue(disabledForeground, context, allowTypeConversion: false, out var snapshotColor)
                ? HmiProperty.Static(snapshotColor)
                : disabledForeground ?? foregroundColor;
        }
        var backgroundColor = GetFillPattern(item, context) == HmiFillPattern.Transparent
            ? null : context.EffectiveProperties.Resolve(item, nameof(HmiPaintedScreenItemBase.BackgroundColor), item.BackgroundColor);
        var borderColor = context.EffectiveProperties.Resolve(item, nameof(HmiPaintedScreenItemBase.BorderColor), item.BorderColor);
        var borderWidth = context.EffectiveProperties.Resolve(item, nameof(HmiPaintedScreenItemBase.BorderWidth), item.BorderWidth);
        var framedShapeBorder = item is HmiRectangle { DrawStrokeInsideFrame: not null } or HmiText { DrawStrokeInsideFrame: not null }
            or HmiGraphicView { DrawStrokeInsideFrame: not null };
        if (framedShapeBorder && item is HmiShapeBase framedShape)
        {
            borderWidth = context.EffectiveProperties.Resolve(framedShape, nameof(HmiShapeBase.LineWidth), framedShape.LineWidth) ?? borderWidth;
            borderColor = context.EffectiveProperties.Resolve(framedShape, nameof(HmiShapeBase.LineColor), framedShape.LineColor) ?? borderColor;
        }
        var borderStyle = GetBorderStyleCss(item, context);
        var margin = item.Margin;
        var padding = item.Padding;
        var font = GetFont(item)?.GetForCulture(context.CultureInfo?.LCID);
        var horizontalAlignment = context.EffectiveProperties.Resolve(item, "HorizontalAlignment", GetHorizontalAlignment(item));
        var verticalAlignment = context.EffectiveProperties.Resolve(item, "VerticalAlignment", GetVerticalAlignment(item));
        var suppressBorderStyle = item is HmiCheckBoxGroup or HmiRadioButtonGroup;
        var centeredBorder = borderWidth?.StaticValue > 1 &&
            (item is HmiBar or HmiSlider && item is HmiScaleWidgetBase scaleWidget &&
                scaleWidget.DrawInsideFrame is not null && !ResolveStaticValue(scaleWidget.DrawInsideFrame, context) ||
             item is HmiRectangle framedRectangle && framedRectangle.DrawStrokeInsideFrame is not null &&
                !ResolveStaticValue(framedRectangle.DrawStrokeInsideFrame, context) ||
             item is HmiText framedText && framedText.DrawStrokeInsideFrame is not null &&
                !ResolveStaticValue(framedText.DrawStrokeInsideFrame, context) ||
             item is HmiGraphicView framedGraphic && framedGraphic.DrawStrokeInsideFrame is not null &&
                !ResolveStaticValue(framedGraphic.DrawStrokeInsideFrame, context) ||
             item is HmiButton framedButton && framedButton.DrawStrokeInsideFrame is not null &&
                !ResolveStaticValue(framedButton.DrawStrokeInsideFrame, context) ||
             item is HmiSymbolicIOField framedSymbolic && framedSymbolic.DrawStrokeInsideFrame is not null &&
                !ResolveStaticValue(framedSymbolic.DrawStrokeInsideFrame, context));
        var animations = new List<string>();

        if (ResolveColorFlash(foregroundColor, context) is { } foregroundBlink)
        {
            html.Append("--hmi-foreground-color-off: ").Append(ToCss(foregroundBlink.Primary)).Append(';')
                .Append("--hmi-foreground-color-on: ").Append(ToCss(foregroundBlink.Alternate)).Append(';');
            animations.Add($"hmi-foreground-color-flash {foregroundBlink.Duration}s steps(1, end) infinite");
        }
        else if (foregroundColor?.StaticValue != null)
        {
            html.Append("color: ").Append(ToCss(ResolveStaticValue(foregroundColor, context))).Append(";");
        }
        if (useDisabledForegroundColor &&
            context.EffectiveProperties.Resolve(
                item,
                nameof(HmiPaintedScreenItemBase.DisabledForegroundShadowColor),
                item.DisabledForegroundShadowColor) is { } disabledShadowProperty)
        {
            var shadow = item is HmiIOField
                ? ResolveTagSnapshotValue(disabledShadowProperty, context, allowTypeConversion: false)
                : ResolveStaticValue(disabledShadowProperty, context);
            html.Append("text-shadow: 1px 1px ").Append(ToCss(shadow)).Append(';');
        }
        if (item is not HmiGauge && ResolveColorFlash(backgroundColor, context) is { } backgroundBlink)
        {
            // Native browser input styling needs a background declaration to paint animated colors.
            if (item is HmiIOField)
                html.Append("background-color: ").Append(Paint(backgroundBlink.Primary)).Append(';');
            html.Append("--hmi-background-color-off: ").Append(Paint(backgroundBlink.Primary)).Append(';')
                .Append("--hmi-background-color-on: ").Append(Paint(backgroundBlink.Alternate)).Append(';');
            var animation = item is HmiRectangle rectangle && TryGetFillPercentage(rectangle.FillAnimation, context, out _)
                ? "hmi-level-fill-color-flash"
                : "hmi-background-color-flash";
            animations.Add($"{animation} {backgroundBlink.Duration}s steps(1, end) infinite");
        }
        else if (item is HmiIOField ioField && ResolveIoFieldLimitBackground(ioField, context) is { } limitBackground)
        {
            html.Append("background-color: ").Append(Paint(limitBackground)).Append(';');
        }
        else if (backgroundColor?.StaticValue != null && item is not HmiGauge)
        {
            html.Append("background-color: ").Append(Paint(ResolveStaticValue(backgroundColor, context))).Append(";");
        }
        if (item is HmiBar && backgroundColor is not null)
            html.Append("--hmi-bar-track-background: ").Append(ToCss(ResolveStaticValue(backgroundColor, context))).Append(';');
        if (ResolveColorFlash(borderColor, context) is { } borderBlink)
        {
            html.Append("--hmi-border-color-off: ").Append(Paint(borderBlink.Primary)).Append(';')
                .Append("--hmi-border-color-on: ").Append(Paint(borderBlink.Alternate)).Append(';');
            animations.Add($"{(centeredBorder ? "hmi-outline-color-flash" : "hmi-border-color-flash")} {borderBlink.Duration}s steps(1, end) infinite");
        }
        else if (borderColor?.StaticValue != null)
        {
            html.Append("border-color: ").Append(Paint(ResolveStaticValue(borderColor, context))).Append(";");
        }
        if (animations.Count > 0)
            html.Append("animation: ").Append(string.Join(", ", animations)).Append(';');
        if (borderWidth?.StaticValue != null)
        {
            if (!suppressBorderStyle)
                html.Append("border-style: ").Append(borderStyle).Append(";");
            html.Append("border-width: ").Append(ToCss(borderWidth.StaticValue)).Append("px;");
            if (centeredBorder)
            {
                html.Append("border-width: 0px;outline-style: ").Append(borderStyle)
                    .Append(";outline-width: ").Append(ToCss(borderWidth.StaticValue)).Append("px;")
                    .Append("outline-offset: ").Append(ToCss(-borderWidth.StaticValue / 2)).Append("px;")
                    .Append("outline-color: ").Append(borderColor is not null ? Paint(ResolveStaticValue(borderColor, context)) : WithSurfaceOpacity("currentColor", surfaceOpacity)).Append(';');
            }
        }

        if (item is HmiShapeBase shape && !framedShapeBorder)
        {
            if (shape.LineColor != null)
                html.Append("border-color: ").Append(Paint(ResolveStaticValue(shape.LineColor, context))).Append(";");
            if (shape.LineWidth != null)
            {
                html.Append("border-style: ").Append(borderStyle).Append(";");
                html.Append("border-width: ").Append(ToCss(shape.LineWidth.StaticValue)).Append("px;");
            }
        }
        if (surfaceOpacity != 1d && !centeredBorder)
        {
            html.Append("background-clip: padding-box;");
            if (borderColor is null && (item as HmiShapeBase)?.LineColor is null)
                html.Append("border-color: ").Append(WithSurfaceOpacity("currentColor", surfaceOpacity)).Append(';');
        }
        AppendFillPatternStyle(html, item, context, surfaceOpacity);
        var colorGradient = GetColorGradient(item);
        AppendColorGradientStyle(html, colorGradient, surfaceOpacity: surfaceOpacity);
        if (item is HmiBar)
            AppendColorGradientStyle(html, colorGradient, "--hmi-bar-track-background");
        if (item is HmiBar coloredTrackBar && context.EffectiveProperties.Resolve(
            coloredTrackBar, nameof(HmiBar.TrackColor), coloredTrackBar.TrackColor) is { } explicitTrackProperty)
            // Keep a separate track independent of widget background gradients and blink animation.
            html.Append("--hmi-bar-track-background: ").Append(ToCss(ResolveStaticValue(explicitTrackProperty, context))).Append(" !important;");
        if (margin != null)
        {
            html.Append("margin: ")
                .Append(ToCss(margin.Top.GetStaticValueOrDefault())).Append("px ")
                .Append(ToCss(margin.Right.GetStaticValueOrDefault())).Append("px ")
                .Append(ToCss(margin.Bottom.GetStaticValueOrDefault())).Append("px ")
                .Append(ToCss(margin.Left.GetStaticValueOrDefault())).Append("px;");
        }
        var centeredTextInset = item is HmiText && centeredBorder ? borderWidth!.StaticValue / 2d : 0d;
        if (padding != null || centeredTextInset > 0)
        {
            html.Append("padding: ")
                .Append(ToCss((padding?.Top).GetStaticValueOrDefault() + centeredTextInset)).Append("px ")
                .Append(ToCss((padding?.Right).GetStaticValueOrDefault() + centeredTextInset)).Append("px ")
                .Append(ToCss((padding?.Bottom).GetStaticValueOrDefault() + centeredTextInset)).Append("px ")
                .Append(ToCss((padding?.Left).GetStaticValueOrDefault() + centeredTextInset)).Append("px;");
        }
        if (font != null)
        {
            var name = font.Name.GetStaticValue();
            if (!string.IsNullOrWhiteSpace(name))
                html.Append("font-family: ").Append(WebUtility.HtmlEncode(name)).Append(";");
            if (TryGetStaticValue(font.Size, out var size))
                html.Append("font-size: ").Append(ToCss(size)).Append("px;");
            if (font.Weight.GetStaticValue() is { } weight && weight > 0)
                html.Append("font-weight: ").Append(weight.ToString(CultureInfo.InvariantCulture)).Append(';');
            else if (font.Bold.GetStaticValueOrDefault())
                html.Append("font-weight: bold;");
            if (font.Italic.GetStaticValueOrDefault())
                html.Append("font-style: italic;");
            var decorations = new List<string>();
            if (font.Underline.GetStaticValueOrDefault()) decorations.Add("underline");
            if (font.Strikethrough.GetStaticValueOrDefault()) decorations.Add("line-through");
            if (decorations.Count > 0)
                html.Append("text-decoration: ").Append(string.Join(" ", decorations)).Append(';');
        }
        if (horizontalAlignment != null)
        {
            html.Append("text-align: ").Append(ToCss(horizontalAlignment.StaticValue)).Append(";");
            html.Append("justify-content: ").Append(ToFlexCss(horizontalAlignment.StaticValue)).Append(";");
        }
        if (verticalAlignment != null)
        {
            html.Append("display: flex;");
            html.Append("align-items: ").Append(ToCss(verticalAlignment.StaticValue)).Append(";");
        }
    }

    private static string GetBorderStyleCss(HmiPaintedScreenItemBase item, HmiHtmlConvertContext context)
    {
        int? style = null;
        if (item is HmiShapeBase shape
            && context.EffectiveProperties.TryGetStaticValue(shape, nameof(HmiShapeBase.DashType), shape.DashType, out var dashType))
        {
            style = dashType;
        }
        else if (context.EffectiveProperties.TryGetStaticValue(item, nameof(HmiPaintedScreenItemBase.BorderStyle), item.BorderStyle, out var borderStyle))
        {
            style = borderStyle;
        }

        return (HmiLineStyle?)style switch
        {
            HmiLineStyle.None => "none",
            HmiLineStyle.Dash or HmiLineStyle.DashDot or HmiLineStyle.DashDotDot => "dashed",
            HmiLineStyle.Dot => "dotted",
            HmiLineStyle.Double => "double",
            HmiLineStyle.Style3D => "groove",
            _ => "solid"
        };
    }

    private static HmiFont? GetFont(HmiScreenItemBase item)
    {
        if (item is HmiText text)
            return text.Font;
        if (item is HmiAlarmIndicator alarmIndicator)
            return alarmIndicator.Font;
        if (item is HmiWidgetBase widget)
            return widget.Font;
        return null;
    }

    private static HmiProperty<HmiHorizontalAlignment>? GetHorizontalAlignment(HmiScreenItemBase item)
    {
        if (item is HmiText text)
            return text.HorizontalAlignment;
        if (item is HmiAlarmIndicator alarmIndicator)
            return alarmIndicator.HorizontalAlignment;
        if (item is HmiWidgetBase widget)
            return widget.HorizontalAlignment;
        return null;
    }

    private static HmiProperty<HmiVerticalAlignment>? GetVerticalAlignment(HmiScreenItemBase item)
    {
        if (item is HmiText text)
            return text.VerticalAlignment;
        if (item is HmiAlarmIndicator alarmIndicator)
            return alarmIndicator.VerticalAlignment;
        if (item is HmiWidgetBase widget)
            return widget.VerticalAlignment;
        return null;
    }

    private static void AppendAttribute(StringBuilder html, string? name, string? value, bool preserveEmpty = false)
    {
        if (string.IsNullOrWhiteSpace(name))
            return;
        if (value is null || (!preserveEmpty && string.IsNullOrWhiteSpace(value)))
            return;

        html.Append(' ')
            .Append(name)
            .Append("=\"")
            .Append(WebUtility.HtmlEncode(value))
            .Append('"');
    }

    private static string ToCss(double value)
    {
        return value.ToString("0.###", CultureInfo.InvariantCulture);
    }

    private static string ToCss(HmiColor color)
    {
        if (color.Alpha == 255)
            return "#" + color.Red.ToString("X2", CultureInfo.InvariantCulture) + color.Green.ToString("X2", CultureInfo.InvariantCulture) + color.Blue.ToString("X2", CultureInfo.InvariantCulture);

        return "rgba(" +
            color.Red.ToString(CultureInfo.InvariantCulture) + "," +
            color.Green.ToString(CultureInfo.InvariantCulture) + "," +
            color.Blue.ToString(CultureInfo.InvariantCulture) + "," +
            (color.Alpha / 255d).ToString("0.###", CultureInfo.InvariantCulture) + ")";
    }

    private static string ToHmiColor(HmiColor color)
    {
        return "0x" +
            color.Alpha.ToString("X2", CultureInfo.InvariantCulture) +
            color.Red.ToString("X2", CultureInfo.InvariantCulture) +
            color.Green.ToString("X2", CultureInfo.InvariantCulture) +
            color.Blue.ToString("X2", CultureInfo.InvariantCulture);
    }

    private static string ToCss(HmiHorizontalAlignment alignment)
    {
        switch (alignment)
        {
            case HmiHorizontalAlignment.Left:
                return "left";
            case HmiHorizontalAlignment.Right:
                return "right";
            case HmiHorizontalAlignment.Stretch:
                return "justify";
            default:
                return "center";
        }
    }

    private static string ToCss(HmiVerticalAlignment alignment)
    {
        switch (alignment)
        {
            case HmiVerticalAlignment.Top:
                return "flex-start";
            case HmiVerticalAlignment.Bottom:
                return "flex-end";
            case HmiVerticalAlignment.Stretch:
                return "stretch";
            default:
                return "center";
        }
    }

    private static string ToCss(HmiGradientDirection direction) => direction switch
    {
        HmiGradientDirection.HorizontalFromRight => "to left",
        HmiGradientDirection.VerticalFromTop or HmiGradientDirection.VerticalFromCenter => "to bottom",
        HmiGradientDirection.VerticalFromBottom => "to top",
        HmiGradientDirection.DiagonalUp => "to top right",
        HmiGradientDirection.DiagonalDown => "to bottom right",
        _ => "to right"
    };

    private static string ToCss(HmiLineCap lineCap) => lineCap switch
    {
        HmiLineCap.Round => "round",
        HmiLineCap.Square => "square",
        _ => "butt"
    };

    private static string ToFlexCss(HmiHorizontalAlignment alignment)
    {
        switch (alignment)
        {
            case HmiHorizontalAlignment.Left:
                return "flex-start";
            case HmiHorizontalAlignment.Right:
                return "flex-end";
            case HmiHorizontalAlignment.Stretch:
                return "stretch";
            default:
                return "center";
        }
    }

    private readonly struct HmiHtmlConvertContext
    {
        public HmiHtmlConvertContext(
            HmiHtmlConvertOptions options,
            HmiEffectivePropertyResolver effectiveProperties,
            HashSet<string> svgDefinitionKeys,
            double positionOffsetX = 0,
            double positionOffsetY = 0,
            IReadOnlyDictionary<string, HmiFaceplateInterfaceValue>? faceplateInterfaceValues = null,
            string? tagPrefix = null)
        {
            Options = options;
            EffectiveProperties = effectiveProperties;
            SvgDefinitionKeys = svgDefinitionKeys;
            PositionOffsetX = positionOffsetX;
            PositionOffsetY = positionOffsetY;
            FaceplateInterfaceValues = faceplateInterfaceValues ?? EmptyFaceplateInterfaceValues;
            TagPrefix = tagPrefix;
        }

        public HmiHtmlConvertOptions Options { get; }

        public HmiEffectivePropertyResolver EffectiveProperties { get; }
        private HashSet<string> SvgDefinitionKeys { get; }

        public CultureInfo? CultureInfo => GetCultureInfo(Options.CultureLcid);

        public double PositionOffsetX { get; }

        public double PositionOffsetY { get; }

        public IReadOnlyDictionary<string, HmiFaceplateInterfaceValue> FaceplateInterfaceValues { get; }
        private string? TagPrefix { get; }

        public HmiHtmlConvertContext WithTagPrefix(string? tagPrefix) =>
            !string.IsNullOrEmpty(TagPrefix) || string.IsNullOrEmpty(tagPrefix) ? this :
                new(Options, EffectiveProperties, SvgDefinitionKeys, PositionOffsetX, PositionOffsetY, FaceplateInterfaceValues, tagPrefix);

        public bool TryGetTagValue(string name, out object? value)
        {
            value = null;
            return Options.TagValues is { } tags && tags.TryGetValue(ScopeTagName(name), out value);
        }

        public string ScopeTagName(string name)
        {
            if (TagPrefix is null) return name;
            var separator = name.IndexOf("::", StringComparison.Ordinal);
            if (separator < 0) return TagPrefix + name;
            var qualifier = name.Substring(0, separator);
            var localName = name.Substring(separator + 2);
            return qualifier.ToUpperInvariant() switch
            {
                "@NOTP" or "@NOP" => localName,
                "@NOSP" => TagPrefix + localName,
                _ => name.Substring(0, separator + 2) + TagPrefix + localName
            };
        }

        public string AllocateSvgDefinitionKey(HmiShapeBase item)
        {
            var source = item.Name ?? item.Id ?? "shape";
            var key = new string(source.Select(character => char.IsLetterOrDigit(character) || character is '-' or '_' ? character : '-').ToArray());
            if (key.Length == 0) key = "shape";

            // The clip and level gradient share the hmi-fill- prefix.
            const string clipSuffix = "-inside-stroke";
            if (SvgDefinitionKeys.Contains(key) || SvgDefinitionKeys.Contains(key + clipSuffix))
                key += "." + SvgDefinitionKeys.Count.ToString(CultureInfo.InvariantCulture);

            SvgDefinitionKeys.Add(key);
            SvgDefinitionKeys.Add(key + clipSuffix);
            return key;
        }

        public HmiHtmlConvertContext WithSourceFormat(string? sourceFormat)
        {
            // Mixed projects can contain Advanced and Unified objects with different omitted defaults.
            var profile = sourceFormat switch
            {
                "TIA WinCC Unified" => HmiDefaultProfiles.WinCcUnifiedV21,
                "TIA WinCC Advanced/Professional" => HmiDefaultProfiles.WinCcAdvancedV21,
                _ => null
            };
            return profile is null || ReferenceEquals(profile, EffectiveProperties.DefaultProfile) ? this
                : new HmiHtmlConvertContext(Options, new HmiEffectivePropertyResolver(profile),
                    SvgDefinitionKeys, PositionOffsetX, PositionOffsetY, FaceplateInterfaceValues, TagPrefix);
        }

        public HmiHtmlConvertContext WithPositionOffset(double offsetX, double offsetY)
        {
            return new HmiHtmlConvertContext(
                Options,
                EffectiveProperties,
                SvgDefinitionKeys,
                PositionOffsetX + offsetX,
                PositionOffsetY + offsetY,
                FaceplateInterfaceValues,
                TagPrefix);
        }

        public HmiHtmlConvertContext WithFaceplateInterfaceValues(
            IEnumerable<HmiFaceplateInterfaceValue> values,
            IEnumerable<HmiFaceplateInterfaceMember> defaults)
        {
            var dictionary = new Dictionary<string, HmiFaceplateInterfaceValue>(StringComparer.OrdinalIgnoreCase);
            var suppliedNames = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            foreach (var value in values)
            {
                if (string.IsNullOrWhiteSpace(value.Name)) continue;
                suppliedNames.Add(value.Name!);
                if (value.IsTagBinding || dictionary.ContainsKey(value.Name!)) continue;
                if (!string.IsNullOrWhiteSpace(value.SourceInterfaceName) &&
                    FaceplateInterfaceValues.TryGetValue(value.SourceInterfaceName!, out var parent))
                    dictionary.Add(value.Name!, new HmiFaceplateInterfaceValue
                    {
                        Name = value.Name, Value = parent.Value, TextListId = parent.TextListId
                    });
                else dictionary.Add(value.Name!, value);
            }
            foreach (var member in defaults)
            {
                if (member.IsTag || string.IsNullOrWhiteSpace(member.Name) ||
                    suppliedNames.Contains(member.Name!) || dictionary.ContainsKey(member.Name!)) continue;
                dictionary.Add(member.Name!, new HmiFaceplateInterfaceValue { Name = member.Name, Value = member.DefaultValue });
            }

            return new HmiHtmlConvertContext(
                Options,
                EffectiveProperties,
                SvgDefinitionKeys,
                PositionOffsetX,
                PositionOffsetY,
                dictionary,
                TagPrefix);
        }

        public bool TryGetFaceplateInterfaceValue(string? name, out object? value)
        {
            value = null;
            if (string.IsNullOrWhiteSpace(name) ||
                !FaceplateInterfaceValues.TryGetValue(name!, out var interfaceValue) ||
                interfaceValue.Value == null)
                return false;

            value = interfaceValue.Value;
            return true;
        }

        private static CultureInfo? GetCultureInfo(int? lcid)
        {
            if (lcid == null || lcid < 0)
                return null;

            try
            {
                return new CultureInfo(lcid.Value);
            }
            catch (CultureNotFoundException)
            {
                return null;
            }
        }

        private static readonly IReadOnlyDictionary<string, HmiFaceplateInterfaceValue> EmptyFaceplateInterfaceValues =
            new Dictionary<string, HmiFaceplateInterfaceValue>();
    }
}
