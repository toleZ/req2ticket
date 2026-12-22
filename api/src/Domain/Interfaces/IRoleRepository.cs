using Domain.Entities;
using Domain.ReadModels;

namespace Domain.Interfaces;

// Not an IBaseRepository: a role is always asked for inside its project, never by its id alone.
public interface IRoleRepository
{
    // Tracked and with its permissions, so the caller can change them and save. Null when the role
    // does not exist or belongs to another project.
    Task<ProjectRole?> GetAsync(int projectId, int roleId);

    // Most permissions first, then by name: the order every screen shows them in.
    Task<List<RoleSummary>> GetSummariesAsync(int projectId);

    // Ignores upper and lower case. `exceptRoleId` is the role being edited, which may keep its name.
    Task<bool> NameExistsAsync(int projectId, string name, int? exceptRoleId = null);

    Task<bool> HasMembersAsync(int roleId);

    Task AddAsync(ProjectRole role);

    Task UpdateAsync(ProjectRole role);

    // Moves the role's members to `replacementId` first, when there is one. Call it inside a
    // transaction (RoleService does): they are two statements.
    Task DeleteAsync(ProjectRole role, int? replacementId);
}
