using Microsoft.AspNetCore.Identity;

namespace AegisCloud.Api.Models;

public class ApplicationUser : IdentityUser
{
    public string FullName { get; set; } = string.Empty;
    public string? District { get; set; }
    public string MembershipTier { get; set; } = "Prime";
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}
