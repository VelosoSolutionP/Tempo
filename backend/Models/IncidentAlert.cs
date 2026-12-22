namespace AegisCloud.Api.Models;

public enum IncidentSeverity
{
    Low = 1,
    Moderate = 2,
    High = 3,
    Critical = 4
}

public enum IncidentType
{
    WeatherAlert = 1,
    StructuralCollapse = 2,
    Flooding = 3,
    PowerOutage = 4,
    AssetRecovery = 5
}

public class IncidentAlert
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string District { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public IncidentType Type { get; set; }
    public IncidentSeverity Severity { get; set; }
    public bool AssetRecoveryDispatched { get; set; }
    public string Status { get; set; } = "Active";
    public DateTime ReportedAtUtc { get; set; } = DateTime.UtcNow;
}
