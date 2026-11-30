using BaseHmiTypes.Common;
using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Scripts;

public enum HmiScriptType
{
    None,
    Sub,
    Function
}

public sealed class HmiScript : IHmiObject
{
    public List<HmiScriptParameter> Parameters { get; } = [];
    public DateTime? LastModified { get; set; }

    public string? Name { get; set; }

    public string? ModuleName { get; set; }

    public HmiMultilingualText? Comment { get; set; }

    public HmiScriptLanguage Language { get; set; } = HmiScriptLanguage.Unknown;

    public string? SourceCode { get; set; }

    public string? PreCode { get; set; }

    public HmiScriptModule? Module { get; set; }

    public HmiScriptType ScriptType { get; set; } = HmiScriptType.None;
}

/// <summary>The shared code and ordered functions of an editable script module.</summary>
public sealed class HmiScriptModule
{
    public string? GlobalCode { get; set; }
    public List<HmiTextScriptAction> Functions { get; } = [];
}

/// <summary>Shared code scopes used by a graphical screen's event handlers and triggers.</summary>
public sealed class HmiScreenScriptContext
{
    public string? EventGlobalCode { get; set; }
    public string? TriggerGlobalCode { get; set; }
}

public sealed class HmiScriptParameter
{
    public string Name { get; set; } = "";
    public bool ByReference { get; set; } = true;
}
