using BaseHmiTypes.Screens.Base;
using BaseHmiTypes.TextGraphicLists;

namespace BaseHmiTypes.Projects;

public interface IHmiScopedTextListLookup
{
    /// <summary>Resolves an ID or unique name in the namespace of the containing screen.</summary>
    ValueTask<HmiTextList?> GetReferencedTextListAsync(HmiScreenBase containingScreen, string reference, CancellationToken cancellationToken = default);
}
