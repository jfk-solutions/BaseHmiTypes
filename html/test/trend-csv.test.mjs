import assert from "node:assert/strict";
import test from "node:test";
import { formatFunctionTrendCsv, formatTrendCsv, trendCsvFileName } from "../dist/trend-csv.js";

test("CSV preserves numeric data and quotes text without spreadsheet formulas", () => {
  const rows = [
    { time: 0, trend: 'Temp, "A"\nTank', windowName: " +command", value: -7.5, quality: "uncertain" },
    { time: 1, trend: "@formula", value: null, quality: "bad" },
    { time: 1e17, trend: "Invalid timestamp", value: 1 },
  ];
  assert.equal(formatTrendCsv(rows),
    'Timestamp,Trend,Window,Value,Quality\r\n' +
    '1970-01-01T00:00:00.000Z,"Temp, ""A""\nTank","\' +command",-7.5,"uncertain"\r\n' +
    '1970-01-01T00:00:00.001Z,"\'@formula","",,"bad"\r\n');
  assert.equal(formatTrendCsv([]), "");
});

test("downloads use a CSV filename without a saved directory", () => {
  assert.equal(trendCsvFileName("C:\\Export\\Tank.CSV"), "Tank.csv");
  assert.equal(trendCsvFileName("../../Tank:Temperature"), "Tank_Temperature.csv");
  assert.equal(trendCsvFileName(".."), "trend.csv");
});

test("Function Trend CSV keeps pair order, both tag names, and quality", () => {
  const rows = [
    { trend: "Curve", windowName: "Plot", xTag: "007", yTag: "@Tag", x: 2, y: -3, quality: "uncertain" },
    { trend: "Curve", windowName: "Plot", xTag: "007", yTag: "@Tag", x: 1, y: null, quality: "bad" },
  ];
  assert.equal(formatFunctionTrendCsv(rows),
    'Trend,Window,X Tag,X Value,Y Tag,Y Value,Quality\r\n' +
    '"Curve","Plot","007",2,"\'@Tag",-3,"uncertain"\r\n' +
    '"Curve","Plot","007",1,"\'@Tag",,"bad"\r\n');
  assert.equal(formatFunctionTrendCsv([]), "");
});
