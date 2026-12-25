namespace BaseHmiTypes.Projects;

public class HmiProjectInfo
{
    public HmiColorPalettes? ColorPalettes { get; set; }

    public HmiProjectSoftwareType HmiProjectSoftwareType { get; set; }

    public string? ProjectTitle { get; set; }

    public string? DeviceFamilyString { get; set; }

    public string? ProjectName { get; set; }

    public string? ProjectVersionString { get; set; }

    public int? RuntimeLanguage { get; set; }

    public IReadOnlyList<int>? RuntimeLanguageIds { get; set; }

    public string? Author { get; set; }

    public string? EngineeringSoftwareVersionString { get; set; }

    public string? OriginalDateString { get; set; }

    public string? LastModifiedDateString { get; set; }
}

public sealed record HmiColorPalettes(string Active,
    IReadOnlyDictionary<string, IReadOnlyDictionary<int, BaseHmiTypes.Screens.Base.HmiColor>> Designs);
