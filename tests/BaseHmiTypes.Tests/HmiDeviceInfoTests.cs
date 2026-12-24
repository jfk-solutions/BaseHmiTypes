using System.Text.Json;
using BaseHmiTypes.Projects;

namespace BaseHmiTypes.Tests;

[TestClass]
public class HmiDeviceInfoTests
{
    [TestMethod]
    public void MixedRuntimeFamiliesRemainDeviceScopedAfterSerialization()
    {
        HmiDeviceInfo[] devices =
        [
            new() { SoftwareType = HmiProjectSoftwareType.WinCCUnified },
            new() { SoftwareType = HmiProjectSoftwareType.WinCCAdvanced },
            new()
        ];
        var restored = JsonSerializer.Deserialize<HmiDeviceInfo[]>(JsonSerializer.Serialize(devices))!;
        Assert.AreEqual(HmiProjectSoftwareType.WinCCUnified, restored[0].SoftwareType);
        Assert.AreEqual(HmiProjectSoftwareType.WinCCAdvanced, restored[1].SoftwareType);
        Assert.IsNull(restored[2].SoftwareType);
    }
}
