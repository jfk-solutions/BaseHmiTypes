namespace BaseHmiTypes.Tags;

public sealed class HmiTag : IHmiObject
{
    public string? SimulationDefault { get; set; }

    /// <summary>Native tag events, independent of displayed screens.</summary>
    public List<BaseHmiTypes.Scripts.HmiEventBinding> Events { get; } = [];
    public DateTime? LastModified { get; set; }

    public string? Name { get; set; }

    public string? DataType { get; set; }

    /// <summary>Local operator-panel clock field, Date or Time.</summary>
    public string? PanelClock { get; set; }

    /// <summary>Local selector for the operator panel's communication mode.</summary>
    public bool? PanelDeviceMode { get; set; }

    /// <summary>Local Boolean setting, FirstAlarm or OverflowWarning.</summary>
    public string? PanelAlarmSetting { get; set; }

    public string? NativeDataType { get; set; }
    /// <summary>Reference to the structure type used by this tag.</summary>
    public string? StructureType { get; set; }

    public string? SourceType { get; set; }

    public string? Connection { get; set; }

    public string? PlcTag { get; set; }

    public string? Address { get; set; }

    public bool? ReadOnly { get; set; }

    public string? AccessRight { get; set; }

    public bool? Alarmed { get; set; }

    public bool? Retentive { get; set; }

    public string? SecurityCode { get; set; }

    public int? ExternalReferenceCount { get; set; }

    public string? ParentId { get; set; }

    public int? ParentType { get; set; }

    public string? InitialValue { get; set; }

    public double? MinimumValue { get; set; }

    public double? MaximumValue { get; set; }

    public double? Scale { get; set; }

    public double? Offset { get; set; }

    public string? Unit { get; set; }

    public string? OffLabel { get; set; }

    public string? OnLabel { get; set; }

    public int? StringLength { get; set; }

    public int? NativeValueType { get; set; }

    public string? ValueType { get; set; }

    public int? ElementSize { get; set; }

    public int? ElementCount { get; set; }

    public string? RefreshType { get; set; }

    public string? RefreshTime { get; set; }

    /// <summary>Neutral acquisition policy: OnDemand, CyclicOnUse or CyclicContinuous.</summary>
    public string? AcquisitionMode { get; set; }
    /// <summary>Name of the configured acquisition cycle.</summary>
    public string? AcquisitionCycle { get; set; }
    /// <summary>Whether the tag is scoped to a runtime session or shared across the system.</summary>
    public string? Scope { get; set; }

    /// <summary>PLC refresh group consumed by UpdateTag.</summary>
    public uint? UpdateId { get; set; }

    public bool Multiplexing { get; set; }

    public string? IndexTag { get; set; }

    /// <summary>Selector values mapped to concrete tag names for native multiplexing.</summary>
    public Dictionary<string, string>? MultiplexTargets { get; set; }

    public string? MinimumValueTag { get; set; }
    public string? MaximumValueTag { get; set; }
    public string? Upper1Tag { get; set; }
    public string? Lower1Tag { get; set; }

    public string? Upper2 { get; set; }

    public string? Upper1 { get; set; }

    public string? Lower1 { get; set; }

    public string? Lower2 { get; set; }

    public bool LinearScaling { get; set; }

    public double ScalingPlcHigh { get; set; }

    public double ScalingPlcLow { get; set; }

    public double ScalingHmiHigh { get; set; }

    public double ScalingHmiLow { get; set; }

    public string? Comment { get; set; }

    public uint Crc { get; set; }

    public uint[]? LidPath { get; set; }

    public string? LidPathString => LidPath != null ? string.Join(".", LidPath.Select(x => (x & 0x0FFFFFFFu).ToString("x"))) : null;

    public uint Rid { get; set; }
}
