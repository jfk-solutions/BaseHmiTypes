namespace BaseHmiTypes.Screens.Base;

public class HmiFaceplateInterfaceValue
{
    public string? Name { get; set; }

    public object? Value { get; set; }

    /// <summary>Evaluated on the container in its parent screen, once per instance.</summary>
    public HmiScriptProperty<object>? Dynamic { get; set; }

    /// <summary>Interface member on the containing faceplate that supplies this input.</summary>
    public string? SourceInterfaceName { get; set; }

    /// <summary>Project lookup ID of the bound text list. Value retains its script-visible name.</summary>
    public string? TextListId { get; set; }

    public string? TagName { get; set; }

    public string? TagId { get; set; }

    /// <summary>Diagnostic path of an unavailable tag. Never use as a runtime binding.</summary>
    public string? UnresolvedTagName { get; set; }

    public bool IsTagBinding => !string.IsNullOrWhiteSpace(TagName) || !string.IsNullOrWhiteSpace(TagId);
}
