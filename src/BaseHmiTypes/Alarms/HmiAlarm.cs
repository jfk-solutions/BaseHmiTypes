using BaseHmiTypes.Common;
using BaseHmiTypes.Scripts;
using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Alarms;

public abstract class HmiAlarm : IHmiObject
{
    /// <summary>Imported alarm actions; hosts own event observation and dispatch.</summary>
    public IList<HmiEventBinding> Events { get; } = new List<HmiEventBinding>();

    public IDictionary<string, string> SourceProperties { get; } = new Dictionary<string, string>(StringComparer.Ordinal);

    public DateTime? LastModified { get; set; }

    public string? Name { get; set; }
}

public sealed class HmiAlarmClass
{
    public int? Id { get; set; }
    public int? GlobalId { get; set; }

    public string? Name { get; set; }

    public int Priority { get; set; }

    public bool Acknowledgement { get; set; }

    public bool LoggedOnly { get; set; }

    public override string ToString()
    {
        return Name + " (" + Priority + ")";
    }
}

public sealed class HmiAlarmUserDataEntry
{
    public string? Name { get; set; }

    public string? Value { get; set; }
}

public abstract class HmiBaseAlarm : HmiAlarm
{
    public bool? Enabled { get; set; }

    public int TiaAlarmId { get; set; }

    public int AlarmId { get; set; }

    /// <summary>Optional source display number, separate from neutral identity; zero is valid. Never used for event routing.</summary>
    public int? DisplayNumber { get; set; }

    public int Priority { get; set; }

    public string? PriorityTag { get; set; }

    public int? MinimumDurationMilliseconds { get; set; }

    public bool? ExposedAsTag { get; set; }

    public string? UserData { get; set; }

    public IList<HmiAlarmUserDataEntry> UserDataEntries { get; } = new List<HmiAlarmUserDataEntry>();

    public string? Command { get; set; }

    public int? GroupId { get; set; }
    public bool? SingleAcknowledgement { get; set; }

    public bool? Latched { get; set; }

    public HmiAlarmClass? AlarmClass { get; set; }
    public int? MessageTypeId { get; set; }

    public HmiMultilingualText? AlarmText { get; set; }
    /// <summary>Individual message columns in display order. Missing slots retain their position.</summary>
    public IReadOnlyList<HmiMultilingualText?>? MessageTexts { get; set; }

    public HmiMultilingualText? InfoText { get; set; }

    public HmiMultilingualText? AdditionalText1 { get; set; }
    public HmiMultilingualText? AdditionalText2 { get; set; }
    public HmiMultilingualText? AdditionalText3 { get; set; }
    public HmiMultilingualText? AdditionalText4 { get; set; }
    public HmiMultilingualText? AdditionalText5 { get; set; }
    public HmiMultilingualText? AdditionalText6 { get; set; }
    public HmiMultilingualText? AdditionalText7 { get; set; }
    public HmiMultilingualText? AdditionalText8 { get; set; }
    public HmiMultilingualText? AdditionalText9 { get; set; }

    public string? ProcessValueTag1 { get; set; }
    public string? ProcessValueTag2 { get; set; }
    public string? ProcessValueTag3 { get; set; }
    public string? ProcessValueTag4 { get; set; }
    public string? ProcessValueTag5 { get; set; }
    public string? ProcessValueTag6 { get; set; }
    public string? ProcessValueTag7 { get; set; }
    public string? ProcessValueTag8 { get; set; }
    public string? ProcessValueTag9 { get; set; }
    public string? ProcessValueTag10 { get; set; }

    public string? Area { get; set; }

    public string? Origin { get; set; }

    public string? TriggerLabel { get; set; }

    public string? MessageSource { get; set; }

    public HmiMultilingualText? FileMessage { get; set; }

    public HmiMultilingualText? PrinterMessage { get; set; }

    public string? OutOfAlarmLabel { get; set; }

    public string? OutOfAlarmMessageSource { get; set; }

    public HmiMultilingualText? OutOfAlarmFileMessage { get; set; }

    public HmiMultilingualText? OutOfAlarmPrinterMessage { get; set; }

    public string? AcknowledgeMessageSource { get; set; }

    public HmiMultilingualText? AcknowledgeFileMessage { get; set; }

    public HmiMultilingualText? AcknowledgePrinterMessage { get; set; }

    public string? AlarmIdentification { get; set; }

    public string? InAlarmStatusTag { get; set; }

    public string? HighInAlarmStatusTag { get; set; }

    public string? LowInAlarmStatusTag { get; set; }

    public string? DisabledStatusTag { get; set; }

    public string? AcknowledgedStatusTag { get; set; }

    public string? HighAcknowledgedStatusTag { get; set; }

    public string? LowAcknowledgedStatusTag { get; set; }

    public string? SuppressedStatusTag { get; set; }

    public string? ShelvedStatusTag { get; set; }

    public string? RemoteAcknowledgeAllTag { get; set; }

    public bool? RemoteAcknowledgeAllAutoReset { get; set; }

    public string? RemoteDisableTag { get; set; }

    public bool? RemoteDisableAutoReset { get; set; }

    public string? RemoteEnableTag { get; set; }

    public bool? RemoteEnableAutoReset { get; set; }

    public string? RemoteSuppressTag { get; set; }

    public bool? RemoteSuppressAutoReset { get; set; }

    public string? RemoteUnsuppressTag { get; set; }

    public bool? RemoteUnsuppressAutoReset { get; set; }

