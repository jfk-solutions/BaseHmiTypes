using BaseHmiTypes.Common;
using BaseHmiTypes.Scripts;
using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Screens;

/// <summary>A character-oriented screen containing ordered entries, rather than pixel-positioned controls.</summary>
public class HmiCharacterScreen : HmiScreen
{
    /// <summary>Physical character grid, when known. Null means unspecified.</summary>
    public int? Columns { get; set; }
    public int? Rows { get; set; }
    public IList<HmiCharacterScreenEntry> Entries { get; } = new List<HmiCharacterScreenEntry>();
    /// <summary>Imported field actions with source owner metadata. Hosts own field observation and dispatch.</summary>
    public IList<HmiEventBinding> FieldEvents { get; } = new List<HmiEventBinding>();
}

public class HmiCharacterScreenEntry
{
    public string Id { get; set; } = string.Empty;
    /// <summary>One slot per object replacement character, in display order.</summary>
    public IList<HmiCharacterField> Fields { get; } = new List<HmiCharacterField>();
    /// <summary>Plain text with significant spaces and LF line breaks. U+FFFC denotes an unresolved field.</summary>
    public HmiMultilingualText Text { get; set; } = new();
}

public sealed class HmiCharacterField
{
    public int Width { get; set; }
    public bool InputEnabled { get; set; }
    public HmiProperty<object>? Selection { get; set; }
    public HmiProperty<object>? Cursor { get; set; }
    public int? VisibleRows { get; set; }
    public string? Format { get; set; }
    public IReadOnlyDictionary<int, HmiMultilingualText>? Labels { get; set; }
    public HmiProperty<object>? Value { get; set; }
}
