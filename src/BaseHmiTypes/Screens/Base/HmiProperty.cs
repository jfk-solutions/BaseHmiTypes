namespace BaseHmiTypes.Screens.Base;

public enum HmiPropertyKind
{
    Static,
    Default,
    Tag,
    FaceplateInterface,
    Script,
    Expression,
    Blink
}

public enum HmiScriptLanguage
{
    Unknown,
    C,
    VBScript,
    JavaScript,
    StructuredText
}

public enum HmiBlinkCondition
{
    Always,
    WhenTrue,
    WhenFalse
}

public enum HmiBlinkRate
{
    Default,
    Slow,
    Medium,
    Fast
}

public enum HmiTriggerKind
{
    Tag,
    Cycle,
    Event,
    Calendar,
    Alarm,
    Script
}

public enum HmiTagTriggerMode
{
    ValueChange,
    RisingEdge,
    FallingEdge
}

public enum HmiValueConverterKind
{
    Unknown,
    Linear,
    Range,
    Expression,
    Script,
    /// <summary>Resolve an index through the named text list, returning multilingual text.</summary>
    TextList,
    /// <summary>Resolve an index through the named graphic list, returning an image source.</summary>
    GraphicList
}

public abstract class HmiProperty<T>
{
    public abstract HmiPropertyKind Kind { get; }

    public virtual T? StaticValue { get; set; }

    public static implicit operator HmiProperty<T>(T? value)
    {
        return new HmiStaticProperty<T> { StaticValue = value };
    }
}

public abstract class HmiDynamicProperty<T> : HmiProperty<T>
{
    public HmiPropertyBindingSettings? BindingSettings { get; set; }
    public IList<HmiTrigger> Triggers { get; } = new List<HmiTrigger>();
}

public abstract class HmiTrigger
{
    public abstract HmiTriggerKind Kind { get; }

    public string? Name { get; set; }
}

public enum HmiScriptTriggerType { Disabled, T1s, T2s, CustomCycle, Tags, T5s, AutomaticTags, T10s, T100ms, T250ms, T500ms }

/// <summary>Exact Unified script scheduling configuration, including automatic dependency discovery.</summary>
public sealed class HmiScriptTrigger : HmiTrigger
{
    public override HmiTriggerKind Kind => HmiTriggerKind.Script;
    public HmiScriptTriggerType Type { get; set; }
    public string CustomDuration { get; set; } = string.Empty;
    public IList<string> TagNames { get; } = new List<string>();
}

public sealed class HmiTagTrigger : HmiTrigger
{
    public override HmiTriggerKind Kind => HmiTriggerKind.Tag;

    public IList<string> TagNames { get; } = new List<string>();

    public HmiTagTriggerMode Mode { get; set; } = HmiTagTriggerMode.ValueChange;
}

public sealed class HmiCycleTrigger : HmiTrigger
{
    public override HmiTriggerKind Kind => HmiTriggerKind.Cycle;

    public string? CycleName { get; set; }

    public int? CycleTime { get; set; }

    public string? CycleUnit { get; set; }
}

public sealed class HmiEventTrigger : HmiTrigger
{
    public override HmiTriggerKind Kind => HmiTriggerKind.Event;

    public string? EventName { get; set; }
}

public sealed class HmiValueConverter
{
    public HmiMappingNumericType? DefaultValueType { get; set; }

    /// <summary>Ordered conditions and values for preview, editing and export.</summary>
    public HmiValueMappingTable? MappingTable { get; set; }

    /// <summary>The typed default value associated with the exact mapping.</summary>
    public object? DefaultValue { get; set; }

    public HmiValueConverterKind Kind { get; set; } = HmiValueConverterKind.Unknown;

    public string? Name { get; set; }

    public string? Expression { get; set; }

    public HmiScriptLanguage Language { get; set; } = HmiScriptLanguage.Unknown;

    public string? Script { get; set; }

    /// <summary>Linear uses inputMinimum/inputMaximum/outputMinimum/outputMaximum and optional clamp.
    /// Range supports bitPosition or bitSelection (single, lowest, highest), and defaultValue.
    /// TextList and GraphicList use listName and the list's own range/bit policy.</summary>
    public IDictionary<string, object?> Parameters { get; } = new Dictionary<string, object?>();
}

public sealed class HmiStaticProperty<T> : HmiProperty<T>
{
    public override HmiPropertyKind Kind => HmiPropertyKind.Static;
}

public sealed class HmiDefaultProperty<T> : HmiProperty<T>
{
    /// <summary>Native style alternatives; explicit and dynamic properties have no style values.</summary>
    public Dictionary<string, T> StyleValues { get; set; } = new();
    public override HmiPropertyKind Kind => HmiPropertyKind.Default;

    public string? ProfileName { get; set; }

    public string? PropertyName { get; set; }
}

public sealed class HmiTagProperty<T> : HmiDynamicProperty<T>
{
    public override HmiPropertyKind Kind => HmiPropertyKind.Tag;

