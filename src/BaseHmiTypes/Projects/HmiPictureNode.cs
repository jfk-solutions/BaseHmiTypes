using BaseHmiTypes.Common;

namespace BaseHmiTypes.Projects;

/// <summary>A device-local hierarchy container. Nodes can exist without a linked screen.</summary>
public class HmiPictureNode
{
    public int Order { get; set; }
    public int ContainerId { get; set; }
    public HmiMultilingualText? ContainerName { get; set; }
    public bool? IsArea { get; set; }
    /// <summary>One-based overview buttons explicitly assigned to this area.</summary>
    public int[]? AreaButtonIndices { get; set; }
    public string? PictureName { get; set; }
    public int? ParentId { get; set; }
    public int? LeftSiblingId { get; set; }
}
