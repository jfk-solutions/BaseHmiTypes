import type { HmiProperty, HmiValueConverter } from "./HmiProperty.js";
/** Editable engineering settings independent of a binding's preview expression. */
export interface HmiPropertyBindingSettings {
    propertyName?: string;
    tagName?: string;
    address?: string;
    dataType?: string;
    plcTag?: string;
    readOnly?: boolean;
    useIndirectAddressing?: boolean;
    /** The referenced resource list, when the property is bound to one. */
    resourceList?: string;
    /** Exact library content ID for a versioned graphic list. */
    graphicListId?: string;
    /** Exact library content ID for a versioned text list. */
    textListId?: string;
    valueConverter?: HmiValueConverter;
}
export interface HmiValueMappingTable {
    conditionType?: string;
    entries: HmiValueMappingEntry[];
}
export type HmiMultiBitSelection = "ExactAgreement" | "LowestSetBit";
/** UInt64 masks remain bigint; converting them through number loses engineering bits. */
export interface HmiValueMappingEntry {
    rangeType?: string;
    bitDynamizationType?: string;
    from?: number | bigint;
    to?: number | bigint;
    /** Numeric storage types retained when the source distinguishes the width or signedness. */
    fromType?: HmiMappingNumericType;
    toType?: HmiMappingNumericType;
    condition?: bigint;
    relevant?: bigint;
    value?: unknown;
    alternateValue?: unknown;
    valueType?: HmiMappingNumericType;
    alternateValueType?: HmiMappingNumericType;
    flashing?: boolean;
    flashingRate?: string;
    /** Optional custom half-period for a flashing state, in milliseconds. */
    blinkIntervalMilliseconds?: number;
}

export type HmiMappingNumericType = "USInt" | "SInt" | "Int" | "UInt" | "DInt" | "UDInt" | "LInt" | "ULInt" | "Real" | "LReal";

/** Returns the first match, null for no match, or undefined when the table cannot be evaluated. */
export function evaluateHmiValueMapping(
    table: HmiValueMappingTable,
    input: unknown,
    multiBitSelection: HmiMultiBitSelection = "ExactAgreement",
): HmiValueMappingEntry | null | undefined {
    if (table.conditionType === "Range" && isNumber(input)) {
        return table.entries.find(row => {
            switch (row.rangeType) {
                case "Range": return isNumber(row.from) && isNumber(row.to) && input >= row.from && input <= row.to;
                case "From": return isNumber(row.from) && input >= row.from;
                case "To": return isNumber(row.to) && input <= row.to;
                default: return false;
            }
        }) ?? null;
    }

    const bitType = table.conditionType === "Bitmask" ? "MultiBit"
        : table.conditionType === "Singlebit" || table.conditionType === "SingleBit" ? "SingleBit" : undefined;
    if (bitType !== undefined) {
        const integer = typeof input === "bigint" ? input
            : typeof input === "boolean" || (typeof input === "number" && Number.isSafeInteger(input))
                ? BigInt(input) : undefined;
        if (integer === undefined || integer < -0x8000000000000000n || integer > 0xffffffffffffffffn) return undefined;
        const bits = BigInt.asUintN(64, integer);
        for (const row of table.entries) {
            if (row.bitDynamizationType !== bitType || row.condition === undefined) continue;
            // Lowest-set-bit evaluation also tests unconfigured bits below this row's bit.
            const mask = bitType === "MultiBit" && multiBitSelection === "LowestSetBit"
                ? BigInt.asUintN(64, row.condition * 2n - 1n) : row.relevant;
            if (mask !== undefined && (bits & mask) === row.condition) return row;
        }
        return null;
    }
    return undefined;
}

function isNumber(value: unknown): value is number | bigint {
    return typeof value === "bigint" || (typeof value === "number" && Number.isFinite(value));
}

/** Returns the full flash period in milliseconds for preview, or undefined for a solid state. */
export function getHmiMappingFlashPeriodMilliseconds(entry: HmiValueMappingEntry): number | undefined {
    const customPeriod = (entry.blinkIntervalMilliseconds ?? 0) * 2;
    const hasCustomPeriod = Number.isFinite(customPeriod) && customPeriod > 0;
    if (!(entry.flashing ?? hasCustomPeriod)) return undefined;
    if (hasCustomPeriod) return customPeriod;
    switch (entry.flashingRate) {
        case "Slow": return 2000;
        case "Fast": return 500;
        default: return 1000;
    }
}
export class HmiInputBehavior {
    /** Field mode using HmiInputOutputMode values. */
    fieldMode?: HmiProperty<number>;
    enableWriting?: HmiProperty<boolean>;
    acceptOnDeactivated?: HmiProperty<boolean>;
    clearOnActivate?: HmiProperty<boolean>;
    hiddenInput?: HmiProperty<boolean>;
}

export enum HmiInputOutputMode {
    Output = 0,
    Input = 1,
    InputOutput = 2,
}
