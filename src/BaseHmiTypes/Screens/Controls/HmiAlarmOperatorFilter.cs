namespace BaseHmiTypes.Screens.Controls;

/// <summary>Additional per-view restrictions entered by the operator. Text is literal, never SQL.</summary>
public sealed class HmiAlarmOperatorFilter
{
    public string Text { get; set; } = "";
    public string AlarmClass { get; set; } = "";
    public bool ActiveOnly { get; set; }
    public bool UnacknowledgedOnly { get; set; }
}
