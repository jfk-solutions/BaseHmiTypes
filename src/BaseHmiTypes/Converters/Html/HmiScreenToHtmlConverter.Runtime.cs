using System.Globalization;
using System.Net;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Converters.Html;

public partial class HmiScreenToHtmlConverter
{
    private static readonly JsonSerializerOptions RuntimeJsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        DefaultIgnoreCondition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull
    };

    private static string RuntimeJson<T>(T model) => JsonSerializer.Serialize(model, RuntimeJsonOptions);

    private static void AppendRuntimeKey(StringBuilder html, object model, HmiHtmlConvertContext context)
    {
        if (context.Options.ModelsByKey is not { } models) return;
        var index = models.Count;
        string key;
        do key = context.Options.KeyPrefix + "node:" + (index++).ToString(CultureInfo.InvariantCulture);
        while (models.ContainsKey(key));
        models.Add(key, model);
        AppendAttribute(html, "data-hmi-node-key", key);
        if (model is HmiScreenItemBase item && item.Events.Any(e => Regex.IsMatch(e.EventName,
            @"^(?:Dyn\.)?(?:pressright|releaseright|(?:on)?rbutton(?:down|up))(?:\.Scripting#)?$",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)))
            AppendAttribute(html, "data-hmi-right-button", "true");
    }

    private static async ValueTask AppendWidgetContentAsync(StringBuilder html, HmiCustomWidgetContainer widget,
        HmiHtmlConvertOptions options, CancellationToken cancellationToken)
    {
        if (widget.Scene3D is { } model)
        {
            html.Append("<hmi-scene-3d style=\"display:block;width:100%;height:100%;overflow:hidden\"");
            AppendAttribute(html, "aria-label", model.FileName);
            AppendAttribute(html, "data-model", model.DataUri);
            AppendAttribute(html, "data-state", widget.SceneState?.StaticValue is { } state
                ? RuntimeJson(state) : "{\"objects\":{}}");
            if (model.DisableUserClick == true) html.Append(" inert");
            html.Append("></hmi-scene-3d>");
            return;
        }
        if (widget.ScriptDiagnostics == true && options.ScriptTrace is { } trace)
        {
            html.Append("<pre class=\"hmi-script-trace\" role=\"log\" style=\"height:100%;overflow:auto;white-space:pre-wrap\">");
            foreach (var message in trace()) html.Append(WebUtility.HtmlEncode(message));
            html.Append("</pre>");
            return;
        }
        if (options.SimulatedWidgetEvents is { } load &&
            await load(widget, cancellationToken).ConfigureAwait(false) is { Count: > 0 } events)
        {
            html.Append("<div style=\"max-height:100%;overflow:auto\"><strong>").Append(WebUtility.HtmlEncode(widget.Name))
                .Append("</strong><div>").Append(options.CultureLcid == 1031 ? "Ereignis simulieren" : "Simulate event").Append("</div>");
            foreach (var pair in events)
            {
                html.Append("<button type=\"button\" style=\"display:block;width:100%\"");
                AppendAttribute(html, "data-widget-event", pair.Key);
                if (pair.Value.Parameters.Count > 0)
                    AppendAttribute(html, "data-widget-parameters", RuntimeJson(pair.Value.Parameters));
                html.Append('>').Append(WebUtility.HtmlEncode(pair.Key));
                if (!string.IsNullOrEmpty(pair.Value.Description)) html.Append(" · ").Append(WebUtility.HtmlEncode(pair.Value.Description));
                html.Append("</button>");
            }
            html.Append("</div>");
        }
        else if (options.SimulatedWidgetSvg?.Invoke(widget) is { Length: > 0 } svg)
        {
            html.Append("<img style=\"width:100%;height:100%;object-fit:contain;pointer-events:none\"");
            AppendAttribute(html, "alt", widget.Name);
            AppendAttribute(html, "src", "data:image/svg+xml;base64," + Convert.ToBase64String(svg));
            html.Append('>');
        }
        else html.Append("<span aria-hidden=\"true\">").Append(WebUtility.HtmlEncode(widget.Name)).Append("</span>");
    }

    private static void AppendGraphSnapshot(StringBuilder html, HmiGraphSnapshot graph)
    {
        var zoom = IsFinite(graph.Zoom) && graph.Zoom > 0 ? ToCss(graph.Zoom) : "100";
        AppendAttribute(html, "role", "region");
        AppendAttribute(html, "aria-label", graph.Title);
        html.Append("><div style=\"background:#304b5c;color:white;padding:6px\"><strong>")
            .Append(WebUtility.HtmlEncode(graph.Title)).Append("</strong>");
        if (graph.OpenViewer) html.Append("<button type=\"button\" data-graph-open>PLC code ↗</button>");
        html.Append("</div><div>").Append(WebUtility.HtmlEncode(graph.Status))
            .Append("</div><div style=\"overflow:auto;font-size:").Append(zoom).Append("%\">");
        if (!string.IsNullOrEmpty(graph.DiagramSvg))
        {
            html.Append("<img style=\"display:block;width:").Append(zoom).Append("%\"");
            AppendAttribute(html, "alt", graph.Title);
            AppendAttribute(html, "src", "data:image/svg+xml;base64," + Convert.ToBase64String(Encoding.UTF8.GetBytes(graph.DiagramSvg!)));
            html.Append('>');
        }
        foreach (var row in graph.Rows)
            html.Append("<div style=\"padding:4px;background:").Append(row.Selected ? "#cce9f7" : "white")
                .Append(row.Active ? ";border-left:5px solid #168249;font-weight:bold\">▶ " : "\">")
                .Append(WebUtility.HtmlEncode(row.Label)).Append("</div>");
        html.Append("</div></div>");
    }
}
