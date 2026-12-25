export type YamlFields = Map<string, unknown>;
const crlf = "\r\n";
const lineBreak = /[\r\n\u0085\u2028\u2029]/;
const nonPrintable = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x84\x86-\x9f\ud800-\udfff\ufffe\uffff]/;

/** A single-precision scalar whose spelling must round-trip as a 32-bit float. */
export class YamlSingle {
  constructor(readonly value: number) {}
}

export function fields(initial: Record<string, unknown> = {}): YamlFields {
  return new Map(Object.entries(initial));
}

export function section(group: string, name: string, content: YamlFields): YamlFields {
  return new Map([[group, new Map([[name, content]])]]);
}

export function set(target: YamlFields, name: string, value: unknown): void {
  if (value !== undefined && value !== null && value !== "") target.set(name, value);
}

export function normalizeLines(text: string): string {
  return text.replace(/\r\n|\r|\n/g, "\r\n");
}

/** Emits the ordered mappings, scalar sequences, and literals used by WinCC ML documents. */
export function writeYaml(document: YamlFields): string {
  const output = ["#Version: 2.0\r\n#DirectExport\r\n\r\n"];
  writeMapping(document, 0);
  return output.join("") + crlf;

  function writeMapping(mapping: ReadonlyMap<string, unknown>, depth: number, firstPrefix?: string): void {
    const indent = " ".repeat(depth);
    for (const [key, raw] of mapping) {
      const start = firstPrefix ?? indent;
      const explicit = key.includes("\n");
      if (explicit) writeValue(start + "?", key, depth + 2);
      const prefix = explicit ? indent + ":" : start + scalar(key, true) + ":";
      firstPrefix = undefined;
      const value = asMapping(raw) ?? raw;
      if (explicit && value instanceof Map && value.size) {
        writeMapping(value, depth + 2, prefix + " ");
      } else if (value instanceof Map && value.size) {
        output.push(prefix, crlf);
        writeMapping(value, depth + 2);
      } else if (Array.isArray(value) && value.length) {
        output.push(prefix, crlf);
        writeSequence(value, depth);
      } else {
        writeValue(prefix, value, depth + 2);
      }
    }
  }

  function writeSequence(sequence: readonly unknown[], depth: number, firstPrefix?: string): void {
    const indent = " ".repeat(depth);
    for (const raw of sequence) {
      const prefix = (firstPrefix ?? indent) + "-";
      firstPrefix = undefined;
      const entry = asMapping(raw) ?? raw;
      if (entry instanceof Map && entry.size) writeMapping(entry, depth + 2, prefix + " ");
      else if (Array.isArray(entry) && entry.length) writeSequence(entry, depth + 2, prefix + " ");
      else writeValue(prefix, entry, depth + 2);
    }
  }

  function writeValue(prefix: string, value: unknown, depth: number): void {
    if (typeof value !== "string" || !lineBreak.test(value) ||
        nonPrintable.test(value) || / $|[\r\n\u0085\u2028\u2029] +[\r\n\u0085\u2028\u2029]/.test(value)) {
      output.push(prefix, " ", scalar(value), crlf);
      return;
    }

    const literal = value.includes("\n");
    const indentation = value.startsWith(" ") || lineBreak.test(value[0]) ? "2" : "";
    const endsWithBreak = lineBreak.test(value.at(-1) ?? "");
    const chomp = !endsWithBreak ? "-" : lineBreak.test(value.at(-2) ?? "") ? "+" : "";
    output.push(prefix, " ", literal ? "|" : ">", indentation, chomp, crlf);

    const segments = value.split(/(\r\n|[\r\n\u0085\u2028\u2029])/);
    for (let index = 0; index < segments.length; index += 2) {
      const line = segments[index];
      const separator = segments[index + 1];
      if (line) output.push(" ".repeat(depth), line);
      if (!separator) continue;
      const unicodeBreak = separator === "\u2028" || separator === "\u2029";
      if (!literal && !unicodeBreak && /^\S/.test(line)) {
        let next = index + 2;
        while (next < segments.length && !segments[next]) next += 2;
        if (/^\S/.test(segments[next] ?? "")) output.push(crlf);
      }
      output.push(unicodeBreak ? separator : crlf);
    }
    if (!endsWithBreak) output.push(crlf);
  }
}

function asMapping(value: unknown): YamlFields | undefined {
  if (!value || typeof value !== "object") return undefined;
  const prototype = Object.getPrototypeOf(value);
  if (prototype === null || prototype === Object.prototype) return fields(value as Record<string, unknown>);
  return undefined;
}

function scalar(value: unknown, key = false): string {
  if (value == null) return "";
  if (value instanceof Map && !value.size) return "{}";
  if (Array.isArray(value) && !value.length) return "[]";
  if (typeof value === "boolean") return String(value);
  if (typeof value === "bigint") return String(value);
  if (typeof value === "number") return formatNumber(value);
  if (value instanceof YamlSingle) return formatNumber(value.value, true);
  if (typeof value !== "string") throw new TypeError("Unsupported WinCC ML YAML value.");
  // YamlDotNet 18 protects strings that YAML would otherwise resolve as null.
  if (value === "~" || value === "null" || value === "Null" || value === "NULL") return doubleQuote(value);
  if (nonPrintable.test(value) || lineBreak.test(value) || (key && value.length > 1024)) return doubleQuote(value);
  if (value === "" || /^[ \t]|[ \t]$/.test(value) || /^[-?:](?:[ \t]|$)|^[,\[\]{}#&*!|>'"%@`]/.test(value) ||
      /:[ \t]|:$|[ \t]#/.test(value) || /^(?:---|\.\.\.)/.test(value))
    return value.includes("'") ? doubleQuote(value) : "'" + value + "'";
  return value;
}

function doubleQuote(value: string): string {
  const escapes: Record<string, string> = {
    "\0": "0", "\x07": "a", "\b": "b", "\t": "t", "\n": "n", "\x0b": "v", "\f": "f", "\r": "r",
    "\x1b": "e", '"': '"', "\\": "\\", "\u0085": "N", "\u2028": "L", "\u2029": "P",
  };
  let result = '"';
  for (const character of value) {
    if (Object.hasOwn(escapes, character)) result += "\\" + escapes[character];
    else if (nonPrintable.test(character)) {
      const code = character.codePointAt(0)!;
      const width = code > 0xffff ? 8 : code > 0xff ? 4 : 2;
      result += "\\" + (width === 8 ? "U" : width === 4 ? "u" : "x") + code.toString(16).padStart(width, "0").toUpperCase();
    } else result += character;
  }
  return result + '"';
}

function formatNumber(value: number, single = false): string {
  if (single) value = Math.fround(value);
  if (Number.isNaN(value)) return ".nan";
  if (!Number.isFinite(value)) return value > 0 ? ".inf" : "-.inf";
  if (Object.is(value, -0)) return "-0";
  let number = value;
  if (single) {
    // Find the shortest decimal that round-trips at the source precision.
    for (let digits = 1; digits <= 9; digits++) {
      number = Number(value.toPrecision(digits));
      if (Math.fround(number) === value) break;
    }
  }
  const magnitude = Math.abs(number);
  if (!magnitude || (magnitude >= 0.0001 && magnitude < (single ? 1e9 : 1e17))) return String(number);
  const [mantissa, exponent] = number.toExponential().split("e");
  const power = Number(exponent);
  return mantissa + "E" + (power < 0 ? "-" : "+") + Math.abs(power).toString().padStart(2, "0");
}
