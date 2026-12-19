using BaseHmiTypes.Scripts;
using BaseHmiTypes.Scripts.Commands;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace BaseHmiTypes.Tests;

[TestClass]
public sealed class PanelOperandCommandTests
{
    [TestMethod]
    public void BindingsNameLocationsAndRemainIndependent()
    {
        var command = new PanelOperandCommand(PanelOperandOperation.S7ForceTag);
        Assert.AreEqual("PanelOperand.S7ForceTag", command.CommandKey);
        Assert.HasCount(12, command.Arguments);
        command.BindTag(9, "Offset");
        var argument = command.Arguments[9];
        Assert.AreEqual("PointerToBitAddress", argument.PropertyName);
        Assert.AreEqual("BitAddress", argument.ParameterName);
        Assert.AreEqual("Offset", argument.Value!.Value);
        Assert.AreEqual("Tag", argument.Value.ObjectType);
        Assert.AreEqual(HmiScriptArgumentSourceKind.ObjectReference, argument.Value.SourceKind);
        Assert.IsNull(new PanelOperandCommand(command.Operation).Arguments[9].Value);
        Assert.ThrowsExactly<ArgumentException>(() => command.BindTag(0, " "));
        Assert.ThrowsExactly<ArgumentOutOfRangeException>(() => new PanelOperandCommand((PanelOperandOperation)99));
    }
}