    /// <summary>Decode a Classic numeric color tag as Windows COLORREF.</summary>
    public bool ResultColorRef { get; set; }

    public string? TagName { get; set; }

    /// <summary>
    /// Gets or sets the metadata property selected from the tag, when the binding targets
    /// a tag attribute rather than its runtime value.
    /// </summary>
    public string? PropertyName { get; set; }
}

public sealed class HmiFaceplateInterfaceProperty<T> : HmiProperty<T>
{
    public HmiValueConverter? ValueConverter { get; set; }

    public override HmiPropertyKind Kind => HmiPropertyKind.FaceplateInterface;

    public string? InterfaceName { get; set; }
}

public sealed class HmiScriptProperty<T> : HmiDynamicProperty<T>
{
    public HmiScriptTagInput? TagInput { get; set; }

    /// <summary>Interpret a numeric return value as a Windows COLORREF.</summary>
    public bool ResultColorRef { get; set; }

    /// <summary>Optional callable signature; Script contains the editable body.</summary>
    public string? FunctionName { get; set; }

    public IList<string> ParameterNames { get; } = new List<string>();
    public bool? Async { get; set; }
    public string? GlobalDefinitionAreaScriptCode { get; set; }

    public override HmiPropertyKind Kind => HmiPropertyKind.Script;

    public HmiScriptLanguage Language { get; set; } = HmiScriptLanguage.Unknown;

    public string? Script { get; set; }
}

public sealed class HmiExpressionProperty<T> : HmiDynamicProperty<T>
{
    public override HmiPropertyKind Kind => HmiPropertyKind.Expression;

    public string? Expression { get; set; }

    public IList<HmiValueConverter> Converters { get; } = new List<HmiValueConverter>();
}

public sealed class HmiBlinkProperty<T> : HmiProperty<T>
{
    /// <summary>Independent base value used while flashing is disabled.</summary>
    public HmiProperty<T>? InactiveValue { get; set; }

    /// <summary>Dynamic enable and on-phase values use their own triggers.</summary>
    public HmiProperty<bool>? ConditionSource { get; set; }
    public HmiProperty<T>? BlinkSource { get; set; }
    public HmiProperty<T>? OffSource { get; set; }

    public override HmiPropertyKind Kind => HmiPropertyKind.Blink;

    public T? BlinkValue { get; set; }

    public HmiBlinkCondition Condition { get; set; } = HmiBlinkCondition.Always;

    public HmiBlinkRate Rate { get; set; } = HmiBlinkRate.Default;

    public string? ConditionTagName { get; set; }
}

public static class HmiProperty
{
    public static HmiStaticProperty<T> Static<T>(T? value)
    {
        return new HmiStaticProperty<T> { StaticValue = value };
    }

    public static HmiDefaultProperty<T> Default<T>(T? value, string? profileName = null, string? propertyName = null)
    {
        return new HmiDefaultProperty<T>
        {
            StaticValue = value,
            ProfileName = profileName,
            PropertyName = propertyName
        };
    }

    public static HmiTagProperty<T> Tag<T>(string tagName, T? fallbackValue = default, string? propertyName = null)
    {
        return new HmiTagProperty<T> { TagName = tagName, StaticValue = fallbackValue, PropertyName = propertyName };
    }

    public static HmiFaceplateInterfaceProperty<T> FaceplateInterface<T>(string interfaceName, T? fallbackValue = default)
    {
        return new HmiFaceplateInterfaceProperty<T> { InterfaceName = interfaceName, StaticValue = fallbackValue };
    }

    public static HmiScriptProperty<T> Script<T>(string script, HmiScriptLanguage language, T? fallbackValue = default)
    {
        return new HmiScriptProperty<T> { Script = script, Language = language, StaticValue = fallbackValue };
    }

    public static HmiExpressionProperty<T> Expression<T>(string expression, T? fallbackValue = default)
    {
        return new HmiExpressionProperty<T> { Expression = expression, StaticValue = fallbackValue };
    }

    public static HmiBlinkProperty<T> Blink<T>(
        T? staticValue,
        T? blinkValue,
        HmiBlinkRate rate = HmiBlinkRate.Default,
        HmiBlinkCondition condition = HmiBlinkCondition.Always,
        string? conditionTagName = null)
    {
        return new HmiBlinkProperty<T>
        {
            StaticValue = staticValue,
            BlinkValue = blinkValue,
            Rate = rate,
            Condition = condition,
            ConditionTagName = conditionTagName
        };
    }
}

public static class HmiPropertyExtensions
{
    public static T? GetStaticValue<T>(this HmiProperty<T>? property)
    {
        return property == null ? default : property.StaticValue;
    }

    public static T GetStaticValueOrDefault<T>(this HmiProperty<T>? property, T defaultValue = default!)
    {
        return property == null ? defaultValue : property.StaticValue ?? defaultValue;
    }
}

public sealed record HmiScriptTagInput(string Name, string Result);
