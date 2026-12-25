namespace BaseHmiTypes.Projects;

/// <summary>Optional local document lookup for project-only browser controls.</summary>
public interface IHmiProjectDocumentProvider
{
    ValueTask<HmiProjectDocument?> GetProjectDocumentAsync(string name, CancellationToken cancellationToken = default);
}

public sealed record HmiProjectDocument(string Mime, byte[] Bytes);
