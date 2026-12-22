using Domain.Entities;

namespace Domain.Common;

/* The roles a new project starts with. They are only a starting point: each project gets its own
   copy and edits it from there, so changing this file changes nothing in the projects that already
   exist. Like every text the API sends, they are in English. */
public static class DefaultRoles
{
    public const string Admin = "Admin";
    public const string ScrumMaster = "Scrum Master";
    public const string ProductOwner = "Product Owner";
    public const string Developer = "Developer";
    public const string Qa = "QA";
    public const string Viewer = "Viewer";

    // New objects every time: EF tracks each one as a row of the project being created.
    public static List<ProjectRole> Create() =>
    [
        Role(Admin, "Can do everything: the work, the team, the roles and the project's data.", EpicAccentColor.Orange,
            [.. Enum.GetValues<Permission>().Except(ProjectPermissions.PlatformOnly)]),

        Role(ScrumMaster, "Manages sprints and the workflow, creates and deletes tickets.", EpicAccentColor.Indigo,
            [Permission.TicketsWrite, Permission.TicketsDelete, Permission.SprintsManage, Permission.WorkflowEdit]),

        Role(ProductOwner, "Defines epics and priorities, creates and deletes tickets.", EpicAccentColor.Purple,
            [Permission.TicketsWrite, Permission.TicketsDelete, Permission.EpicsManage]),

        Role(Developer, "Creates and works on tickets.", EpicAccentColor.Blue, [Permission.TicketsWrite]),

        Role(Qa, "Creates, tests and updates tickets.", EpicAccentColor.Teal, [Permission.TicketsWrite]),

        Role(Viewer, "Sees the whole project without changing anything.", null, [])
    ];

    private static ProjectRole Role(string name, string description, EpicAccentColor? color, Permission[] permissions) =>
        new()
        {
            Name = name,
            Description = description,
            Color = color,
            Permissions = permissions.Select(permission => new RolePermission { Permission = permission }).ToList()
        };
}
