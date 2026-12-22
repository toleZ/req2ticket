using Domain.Entities;
using System.Text.Json.Serialization;

namespace Domain.Common;

// Named permissions, spelled in JSON as "tickets.write". The front end never compares roles: it
// receives the list of these a user has in the project (myPermissions) and asks for one by name.
[JsonConverter(typeof(StringOnlyEnumConverter<Permission>))]
public enum Permission
{
    [JsonStringEnumMemberName("tickets.write")]
    TicketsWrite,

    [JsonStringEnumMemberName("tickets.delete")]
    TicketsDelete,

    [JsonStringEnumMemberName("epics.manage")]
    EpicsManage,

    [JsonStringEnumMemberName("sprints.manage")]
    SprintsManage,

    [JsonStringEnumMemberName("workflow.edit")]
    WorkflowEdit,

    [JsonStringEnumMemberName("project.edit")]
    ProjectEdit,

    [JsonStringEnumMemberName("project.archive")]
    ProjectArchive,

    [JsonStringEnumMemberName("members.manage")]
    MembersManage,

    // Whoever has it can give their own role any other permission, so it is as good as all of them.
    [JsonStringEnumMemberName("roles.manage")]
    RolesManage,

    // Platform permissions: only a SuperAdmin has them, in every project.
    [JsonStringEnumMemberName("users.manage")]
    UsersManage,

    [JsonStringEnumMemberName("projects.delete")]
    ProjectsDelete
}

/* From the permissions of someone's role to what they may actually do. Which permissions a role has
   lives in the database, per project (ProjectRole). A service that asks for a role by its name is a
   bug: ask for a permission instead.

   Being a member is enough to read everything in the project, so reading has no permission. */
public static class ProjectPermissions
{
    // No project role can include these (RoleService refuses them).
    public static readonly IReadOnlySet<Permission> PlatformOnly =
        new HashSet<Permission> { Permission.UsersManage, Permission.ProjectsDelete };

    // What still works in an archived project: restoring it, and a SuperAdmin deleting it. Every
    // other write is refused with "Project is archived." Reading is never affected.
    public static readonly IReadOnlySet<Permission> AllowedWhileArchived =
        new HashSet<Permission> { Permission.ProjectArchive, Permission.ProjectsDelete };

    /* The permissions someone actually has in a project right now. A SuperAdmin has all of them in
       every project, member or not. In an archived project only AllowedWhileArchived survives — so
       the front end gets read-only for free from this list. */
    public static IReadOnlyList<Permission> For(
        IReadOnlyCollection<Permission> rolePermissions, PlatformRole platformRole, bool isArchived)
    {
        IEnumerable<Permission> granted = platformRole == PlatformRole.SuperAdmin
            ? Enum.GetValues<Permission>()
            : rolePermissions;

        if (isArchived)
        {
            granted = granted.Where(AllowedWhileArchived.Contains);
        }

        return granted.ToList();
    }

    public static bool Has(
        IReadOnlyCollection<Permission> rolePermissions, PlatformRole platformRole, Permission permission) =>
        For(rolePermissions, platformRole, isArchived: false).Contains(permission);
}
