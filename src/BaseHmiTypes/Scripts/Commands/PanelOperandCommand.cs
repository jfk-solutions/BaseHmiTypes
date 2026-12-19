namespace BaseHmiTypes.Scripts.Commands;

/// <summary>Panel operand commands refer to locations. They do not grant PLC write access.</summary>
public sealed class PanelOperandCommand : HmiScriptCommand
{
    private static readonly string[] ForceFields =
    [
        "Channel", "OperandType", "DataBlock", "WordAddress", "DisplayFormat",
        "DoubleWordTag", "WordTag", "StringTag", "ChangeTag"
    ];

    public PanelOperandOperation Operation { get; }

    public override string CommandName => "PanelOperand." + Operation;

    public PanelOperandCommand(PanelOperandOperation operation)
    {
        Operation = operation;
        string[] fields = operation switch
        {
            PanelOperandOperation.SelectStatusForce or PanelOperandOperation.DeselectStatusForce => ["StatusTag"],
            PanelOperandOperation.StatusAddressChanged => ["ChangeTag"],
            PanelOperandOperation.S5ForceTag => ForceFields,
            PanelOperandOperation.S7ForceTag => [.. ForceFields, "BitAddress", "BitTag", "RealTag"],
            PanelOperandOperation.HideStatusForce => ["Operand", "Format"],
            _ => throw new ArgumentOutOfRangeException(nameof(operation))
        };
        foreach (var role in fields)
            AddArgument("PointerTo" + role, role, HmiScriptCommandParameterDirection.In);
    }

    public void BindTag(int index, string tagName)
    {
        if (string.IsNullOrWhiteSpace(tagName)) throw new ArgumentException("Tag name required", nameof(tagName));
        Arguments[index].Value = new HmiScriptArgumentValue
        {
            SourceKind = HmiScriptArgumentSourceKind.ObjectReference,
            ObjectType = "Tag",
            Value = tagName
        };
    }
}
