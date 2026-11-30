namespace BaseHmiTypes.Tags;

/// <summary>A named structure and the data type of each of its members.</summary>
public interface IHmiStructureDefinition : IHmiObject
{
    string StructureTypeName { get; }
    IEnumerable<KeyValuePair<string, string?>> Members { get; }
}
