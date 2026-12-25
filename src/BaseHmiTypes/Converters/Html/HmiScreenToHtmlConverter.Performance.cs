using System.Globalization;
using System.Net;
using System.Text;
using BaseHmiTypes.Screens.Base;
using BaseHmiTypes.Screens.Controls;

namespace BaseHmiTypes.Converters.Html;

public partial class HmiScreenToHtmlConverter
{
    private static void AppendPerformanceSelection(StringBuilder html, HmiPerformanceSelection? view,
        HmiHtmlConvertContext context, bool timers = false)
    {
        if (view == null && !timers) return;
        var history = context.Options.PerformanceHistory;
        var german = context.Options.CultureLcid == 1031;
        var culture = german ? CultureInfo.GetCultureInfo("de-DE") : CultureInfo.GetCultureInfo("en-US");
        string Number(double? value) => value?.ToString("G10", culture) ?? "—";
        static string Encode(string? value) => WebUtility.HtmlEncode(value) ?? "";
        static string Join(params string?[] values) => string.Join(" · ", values.Where(s => !string.IsNullOrWhiteSpace(s)));
        static string Label(HmiPerformanceGanttItem item) => item.DisplayName ?? item.Name;
        static string Time(double ms) => ms is >= -62135596800000 and <= 253402300799999
            ? DateTimeOffset.FromUnixTimeMilliseconds((long)ms).ToString("yyyy-MM-dd HH:mm:ss UTC", CultureInfo.InvariantCulture) : "—";

        if (history != null && (timers || view?.NumericSources.Count > 0 ||
            view?.Indicators.Any(i => i.Outputs?.Count > 0 || i.Inputs.Any(x => x.Source != null)) == true))
        {
            html.Append("<div><button type=\"button\" data-trend-backup=\"24\">")
                .Append(german ? "Archiv laden…" : "Attach archive…").Append("</button>");
            if (history.Attached)
            {
                html.Append("<button type=\"button\" data-trend-backup=\"25\">")
                    .Append(german ? "Archiv entfernen…" : "Detach archive…").Append("</button>");
                if (timers) html.Append("<span data-performance-range-preview>")
                    .Append(german ? "Archivvorschau · nur Zeitgeber mit offenen Grenzen · relative Zeiträume ab Archivende"
                        : "Archive preview · timers with exclusive limits only · relative periods anchored at archive end").Append("</span>");
            }
            html.Append("</div>");
        }
        if (view == null) return;
        var equipment = view.Equipment.Where(x => x.Visible != false).ToArray();
        var kpis = view.Kpis.Where(x => x.Visible != false).ToArray();
        var frames = view.Timeframes.Where(x => x.Visible != false).ToArray();
        html.Append("<div data-performance-selection>");
        if (equipment.Length > 0) html.Append(Encode(string.Join(" · ", equipment.Select(Label)))).Append("<br>");
        if (kpis.Length > 0) html.Append("KPI: ").Append(Encode(string.Join(" · ", kpis.Select(Label)))).Append("<br>");
        if (view.ContextGroupBy != null) html.Append(german ? "Gruppierung: " : "Group by: ").Append(Encode(view.ContextGroupBy)).Append("<br>");
        string[] operators = ["=", "≠", "<", "≤", ">", "≥", "LIKE"];
        foreach (var filter in view.SpecFilters)
        {
            var op = filter.Operator is int i && i >= 0 && i < operators.Length ? operators[i] : filter.Operator?.ToString();
            html.Append("Filter: ").Append(Encode($"{filter.SpecId ?? filter.Name} {op} {filter.Operand}")).Append("<br>");
        }
        foreach (var frame in frames)
            html.Append(Encode(Join(frame.Name, PerformancePeriod(frame, german)))).Append("<br>");
        html.Append("</div>");

        if (history?.Attached == true && view.NumericSources.Count > 0)
        {
            html.Append("<details data-performance-samples><summary>").Append(german ? "Rohwerte aus dem Archiv" : "Raw archive samples")
                .Append("</summary><table data-performance-samples-table><thead><tr>");
            foreach (var text in german ? new[] { "Messreihe", "Letzter Wert", "Min.", "Max.", "Gültig", "Ungültig", "Zeit (UTC)", "Quelle" }
                : new[] { "Series", "Last value", "Min.", "Max.", "Valid", "Invalid", "Time (UTC)", "Source" })
                html.Append("<th>").Append(text).Append("</th>");
            html.Append("</tr></thead><tbody>");
            foreach (var frame in frames)
            {
                if (history.Window(frame) is not { } range) continue;
                foreach (var unit in equipment)
                foreach (var operand in view.Operands.Where(x => x.Visible != false))
                {
                    var matches = view.NumericSources.Where(x => x.Equipment == unit.Name && x.Name == operand.Name).ToArray();
                    if (matches.Length != 1 || history.Sources(matches[0].Source, range) is not { Count: 1 } rows) continue;
                    var row = rows[0];
                    html.Append("<tr data-performance-sample>");
                    foreach (var text in new[] { Join(frame.Name, Label(unit), Label(operand)), Number(row.Latest),
                        Number(row.Minimum), Number(row.Maximum), Number(row.Good), Number(row.Bad), Time(row.To), row.Source })
                        html.Append("<td>").Append(Encode(text)).Append("</td>");
                    html.Append("</tr>");
                }
            }
            html.Append("</tbody></table></details>");
        }

        foreach (var indicator in view.Indicators)
        {
            var unit = equipment.FirstOrDefault(e => e.Name == indicator.Equipment);
            var kpi = kpis.FirstOrDefault(k => k.Name == indicator.Name);
            if (unit == null || kpi == null) continue;
            var title = Join(Label(unit), Label(kpi));
            html.Append("<div><strong>").Append(Encode(title)).Append("</strong> ").Append(Encode(indicator.Formula)).Append("</div>");
            foreach (var input in indicator.Inputs)
            {
                html.Append("<div>").Append(Encode(Join(input.Equipment, input.Name, input.Source)));
                foreach (var state in input.States ?? [])
                    html.Append(" · ").Append(Encode(state.Name)).Append(' ').Append(Number(state.Minimum))
                        .Append(state.Maximum == state.Minimum ? "" : " – " + Number(state.Maximum));
                html.Append("</div>");
                if (history?.Attached != true || input.Source == null) continue;
                Samples(null);
                foreach (var frame in frames)
                {
                    html.Append("<div data-performance-window>").Append(Encode(Join(frame.Name, PerformancePeriod(frame, german)))).Append("</div>");
                    if (history.Window(frame) is { } range) Samples(range);
                }
                void Samples(HmiHistoryWindow? range)
                {
                    foreach (var row in history.Sources(input.Source, range))
                    {
                        html.Append("<div data-performance-history>").Append(Encode(row.Source)).Append(" · ")
                            .Append(Time(row.From)).Append(" – ").Append(Time(row.To)).Append("<br>")
                            .Append(row.Good).Append(german ? " gültig · " : " valid · ").Append(row.Bad).Append(german ? " ungültig" : " invalid");
                        if (row.Good > 0) html.Append(" · Min ").Append(Number(row.Minimum)).Append(" · Max ").Append(Number(row.Maximum));
                        html.Append("</div>");
                        if (input.States is not { Count: > 0 } states || history.StateChanges(row.Source, states, range) is not { } changes) continue;
                        html.Append("<div data-performance-changes>").Append(changes.Pairs).Append(german ? " Messpaare · " : " sample pairs · ")
                            .Append(changes.Gaps).Append(german ? " Zeitlücken · " : " time gaps · ").Append(changes.Unmapped).Append(german ? " ohne Zuordnung" : " unmapped");
                        if (changes.Pairs > 0 && changes.Entries.Count == states.Count)
                        {
                            var counts = new Dictionary<string, int>(StringComparer.Ordinal);
                            for (int i = 0; i < states.Count; i++)
                            {
                                counts[input.Name + "." + states[i].Name + ".Counter"] = changes.Entries[i];
                                html.Append(" · ").Append(Encode(states[i].Name)).Append(' ').Append(changes.Entries[i]);
                            }
                            var terms = indicator.Formula?.Split('+').Select(term => term.Trim()).ToArray();
                            if (indicator.Inputs.Count == 1 && counts.Count == states.Count && terms != null && terms.All(counts.ContainsKey))
                                html.Append("<strong data-performance-counter-sum>").Append(terms.Sum(t => (long)counts[t])).Append("</strong>");
                        }
                        html.Append("</div>");
                    }
                }
            }
            if (history?.Attached != true) continue;
            foreach (var output in indicator.Outputs ?? [])
            foreach (var frame in view.Timeframes.Count == 0 ? new HmiPerformanceGanttTimeframe?[] { null } : frames)
            {
                var range = frame == null ? null : history.Window(frame);
                if (frame != null && range == null) continue;
                foreach (var row in history.Sources(output.Tag, range))
                    html.Append("<div data-performance-result>").Append(Encode(Join(title, frame?.Name, output.Cycle, row.Source)))
                        .Append(" · ").Append(Time(row.To)).Append(" · ").Append(Number(row.Latest)).Append(' ')
                        .Append(Encode(indicator.Unit)).Append("</div>");
            }
        }
        if (view.PerformanceStatusVisible)
            html.Append("<div role=\"status\">").Append(Encode(Join(view.PerformanceStatusElements.Where(p => p.Visible != false)
                .Select(p => p.Text?.GetText(context.CultureInfo) ?? p.Name).ToArray()))).Append("</div>");
    }

    private static string PerformancePeriod(HmiPerformanceGanttTimeframe frame, bool german)
    {
        string[] units = ["s", "min", "h", "d"];
        string Duration(int? length, int? unit) => length.HasValue && unit is >= 0 and < 4 ? $"{length} {units[unit.Value]}" : "";
        var duration = Duration(frame.Length, frame.LengthUnit);
        var offset = Duration(frame.InPast, frame.InPastUnit);
        var parts = frame.Mode switch
        {
            1 => new[] { frame.Begin, duration },
            2 => new[] { duration, frame.InPast != 0 && offset.Length > 0 ? (german ? "Versatz " : "Offset ") + offset : "" },
            3 => new[] { duration, frame.Begin },
            _ => new[] { frame.Begin, frame.End }
        };
        var separator = frame.Mode switch { 1 or 2 => " · ", 3 => german ? " vor " : " before ", _ => " – " };
        return string.Join(separator, parts.Where(s => !string.IsNullOrEmpty(s)));
    }
}
