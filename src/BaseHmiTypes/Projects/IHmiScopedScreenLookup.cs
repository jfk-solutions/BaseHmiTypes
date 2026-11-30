using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Projects;

/// <summary>Resolves a screen reference using the project scope of its containing screen.</summary>
public interface IHmiScopedScreenLookup
{
    ValueTask<HmiScreenBase?> GetReferencedScreenAsync(HmiScreenBase containingScreen, string id, CancellationToken cancellationToken = default);
}
