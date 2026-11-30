namespace BaseHmiTypes.Screens.Base;

/// <summary>Source settings retained alongside the normalized screen model.</summary>
public sealed class HmiVisualDetails
{
    public string? SourceTypeName { get; set; }
    public int? SourceOrder { get; set; }

    /// <summary>Explicit settings and omissions. A null value records a setting supplied by the source style or defaults.</summary>
    public Dictionary<string, object?> Properties { get; } = new(StringComparer.Ordinal);
}

/// <summary>A named type of visual subcomponent, with its explicitly configured settings.</summary>
public sealed class HmiVisualPart
{
    public HmiVisualPart(string typeName) => TypeName = typeName;

    public string TypeName { get; }
    public Dictionary<string, object?> Properties { get; } = new(StringComparer.Ordinal);
}

/// <summary>A visual subcomponent in an ordered collection. A missing name represents an unnamed entry.</summary>
public sealed class HmiVisualPartEntry
{
    public HmiVisualPartEntry(string? name, HmiVisualPart part)
    {
        Name = name;
        Part = part;
    }

    public string? Name { get; }
    public HmiVisualPart Part { get; }
    public bool IsDefault { get; set; }
}

public enum HmiVisualResourceKind
{
    PaletteColor,
    Graphic
}

/// <summary>A symbolic reference to a named resource in a palette or collection.</summary>
public sealed class HmiVisualResourceReference
{
    public HmiVisualResourceReference(HmiVisualResourceKind kind, string collectionName, string name)
    {
        Kind = kind;
        CollectionName = collectionName;
        Name = name;
    }

    public HmiVisualResourceKind Kind { get; }
    public string CollectionName { get; }
    public string Name { get; }
}
