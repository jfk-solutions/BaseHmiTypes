using System.Globalization;
using System.Net;
using System.Text;
using System.Text.RegularExpressions;
using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Converters.Html;

public partial class HmiScreenToHtmlConverter
{
    private static bool AppendEmbeddedControl(StringBuilder html, HmiOcxControl control, HmiHtmlConvertContext context)
    {
        if (control.ComboBox != null || (control.PickerMode is "date" or "time" && control.PickerValue != null))
        {
            var combo = control.ComboBox;
            html.Append(combo != null ? "<select data-hmi-forms-combo=\"true\"" : "<input");
            AppendCommonAttributes(html, control, context, additionalStyle: "box-sizing:border-box;padding:0 2px;");
            if (context.Options.ModelsByKey == null || !IsPreviewEnabled(control, context))
                AppendAttribute(html, "disabled", "disabled");
            if (combo != null)
            {
                html.Append('>');
                if (combo.StaticValue is { } state)
                {
                    if (state.Entries.Count > 0 && (state.Index < 0 || state.Index >= state.Entries.Count))
                        html.Append("<option value=\"-1\" disabled hidden selected></option>");
                    for (int i = 0; i < state.Entries.Count; i++)
                    {
                        html.Append("<option value=\"").Append(i).Append('"');
                        if (state.Index == i) AppendAttribute(html, "selected", "selected");
                        html.Append('>').Append(WebUtility.HtmlEncode(state.Entries[i])).Append("</option>");
                    }
                }
                html.Append("</select>");
            }
            else
            {
                var value = control.PickerValue!.StaticValue ?? "";
                AppendAttribute(html, "type", control.PickerMode);
                if (control.PickerMode == "time")
                {
                    AppendAttribute(html, "value", value.Length > 10 ? value.Substring(11) : value);
                    AppendAttribute(html, "step", "1");
                }
                else
                {
                    AppendAttribute(html, "value", value.Substring(0, Math.Min(value.Length, 10)));
                    html.Append(" min=\"1601-01-01\" max=\"9999-12-31\"");
                }
                html.Append('>');
            }
            return true;
        }

        if (control.Performance is { } performance)
        {
            html.Append("<div");
            AppendCommonAttributes(html, control, context, additionalStyle: "display:flex;flex-direction:column;overflow:auto;background:white;color:#192830;");
            html.Append(" data-performance-view><strong>PerformanceMonitor</strong>");
            AppendPerformanceSelection(html, performance, context);
            if (performance.PerformanceToolbarVisible && control.PrintButton is { Visible: true, ControlId: 4 } print)
            {
                html.Append("<button type=\"button\" data-performance-print=\"4\"");
                if (!print.Enabled || !print.Active) html.Append(" disabled");
                html.Append('>').Append(context.Options.CultureLcid == 1031 ? "Drucken" : "Print").Append("</button>");
            }
            html.Append("</div>");
            return true;
        }
        if (control.OfficeChart == null && control.OfficeSheet == null && control.PlcCodeViewer != true &&
            control.ProcessDiagnostics == null && control.CriteriaTable == null) return false;
        html.Append("<div");
        AppendCommonAttributes(html, control, context, additionalStyle: "overflow:auto;background:white;color:#152735;");
        if (control.CriteriaTable is { } criteria) AppendAttribute(html, "data-source-control", criteria.Source);
        html.Append('>');
        if (control.OfficeChart is { } chart)
            AppendOfficeChart(html, chart, control.Width.GetStaticValueOrDefault(), control.Height.GetStaticValueOrDefault());
        else if (control.OfficeSheet is { } sheet)
            AppendSheet(html, sheet, null);
        else if (control.PlcCodeViewer == true)
        {
            html.Append("<strong>PLC Code Viewer</strong><div role=\"status\">")
                .Append(WebUtility.HtmlEncode(control.PlcCodeMessage)).Append("</div>");
            if (control.PlcCodeSignals is { Count: > 0 } signals)
            {
                var captured = signals.Any(x => x.Trigger.HasValue);
                var headers = context.Options.CultureLcid switch
                {
                    1031 => new[] { "Operand", "Bei Auslösung", "Aktuell" },
                    2052 => new[] { "操作数", "触发时", "当前" },
                    _ => new[] { "Operand", "At trigger", "Live" }
                };
                static string Bit(bool? b) => b == true ? "1" : b == false ? "0" : "—";
                var rows = signals.Select(x => captured ? new[] { x.Name, Bit(x.Trigger), Bit(x.Live) }
                    : new[] { x.Name, Bit(x.Live) }).ToArray();
                AppendSheet(html, rows, captured ? headers : new[] { headers[0], headers[2] });
            }
            if (control.PlcCodeDiagram?.StartsWith("data:image/svg+xml,", StringComparison.Ordinal) == true)
            {
                html.Append("<img alt=\"PLC network\" style=\"width:100%\"");
                AppendAttribute(html, "src", control.PlcCodeDiagram);
                html.Append('>');
            }
        }
        else if (control.ProcessDiagnostics is { } overview)
        {
            static string Color(uint c) => $"rgb({c & 255},{(c >> 8) & 255},{(c >> 16) & 255})";
            var title = string.Join(".", new[] { overview.Controller, overview.Block, overview.Member }.Where(x => !string.IsNullOrEmpty(x)));
            html.Append("<div style=\"font-weight:bold;background:").Append(Color(overview.HeaderColor))
                .Append(";color:").Append(Color(overview.HeaderTextColor)).Append("\">").Append(WebUtility.HtmlEncode(title)).Append("</div>");
            foreach (var row in new[] { overview.Categories, overview.Supervision })
            {
                if (row == null) continue;
                html.Append("<div style=\"display:flex;background:").Append(Color(overview.Background))
                    .Append(";color:").Append(Color(overview.Foreground)).Append("\">")
                    .Append(WebUtility.HtmlEncode(row.Label?.GetText(context.CultureInfo)));
                foreach (var cell in row.Cells)
                {
                    var active = cell.Signal?.StaticValue ?? cell.Active;
                    html.Append("<span data-state=\"").Append(active == null ? "unknown" : active.Value ? "active" : "inactive")
                        .Append("\" style=\"flex:1;text-align:center;border:1px solid #808080;background:")
                        .Append(active == true ? Color(cell.Color) : "transparent").Append("\">")
                        .Append(WebUtility.HtmlEncode(cell.Text.GetText(context.CultureInfo))).Append("</span>");
                }
                html.Append("</div>");
            }
        }
        else if (control.CriteriaTable is { } table)
            AppendSheet(html, table.Rows ?? Array.Empty<string[]>(), table.Columns);
        html.Append("</div>");
        return true;
    }

