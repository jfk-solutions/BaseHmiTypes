namespace BaseHmiTypes.Screens.Base;

/// <summary>A built-in command that requests a named report job for a data control.</summary>
public sealed record HmiDataPrintButton(int ControlId, string PrintJobName, bool Enabled, bool Active, bool Visible);
