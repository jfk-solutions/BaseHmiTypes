namespace BaseHmiTypes.Scripts.Commands;

public sealed class PanelDialogCommand : HmiScriptCommand
{
    public override string CommandName => "ShowPanelDialog";

    public PanelDialogCommand(PanelDialog dialog)
    {
        AddArgument("Dialog", "Dialog", HmiScriptCommandParameterDirection.In).Value =
            new HmiScriptArgumentValue { SourceKind = HmiScriptArgumentSourceKind.Constant, Value = dialog.ToString() };
    }
}