    private static void AppendSheet(StringBuilder html, IReadOnlyList<IReadOnlyList<string>> rows, IReadOnlyList<string>? headings)
    {
        var count = headings?.Count ?? rows.Select(row => row.Count).DefaultIfEmpty().Max();
        html.Append("<table style=\"border-collapse:collapse;font:12px Arial,sans-serif\"><thead><tr>");
        void Header(string text) => html.Append("<th style=\"padding:4px 8px;background:#e5e9ec\">")
            .Append(WebUtility.HtmlEncode(text)).Append("</th>");
        if (headings == null) Header("");
        for (int i = 0; i < count; i++)
        {
            var name = "";
            for (int n = i + 1; n > 0; n = (n - 1) / 26) name = (char)('A' + (n - 1) % 26) + name;
            Header(headings?[i] ?? name);
        }
        html.Append("</tr></thead><tbody>");
        for (int i = 0; i < rows.Count; i++)
        {
            html.Append("<tr>");
            if (headings == null) Header((i + 1).ToString(CultureInfo.InvariantCulture));
            for (int j = 0; j < count; j++)
            {
                var value = j < rows[i].Count ? rows[i][j] : "";
                html.Append("<td style=\"padding:4px 8px;border:1px solid #c1c9ce;white-space:nowrap;text-align:")
                    .Append(Regex.IsMatch(value, @"^-?[\d.]+%?$") ? "right" : "left").Append("\">")
                    .Append(WebUtility.HtmlEncode(value)).Append("</td>");
            }
            html.Append("</tr>");
        }
        html.Append("</tbody></table>");
    }
}
