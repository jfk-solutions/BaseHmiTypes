using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Projects;

/// <summary>Identifies the namespace in which a screen's local ID is unique.</summary>
public interface IHmiScreenScopeProvider
{
    /// <summary>Returns a reference identity for the known scope, or null when it is unknown.</summary>
    object? GetScreenScope(HmiScreenBase screen);
}
