using System.Globalization;
using System.Net;
using System.Text;
using System.Text.RegularExpressions;
using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Converters.Html;

public partial class HmiScreenToHtmlConverter
{
    private static void AppendOfficeChart(StringBuilder html, HmiOfficeChart chart, double width, double height)
    {
        var w = Math.Max(160, width);
        var h = Math.Max(120, height);
        var names = chart.Categories;
        var series = chart.Series;
        var n = names.Count;
        var palette = new[] { "#317fa0", "#ce793a", "#509273", "#97669c", "#c5a132", "#556ca2" };
        static string Color(string? color, string fallback) =>
            color != null && Regex.IsMatch(color, @"\A#[0-9a-fA-F]{6}\z") ? color : fallback;
        string SeriesColor(int i) => Color(series[i].Color, palette[i % palette.Length]);
        static string F(double v) => Math.Round(v, 2).ToString(CultureInfo.InvariantCulture);
        string Format(double v) => chart.Percent == true ? F(v * 100) + "%" : F(v);
        double Value(int i, int j) => i < series.Count && j < series[i].Values.Count &&
            IsFinite(series[i].Values[j]) ? series[i].Values[j] : 0;
        void Label(double x, double y, string text, string anchor = "middle", string color = "#263540") =>
            html.Append($"<text x='{F(x)}' y='{F(y)}' text-anchor='{anchor}' fill='{color}'>")
                .Append(WebUtility.HtmlEncode(text)).Append("</text>");
        html.Append($"<svg xmlns='http://www.w3.org/2000/svg' width='100%' height='100%' viewBox='0 0 {F(w)} {F(h)}' role='img' font-family='Arial,sans-serif' font-size='11'>")
            .Append($"<rect width='100%' height='100%' fill='{Color(chart.Background, "#ffffff")}' stroke='{Color(chart.Border, "none")}'/>");
        if (!string.IsNullOrEmpty(chart.Title)) Label(w / 2, 17, chart.Title!);
        var top = string.IsNullOrEmpty(chart.Title) ? 8 : 26;
        var bottom = h - (chart.Legend == "bottom" ? 30 : 8);
        var left = chart.Legend == "left" ? Math.Min(w * .36, 112) : 8;
        var right = w - 8;
        var cx = (left + right) / 2;
        var cy = (top + bottom) / 2;
        var radius = Math.Min(right - left, bottom - top) / 2;
        var pie = chart.Type == "pie";
        if (chart.Legend is "left" or "bottom")
        {
            var count = pie ? n : series.Count;
            for (int i = 0; i < count; i++)
            {
                var x = chart.Legend == "left" ? 9 : 12 + i * (w - 12) / count;
                var y = chart.Legend == "left" ? cy + (i - (count - 1) / 2d) * Math.Min(20, (bottom - top) / count) : h - 13;
                var color = pie ? palette[i % palette.Length] : SeriesColor(i);
                html.Append($"<rect x='{F(x)}' y='{F(y - 5)}' width='10' height='10' fill='{color}'/>");
                Label(x + 15, y + 4, pie ? names[i] : series[i].Caption ?? F(i + 1), "start");
            }
        }
        var values = series.SelectMany(s => s.Values).Where(IsFinite).Concat(new[] { 0d });
        var min = values.Min();
        var span = values.Max() - min;
        if (span == 0) span = 1;
        const double tau = 2 * Math.PI;
        (double X, double Y) Point(double angle, double r) => (cx + r * Math.Sin(angle), cy - r * Math.Cos(angle));
        static string Pair((double X, double Y) p) => F(p.X) + "," + F(p.Y);
        string Title(int i, int j) => "<title>" + WebUtility.HtmlEncode(names[j] + " · " +
            (pie ? "" : series[i].Caption + " ") + Format(Value(i, j))) + "</title>";
        if (pie)
        {
            var total = Enumerable.Range(0, n).Sum(j => Math.Abs(Value(0, j)));
            double angle = 0;
            for (int j = 0; j < n; j++)
            {
                var v = Math.Abs(Value(0, j));
                if (v == 0) continue;
                var arc = tau * v / total;
                var fill = palette[j % palette.Length];
                if (v == total)
                    html.Append($"<circle cx='{F(cx)}' cy='{F(cy)}' r='{F(radius)}' fill='{fill}'>{Title(0, j)}</circle>");
                else
                    html.Append($"<path fill='{fill}' stroke='#fff' d='M{F(cx)},{F(cy)} L{Pair(Point(angle, radius))} A{F(radius)},{F(radius)} 0 {(arc > Math.PI ? 1 : 0)} 1 {Pair(Point(angle + arc, radius))} Z'>{Title(0, j)}</path>");
                var p = Point(angle + arc / 2, radius * .73);
                if (arc * radius > 24) Label(p.X, p.Y + 4, Format(Value(0, j)), color: "white");
                angle += arc;
            }
        }
        else if (chart.Type == "bar" && n > 0)
        {
            var axis = bottom - 17;
            var start = left + Math.Min(72, Math.Max(15, names.Max(x => x.Length) * 6)) + 6;
            double Scale(double v) => start + (v - min) / span * Math.Max(1, right - start - 10);
            for (int i = 0; i <= 4; i++)
            {
                var v = min + span * i / 4;
                html.Append($"<path stroke='#c1cbd2' d='M{F(Scale(v))},{top}V{F(axis)}'/>");
                Label(Scale(v), axis + 13, Format(v));
            }
            var row = (axis - top) / n;
            var bar = row * .76 / Math.Max(1, series.Count);
            for (int j = 0; j < n; j++)
            {
                var y = top + row * (j + .5);
                Label(start - 5, y + 4, names[j], "end");
                for (int i = 0; i < series.Count; i++)
                {
                    var x = Scale(Value(i, j));
                    var zero = Scale(0);
                    html.Append($"<rect x='{F(Math.Min(x, zero))}' y='{F(y + (i - series.Count / 2d) * bar)}' width='{F(Math.Abs(x - zero))}' height='{F(bar * .95)}' fill='{SeriesColor(i)}'>{Title(i, j)}</rect>");
                }
            }
        }
        else if (chart.Type == "radar" && n >= 3)
        {
            var r = Math.Max(1, Math.Min(radius - 20, (right - left) / 2 - 10 - names.Max(x => x.Length) * 5));
            var indices = Enumerable.Range(0, n);
            for (int k = 1; k <= 5; k++)
                html.Append("<polygon points='").Append(string.Join(" ", indices.Select(j => Pair(Point(j * tau / n, r * k / 5)))))
                    .Append("' fill='none' stroke='#bcc8cf'/>");
            foreach (var j in indices)
            {
                var p = Point(j * tau / n, r + 11);
                html.Append($"<path d='M{F(cx)},{F(cy)}L{Pair(Point(j * tau / n, r))}' stroke='#bcc8cf'/>");
                Label(p.X, p.Y + 4, names[j], Math.Abs(p.X - cx) < 3 ? "middle" : p.X < cx ? "end" : "start");
            }
            for (int i = 0; i < series.Count; i++)
            {
                var points = indices.Select(j => Point(j * tau / n, r * (Value(i, j) - min) / span)).ToArray();
                html.Append("<path d='M").Append(Pair(points[0]));
                // Convert the closed Catmull-Rom curve to cubic Bezier segments.
                foreach (var j in indices)
                {
                    var prev = points[(j + n - 1) % n];
                    var p = points[j];
                    var next = points[(j + 1) % n];
                    var after = points[(j + 2) % n];
                    html.Append(" C").Append(Pair((p.X + (next.X - prev.X) / 6, p.Y + (next.Y - prev.Y) / 6)))
                        .Append(' ').Append(Pair((next.X - (after.X - p.X) / 6, next.Y - (after.Y - p.Y) / 6)))
                        .Append(' ').Append(Pair(next));
                }
                html.Append($" Z' stroke='{SeriesColor(i)}' stroke-width='2' fill='none'/>");
                foreach (var j in indices)
                    html.Append($"<circle cx='{F(points[j].X)}' cy='{F(points[j].Y)}' r='2.5' fill='{SeriesColor(i)}'>{Title(i, j)}</circle>");
            }
        }
        html.Append("</svg>");
    }
}
