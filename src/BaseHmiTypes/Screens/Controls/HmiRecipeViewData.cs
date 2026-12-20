namespace BaseHmiTypes.Screens.Controls;

public sealed class HmiRecipeViewData
{
    public List<string> Recipes { get; } = new();
    public List<string> Records { get; } = new();
    public Dictionary<string, string> RecipeLabels { get; } = new();
    public Dictionary<string, string> RecordLabels { get; } = new();
    public Dictionary<string, string> ParameterLabels { get; } = new();
    public string? Recipe { get; set; }
    public string? Record { get; set; }
    public Dictionary<string, object?> Values { get; } = new();
    public int Locale { get; set; }
    public bool Dirty { get; set; }
    public bool ReadOnly { get; set; }
}
