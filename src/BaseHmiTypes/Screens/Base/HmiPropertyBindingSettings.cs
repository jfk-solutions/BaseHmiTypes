using System.Globalization;
using System.Numerics;

namespace BaseHmiTypes.Screens.Base;

/// <summary>Editable engineering settings independent of a binding's preview expression.</summary>
public sealed class HmiPropertyBindingSettings
{
    public string? PropertyName { get; set; }
    public string? TagName { get; set; }
    public string? Address { get; set; }
    public string? DataType { get; set; }
    public string? PlcTag { get; set; }
    public bool? ReadOnly { get; set; }
    public bool? UseIndirectAddressing { get; set; }
    /// <summary>The referenced resource list, when the property is bound to one.</summary>
    public string? ResourceList { get; set; }
    /// <summary>Exact library content ID for a versioned graphic list.</summary>
    public string? GraphicListId { get; set; }
    /// <summary>Exact library content ID for a versioned text list.</summary>
    public string? TextListId { get; set; }
    public HmiValueConverter? ValueConverter { get; set; }
}

public enum HmiMultiBitSelection
{
    ExactAgreement,
    LowestSetBit
}

public sealed class HmiValueMappingTable
{
    public string? ConditionType { get; set; }
    public IList<HmiValueMappingEntry> Entries { get; } = new List<HmiValueMappingEntry>();

    /// <summary>Evaluates the first matching range or bit entry.</summary>
    /// <returns>Whether the input and table mode can be evaluated. The entry is null when no row matches.</returns>
    public bool TryEvaluate(object? input, out HmiValueMappingEntry? entry) =>
        TryEvaluate(input, HmiMultiBitSelection.ExactAgreement, out entry);

    public bool TryEvaluate(object? input, HmiMultiBitSelection multiBitSelection, out HmiValueMappingEntry? entry)
    {
        entry = null;
        if (ConditionType == "Range" && IsNumber(input))
        {
            entry = Entries.FirstOrDefault(row => row.RangeType switch
            {
                "Range" => AtLeast(input, row.From) && AtLeast(row.To, input),
                "From" => AtLeast(input, row.From),
                "To" => AtLeast(row.To, input),
                _ => false
            });
            return true;
        }

        var bitType = ConditionType switch
        {
            "Singlebit" or "SingleBit" => "SingleBit",
            "Bitmask" => "MultiBit",
            _ => null
        };
        if (bitType != null && TryGetBits(input, out var bits))
        {
            foreach (var row in Entries)
            {
                if (row.BitDynamizationType != bitType || row.Condition is not ulong expected)
                    continue;

                // Lowest-set-bit evaluation also tests unconfigured bits below this row's bit.
                var mask = bitType == "MultiBit" && multiBitSelection == HmiMultiBitSelection.LowestSetBit
                    ? unchecked(expected * 2 - 1)
                    : row.Relevant;
                if (mask is ulong relevant && (bits & relevant) == expected)
                {
                    entry = row;
                    break;
                }
            }

            return true;
        }

        return false;
    }

    private static bool IsNumber(object? value) => value switch
    {
        double number => !double.IsNaN(number) && !double.IsInfinity(number),
        float number => !float.IsNaN(number) && !float.IsInfinity(number),
        sbyte or byte or short or ushort or int or uint or long or ulong or decimal => true,
        _ => false
    };

    private static bool AtLeast(object? left, object? right)
    {
        if (!IsNumber(left) || !IsNumber(right))
            return false;
        if (left is double or float && right is double or float)
            return Convert.ToDouble(left, CultureInfo.InvariantCulture) >= Convert.ToDouble(right, CultureInfo.InvariantCulture);
        if (TryGetDecimal(left!, out var exactLeft) && TryGetDecimal(right!, out var exactRight))
            return exactLeft >= exactRight;
        return Convert.ToDouble(left, CultureInfo.InvariantCulture) >= Convert.ToDouble(right, CultureInfo.InvariantCulture);
    }

    private static bool TryGetDecimal(object value, out decimal number)
    {
        if (value is double or float)
        {
            double floating = Convert.ToDouble(value, CultureInfo.InvariantCulture);
            if (Math.Truncate(floating) == floating)
            {
                var integer = new BigInteger(floating);
                if (integer >= new BigInteger(decimal.MinValue) && integer <= new BigInteger(decimal.MaxValue))
                {
                    number = (decimal)integer;
                    return true;
                }
            }
            return decimal.TryParse(floating.ToString("R", CultureInfo.InvariantCulture),
                NumberStyles.Float, CultureInfo.InvariantCulture, out number) && (number != 0 || floating == 0);
        }

        number = Convert.ToDecimal(value, CultureInfo.InvariantCulture);
        return true;
    }

    private static bool TryGetBits(object? value, out ulong bits)
    {
        if (value is bool boolean)
        {
            bits = boolean ? 1UL : 0UL;
            return true;
        }

        bits = 0;
        if (value is double floating && Math.Abs(floating) > 9007199254740991d ||
            value is float single && Math.Abs(single) > 16777215f ||
            !IsNumber(value) || !TryGetDecimal(value!, out var number) ||
            number < long.MinValue || number > ulong.MaxValue || number != decimal.Truncate(number))
            return false;
        bits = number < 0 ? unchecked((ulong)(long)number) : (ulong)number;
        return true;
    }
}

/// <summary>Preserves ordered range/bit conditions, typed values and flashing independently.</summary>
public sealed class HmiValueMappingEntry
{
    public HmiMappingNumericType? FromType { get; set; }
    public HmiMappingNumericType? ToType { get; set; }
    public HmiMappingNumericType? ValueType { get; set; }
    public HmiMappingNumericType? AlternateValueType { get; set; }

    public string? RangeType { get; set; }
    public string? BitDynamizationType { get; set; }
    public object? From { get; set; }
    public object? To { get; set; }
    public ulong? Condition { get; set; }
    public ulong? Relevant { get; set; }
    public object? Value { get; set; }
    public object? AlternateValue { get; set; }
    public bool? Flashing { get; set; }
    public string? FlashingRate { get; set; }
    /// <summary>Optional custom half-period for a flashing state, in milliseconds.</summary>
    public double? BlinkIntervalMilliseconds { get; set; }

    /// <summary>Returns the full flash period in milliseconds for preview, or null for a solid state.</summary>
    public double? GetFlashPeriodMilliseconds()
    {
        var customPeriod = BlinkIntervalMilliseconds * 2;
        var hasCustomPeriod = customPeriod is double period && period > 0 && !double.IsInfinity(period);
        if (!(Flashing ?? hasCustomPeriod))
            return null;
        if (hasCustomPeriod)
            return customPeriod;
        return FlashingRate switch
        {
            "Slow" => 2000,
            "Fast" => 500,
            _ => 1000
        };
    }
}

public sealed class HmiInputBehavior
{
    /// <summary>Field mode using HmiInputOutputMode values.</summary>
    public HmiProperty<int>? FieldMode { get; set; }
    public HmiProperty<bool>? EnableWriting { get; set; }
    public HmiProperty<bool>? AcceptOnDeactivated { get; set; }
    public HmiProperty<bool>? ClearOnActivate { get; set; }
    public HmiProperty<bool>? HiddenInput { get; set; }
}

public enum HmiInputOutputMode
{
    Output = 0,
    Input = 1,
    InputOutput = 2,
}

/// <summary>Original numeric type when a serialized value no longer carries its CLR type.</summary>
public enum HmiMappingNumericType { USInt, SInt, Int, UInt, DInt, UDInt, LInt, ULInt, Real, LReal }