    public string? RemoteShelveAllTag { get; set; }

    public bool? RemoteShelveAllAutoReset { get; set; }

    public string? RemoteShelveDurationTag { get; set; }

    public string? RemoteUnshelveTag { get; set; }

    public bool? RemoteUnshelveAutoReset { get; set; }
}

public sealed class HmiDiscreteAlarm : HmiBaseAlarm
{
    public string? TriggerTag { get; set; }

    public int TriggerBitNumber { get; set; }

    public string? TriggerMode { get; set; }

    public string? AcknowledgementTag { get; set; }

    public int AcknowledgementBitNumber { get; set; }

    public string? PlcAcknowledgementTag { get; set; }

    public int PlcAcknowledgementBitNumber { get; set; }

    public int? TriggerValue { get; set; }

    public string? TriggerReference { get; set; }

    public HmiAlarmTriggerReferenceKind TriggerReferenceKind { get; set; }

    public bool? UseAcknowledgeAll { get; set; }

    public int? AcknowledgeAllValue { get; set; }

    public string? HandshakeTag { get; set; }

    public string? RemoteAcknowledgeExpression { get; set; }

    public string? RemoteAcknowledgeHandshakeTag { get; set; }

    public string? MessageTag { get; set; }

    public string? MessageNotificationTag { get; set; }

    public string? MessageHandshakeExpression { get; set; }

    public HmiColor? BackgroundColor { get; set; }

    public HmiColor? ForegroundColor { get; set; }

    public bool? AudioEnabled { get; set; }

    public bool? DisplayEnabled { get; set; }

    public bool? PrintEnabled { get; set; }

    public bool? WriteMessageToTag { get; set; }

    public bool? AcknowledgementAutoReset { get; set; }

    public bool? HandshakeAutoReset { get; set; }
}

public enum HmiAlarmTriggerReferenceKind
{
    Unknown,
    Specific,
    All,
    Unassigned
}

public sealed class HmiAnalogAlarm : HmiBaseAlarm
{
    public string? TriggerTag { get; set; }

    public string? TargetValueConstant { get; set; }

    public string? TargetValueTag { get; set; }

    public string? TargetValueType { get; set; }

    public string? DeviationValueConstant { get; set; }

    public string? DeviationValueTag { get; set; }

    public string? DeviationValueType { get; set; }

    public string? LimitMode { get; set; }

    public string? LimitValueConstant { get; set; }

    public string? LimitValueTag { get; set; }

    public string? LimitValueType { get; set; }

    public double? DeadbandValue { get; set; }

    public bool? DeadbandPercentage { get; set; }

    public string? AcknowledgementTag { get; set; }

    public bool? AcknowledgementAutoReset { get; set; }

    public string? HandshakeTag { get; set; }

    public bool? HandshakeAutoReset { get; set; }
}

public sealed class HmiOpcUaAlarm : HmiAlarm
{
    public string? Area { get; set; }

    public string? ConditionTypeId { get; set; }

    public DateTime LastSyncTime { get; set; }

    public string? NotifyNodeId { get; set; }

    public string? Connection { get; set; }
}

public sealed class HmiSystemAlarm : HmiAlarm
{
    public int TiaAlarmId { get; set; }

    public int AlarmId { get; set; }

    public HmiAlarmClass? AlarmClass { get; set; }

    public HmiMultilingualText? AlarmText { get; set; }
}

public sealed class HmiAlarmAppearance
{
    public uint BackColor { get; set; }
    public uint TextColor { get; set; }
    public bool Flashing { get; set; }
}

public sealed class HmiAlarmClassAppearance
{
    public string Name { get; set; } = "";
    public int? ControllerId { get; set; }
    public HmiAlarmAppearance? Raised { get; set; }
    public HmiAlarmAppearance? RaisedAcknowledged { get; set; }
    public HmiAlarmAppearance? Cleared { get; set; }
    public HmiAlarmAppearance? ClearedAcknowledged { get; set; }
}

public sealed class HmiAlarmList : IHmiObject
{
    public IList<HmiAlarmClassAppearance> ClassAppearances { get; } = new List<HmiAlarmClassAppearance>();
    public DateTime? LastModified { get; set; }

    public string? Name { get; set; }

    public string? SourceIdentifier { get; set; }

    public string? SourceFormatVersion { get; set; }

    public string? SourceProductIdentifier { get; set; }

    public HmiAlarmListType HmiAlarmListType { get; set; }

    public IList<HmiAlarm> Alarms { get; } = new List<HmiAlarm>();

    /// <summary>Localized entries referenced by numeric IDs supplied with runtime events.</summary>
    public IReadOnlyDictionary<int, HmiMultilingualText>? TextLibrary { get; set; }

    public int? HistorySize { get; set; }

    public int? HoldTimeMilliseconds { get; set; }

    public double? MaximumUpdateRateSeconds { get; set; }

    public string? SilenceTag { get; set; }

    public string? RemoteSilenceExpression { get; set; }

    public string? RemoteAcknowledgeAllExpression { get; set; }

    public string? StatusResetTag { get; set; }

    public string? RemoteStatusResetExpression { get; set; }

    public string? CloseDisplayTag { get; set; }

    public string? RemoteCloseDisplayExpression { get; set; }

    public bool? UseAlarmIdentifier { get; set; }
}

public enum HmiAlarmListType
{
    Discrete,
    Analog,
    OpcUa,
    System
}
