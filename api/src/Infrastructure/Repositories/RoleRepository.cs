using Domain.Entities;
using Domain.Interfaces;
using Domain.ReadModels;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class RoleRepository : IRoleRepository
{
    private readonly Req2TicketContext _context;

    public RoleRepository(Req2TicketContext context)
    {
        _context = context;
    }

    public async Task<ProjectRole?> GetAsync(int projectId, int roleId) =>
        await _context.ProjectRoles
            .Include(r => r.Permissions)
            .FirstOrDefaultAsync(r => r.Id == roleId && r.ProjectId == projectId);

    public async Task<List<RoleSummary>> GetSummariesAsync(int projectId) =>
        await _context.ProjectRoles
            .AsNoTracking()
            .Where(r => r.ProjectId == projectId)
            .OrderByDescending(r => r.Permissions.Count)
            .ThenBy(r => r.Name)
            .Select(r => new RoleSummary(
                r.Id,
                r.Name,
                r.Description,
                r.Color,
                r.Permissions.Select(p => p.Permission).ToList(),
                _context.ProjectMembers.Count(m => m.RoleId == r.Id)))
            .ToListAsync();

    // The column's ToLower() becomes lower() in SQL; the name's runs here, before the query.
    public async Task<bool> NameExistsAsync(int projectId, string name, int? exceptRoleId = null) =>
        await _context.ProjectRoles.AnyAsync(r =>
            r.ProjectId == projectId && r.Id != exceptRoleId && r.Name.ToLower() == name.ToLower());

    public async Task<bool> HasMembersAsync(int roleId) =>
        await _context.ProjectMembers.AnyAsync(m => m.RoleId == roleId);

    public async Task AddAsync(ProjectRole role)
    {
        await _context.ProjectRoles.AddAsync(role);
        await _context.SaveChangesAsync();
    }

    // Only saves: GetAsync returns the role tracked, so EF already knows which permissions were
    // added and which were taken out.
    public async Task UpdateAsync(ProjectRole role) =>
        await _context.SaveChangesAsync();

    public async Task DeleteAsync(ProjectRole role, int? replacementId)
    {
        if (replacementId is not null)
        {
            await _context.ProjectMembers
                .Where(m => m.RoleId == role.Id)
                .ExecuteUpdateAsync(set => set.SetProperty(m => m.RoleId, replacementId.Value));
        }

        _context.ProjectRoles.Remove(role);
        await _context.SaveChangesAsync();
    }
}
