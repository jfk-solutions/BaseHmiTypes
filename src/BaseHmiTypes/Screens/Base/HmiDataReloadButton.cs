namespace BaseHmiTypes.Screens.Base;

/// <summary>Configured command to refresh a control from its own data source.</summary>
public sealed record HmiDataReloadButton(int ControlId, bool? Enabled, bool? Active);
