namespace BaseHmiTypes.Connections;

public sealed class HmiConnectionList : IHmiObject
{
    public DateTime? LastModified { get; set; }

    public string? Name { get; set; }

    public IList<HmiAreaPointer> AreaPointers { get; } = new List<HmiAreaPointer>();

    public IList<HmiConnection> Connections { get; } = new List<HmiConnection>();
}
