import type { HmiOfficeChart } from "../../screens/base/HmiOcxControl.js";

type Escape = (value: string) => string;
const palette = ["#317fa0", "#ce793a", "#509273", "#97669c", "#c5a132", "#556ca2"];
const color = (value: string | undefined, fallback: string) => value && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
const round = (n: number) => Math.round(n * 100) / 100;

export function officeChartSvg(chart: HmiOfficeChart, width: number, height: number, escape: Escape): string {
  const w = Math.max(160, width), h = Math.max(120, height);
  const { categories, title, legend, series } = chart;
  const n = categories.length;
  const seriesColor = (i: number) => color(series[i].color, palette[i % palette.length]);
  const categoryColor = (i: number) => palette[i % palette.length];
  const format = (v: number) => chart.percent ? round(100 * v) + "%" : String(round(v));
  const svg = [`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 ${w} ${h}" role="img" font-family="Arial,sans-serif" font-size="11" fill="#263540">`,
    `<rect width="${w}" height="${h}" fill="${color(chart.background, "#ffffff")}" stroke="${color(chart.border, "none")}"/>`];
  const label = (x: number, y: number, value: string, anchor = "middle", attrs = "") =>
    svg.push(`<text x="${round(x)}" y="${round(y)}" text-anchor="${anchor}"${attrs}>${escape(value)}</text>`);
  if (title) label(w/2, 19, title, "middle", ' font-size="13" font-weight="bold"');
  const top = title ? 30 : 8;
  const bottom = h - (legend === "bottom" ? 27 : 8);
  const left = legend === "left" ? Math.min(w * .36, 112) : 8;
  const right = w - 8;
  const cx = (left + right) / 2, cy = (top + bottom) / 2;
  const radius = Math.min(right - left, bottom - top) / 2;
  if (legend) {
    const pie = chart.type === "pie";
    const names = pie ? categories : series.map((s, i) => s.caption || String(i+1));
    names.forEach((name, i) => {
      const x = legend === "left" ? 9 : 12 + i * (w-12)/names.length;
      const y = legend === "left" ? cy + (i - (names.length-1)/2) * Math.min(20, (bottom-top)/names.length) : h-13;
      svg.push(`<rect x="${x}" y="${y-5}" width="10" height="10" fill="${pie ? categoryColor(i) : seriesColor(i)}"/>`);
      label(x+15, y+4, name, "start");
    });
  }
  const point = (angle: number, r: number) => [round(cx + r*Math.sin(angle)), round(cy - r*Math.cos(angle))];
  const tau = 2 * Math.PI;
  const value = (i: number, j: number) => Number.isFinite(series[i]?.values[j]) ? series[i].values[j] : 0;
  let min = 0, max = 0;
  for (const s of series) for (const v of s.values) if (Number.isFinite(v)) {
    min = Math.min(min, v);
    max = Math.max(max, v);
  }
  if (chart.type === "pie") {
    const values = categories.map((_, j) => Math.abs(value(0, j)));
    const total = values.reduce((a,b) => a+b, 0);
    let angle = 0;
    values.forEach((v, j) => {
      if (!v) return;
      const arc = tau * v / total;
      const fill = categoryColor(j);
      const data = `<title>${escape(categories[j])} · ${format(value(0,j))}</title>`;
      if (v === total) svg.push(`<circle cx="${cx}" cy="${cy}" r="${radius}" fill="${fill}">${data}</circle>`);
      else svg.push(`<path fill="${fill}" stroke="#fff" d="M${cx},${cy} L${point(angle,radius)} A${radius},${radius} 0 ${arc > Math.PI ? 1 : 0} 1 ${point(angle+arc,radius)} Z">${data}</path>`);
      if (arc * radius > 24) {
        const [x,y] = point(angle + arc/2, radius*.73);
        label(x,y+4,format(value(0,j)),"middle",' fill="white" font-weight="bold"');
      }
      angle += arc;
    });
  } else if (chart.type === "bar" && n) {
    const axis = bottom-17, start = left + Math.min(72, Math.max(...categories.map(s => s.length * 6), 15)) + 6;
    const span = max-min || 1;
    const scale = (v: number) => round(start + (v-min)/span * (right-start-10));
    for (let i=0; i<=4; i++) {
      const v = min + span * i/4, x = scale(v);
      svg.push(`<path stroke="#c1cbd2" d="M${x},${top}V${axis}"/>`);
      label(x,axis+13,format(v));
    }
    const row = (axis-top)/n, bar = row*.76 / Math.max(1,series.length);
    categories.forEach((name,j) => {
      const y = axis-row*(j+.5);
      label(start-6,y+4,name,"end");
      series.forEach((s,i) => {
        const v = value(i,j), x = scale(v), zero = scale(0);
        svg.push(`<rect x="${Math.min(x,zero)}" y="${round(y+(i-series.length/2)*bar)}" width="${round(Math.abs(x-zero))}" height="${round(bar*.95)}" fill="${seriesColor(i)}"><title>${escape(name)} · ${escape(s.caption ?? "")} ${format(v)}</title></rect>`);
      });
    });
  } else if (chart.type === "radar" && n >= 3) {
    const r = Math.max(1, Math.min(radius-20, (right-left)/2 - 10 - Math.max(...categories.map(s=>s.length))*5));
    const axis = (i:number, size:number) => point(i*tau/n, size);
    for (let i=1;i<=5;i++)
      svg.push(`<polygon points="${categories.map((_,j)=>axis(j,r*i/5)).join(" ")}" fill="none" stroke="#bcc8cf"/>`);
    categories.forEach((name,j) => {
      svg.push(`<path d="M${cx},${cy}L${axis(j,r)}" stroke="#bcc8cf"/>`);
      const [x,y] = axis(j,r+11);
      label(x,y+4,name,Math.abs(x-cx)<3?"middle":x<cx?"end":"start");
    });
    series.forEach((s,i) => {
      const pts = categories.map((_,j)=>axis(j,r*(value(i,j)-min)/(max-min||1)));
      // Closed Catmull-Rom spline converted to cubic Bezier segments.
      let path = "M"+pts[0];
      pts.forEach((p,j) => {
        const prev=pts[(j+n-1)%n], next=pts[(j+1)%n], after=pts[(j+2)%n];
        const a=p.map((v,k)=>round(v+(next[k]-prev[k])/6));
        const b=next.map((v,k)=>round(v-(after[k]-p[k])/6));
        path += ` C${a} ${b} ${next}`;
      });
      svg.push(`<path d="${path} Z" stroke="${seriesColor(i)}" stroke-width="2" fill="none"/>`);
      pts.forEach(([x,y],j)=>svg.push(`<circle cx="${x}" cy="${y}" r="2.5" fill="${seriesColor(i)}"><title>${escape(categories[j])} · ${escape(s.caption ?? "")} ${format(value(i,j))}</title></circle>`));
    });
  }
  return svg.join("") + "</svg>";
}

export function officeSheetHtml(rows: string[][], escape: Escape): string {
  const columns = rows.reduce((count,row)=>Math.max(count,row.length),0);
  const cell = "padding:4px 8px;border:1px solid #c1c9ce;white-space:nowrap";
  const header = (name:string) => `<th style="${cell};background:#e5e9ec;font-weight:normal">${name}</th>`;
  const html = ['<table style="border-collapse:collapse;font:12px Arial,sans-serif;color:#253442;background:#fff"><thead><tr>',header("")];
  for (let i=1;i<=columns;i++) {
    let name="";
    for(let n=i;n;n=Math.floor((n-1)/26)) name=String.fromCharCode(65+(n-1)%26)+name;
    html.push(header(name));
  }
  html.push("</tr></thead><tbody>");
  rows.forEach((row,i)=>{
    html.push("<tr>",header(String(i+1)));
    for(let j=0;j<columns;j++){
      const text=row[j]??"";
      html.push(`<td style="${cell};min-width:60px;text-align:${/^-?[\d.]+%?$/.test(text)?"right":"left"}">${escape(text)}</td>`);
    }
    html.push("</tr>");
  });
  return html.join("")+"</tbody></table>";
}
