using System.Text.Json;
using AegisCloud.Api.Data;
using AegisCloud.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;

namespace AegisCloud.Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class IncidentsController(AppDbContext db, IDistributedCache cache) : ControllerBase
{
    private const string CacheKeyPrefix = "incidents_district_";

    [HttpGet]
    public async Task<IActionResult> GetByDistrict([FromQuery] string district = "Jardins", CancellationToken ct = default)
    {
        var cacheKey = $"{CacheKeyPrefix}{district.ToLowerInvariant()}";
        var cached = await cache.GetStringAsync(cacheKey, ct);
        if (cached is not null)
        {
            return Content(cached, "application/json");
        }

        var items = await db.IncidentAlerts
            .AsNoTracking()
            .Where(x => x.District == district)
            .OrderByDescending(x => x.ReportedAtUtc)
            .Take(50)
            .ToListAsync(ct);

        var json = JsonSerializer.Serialize(items);
        await cache.SetStringAsync(cacheKey, json, new DistributedCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = TimeSpan.FromSeconds(30)
        }, ct);

        return Ok(items);
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] IncidentAlert alert, CancellationToken ct = default)
    {
        alert.Id = Guid.NewGuid();
        alert.ReportedAtUtc = DateTime.UtcNow;

        db.IncidentAlerts.Add(alert);
        await db.SaveChangesAsync(ct);
        await cache.RemoveAsync($"{CacheKeyPrefix}{alert.District.ToLowerInvariant()}", ct);

        return CreatedAtAction(nameof(GetByDistrict), new { district = alert.District }, alert);
    }
}
