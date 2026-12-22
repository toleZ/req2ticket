using Domain.Common;
using Domain.Entities;
using Domain.Interfaces;
using Domain.ReadModels;

namespace Application.Services;

/* The roles of a project. The one rule that is not a permission: a project always keeps at least one
   manager — a member who can manage both members and roles — or nobody could ever fix it. */
public class RoleService
{
    private readonly IRoleRepository _roleRepository;
    private readonly IProjectMemberRepository _memberRepository;
    private readonly IUnitOfWork _unitOfWork;

    public RoleService(
        IRoleRepository roleRepository, IProjectMemberRepository memberRepository, IUnitOfWork unitOfWork)
    {
        _roleRepository = roleRepository;
        _memberRepository = memberRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<List<RoleSummary>> GetAllAsync(int projectId) =>
        await _roleRepository.GetSummariesAsync(projectId);

    public async Task<RoleSummary> CreateAsync(
        int projectId, string name, string? description, EpicAccentColor? color, List<Permission> permissions)
    {
        await ValidateAsync(projectId, name, permissions, exceptRoleId: null);

        var role = new ProjectRole { ProjectId = projectId };
        Apply(role, name, description, color, permissions);
        await _roleRepository.AddAsync(role);

        return await GetSummaryAsync(projectId, role.Id);
    }

    // Replaces the role whole: the permissions sent are the complete list. Null when the project has
    // no such role.
    public async Task<RoleSummary?> UpdateAsync(
        int projectId, int roleId, string name, string? description, EpicAccentColor? color, List<Permission> permissions)
    {
        await using ITransactionScope transaction = await _unitOfWork.BeginTransactionAsync();

        ProjectRole? role = await _roleRepository.GetAsync(projectId, roleId);
        if (role is null)
        {
            return null;
        }

        await ValidateAsync(projectId, name, permissions, exceptRoleId: roleId);
        int managersBefore = await _memberRepository.CountManagersAsync(projectId);

        Apply(role, name, description, color, permissions);
        await _roleRepository.UpdateAsync(role);

        await EnsureStillManagedAsync(projectId, managersBefore);
        await transaction.CommitAsync();

        return await GetSummaryAsync(projectId, roleId);
    }

    // A role with members needs a `replacementId`: nobody is left in the project without a role.
    public async Task<bool> DeleteAsync(int projectId, int roleId, int? replacementId)
    {
        await using ITransactionScope transaction = await _unitOfWork.BeginTransactionAsync();

        ProjectRole? role = await _roleRepository.GetAsync(projectId, roleId);
        if (role is null)
        {
            return false;
        }

        if (replacementId == roleId)
        {
            throw new ArgumentException("The replacement has to be another role.");
        }

        if (replacementId is not null)
        {
            await RequireAsync(projectId, replacementId.Value);
        }
        else if (await _roleRepository.HasMembersAsync(roleId))
        {
            throw new ArgumentException("Choose a role for its members before deleting it.");
        }

        int managersBefore = await _memberRepository.CountManagersAsync(projectId);
        await _roleRepository.DeleteAsync(role, replacementId);

        await EnsureStillManagedAsync(projectId, managersBefore);
        await transaction.CommitAsync();
        return true;
    }

    // For the role ids that come in a request: one from another project is refused like one that
    // does not exist.
    public async Task<ProjectRole> RequireAsync(int projectId, int roleId) =>
        await _roleRepository.GetAsync(projectId, roleId)
            ?? throw new ArgumentException("The role doesn't exist in this project.");

    /* Call it after a change that may take the last manager away, inside the same transaction: the
       exception rolls the change back. `managersBefore` is CountManagersAsync before the change. A
       project that already had none is let through, or nothing in it could be changed any more. */
    public async Task EnsureStillManagedAsync(int projectId, int managersBefore)
    {
        if (managersBefore > 0 && await _memberRepository.CountManagersAsync(projectId) == 0)
        {
            throw new ArgumentException("A project needs at least one member who can manage members and roles.");
        }
    }

    private async Task ValidateAsync(int projectId, string name, List<Permission> permissions, int? exceptRoleId)
    {
        if (permissions.Any(ProjectPermissions.PlatformOnly.Contains))
        {
            throw new ArgumentException("Platform permissions can't be part of a project role.");
        }

        // Check-then-act: the unique index is the real guarantee, this is the readable message.
        if (await _roleRepository.NameExistsAsync(projectId, name.Trim(), exceptRoleId))
        {
            throw new ArgumentException("A role with that name already exists in this project.");
        }
    }

    // Takes out the permissions that are gone and adds the new ones, instead of replacing the list:
    // deleting and inserting the same key in one save would collide.
    private static void Apply(
        ProjectRole role, string name, string? description, EpicAccentColor? color, List<Permission> permissions)
    {
        role.Name = name.Trim();
        role.Description = string.IsNullOrWhiteSpace(description) ? null : description.Trim();
        role.Color = color;

        role.Permissions.RemoveAll(p => !permissions.Contains(p.Permission));
        role.Permissions.AddRange(permissions
            .Except(role.Permissions.Select(p => p.Permission))
            .Select(permission => new RolePermission { Permission = permission })
            .ToList());
    }

    private async Task<RoleSummary> GetSummaryAsync(int projectId, int roleId) =>
        (await _roleRepository.GetSummariesAsync(projectId)).Single(r => r.Id == roleId);
}
