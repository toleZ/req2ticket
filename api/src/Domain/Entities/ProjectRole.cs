using System.ComponentModel.DataAnnotations;
using Domain.Common;

namespace Domain.Entities;

/* A role of one project: a name and the permissions it gives. Every project is born with its own
   copy of DefaultRoles and changes it freely, so the same name can mean different things in two
   projects. No role is special: the code asks for permissions, never for a role by its name. */
public class ProjectRole
{
    public int Id { get; set; }

    public int ProjectId { get; set; }

    [Required]
    [StringLength(40, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    // The one-line summary shown when picking a role.
    [StringLength(200)]
    public string? Description { get; set; }

    // The same palette as the epics. Null is shown in grey.
    public EpicAccentColor? Color { get; set; }

    // Empty is a valid role: being a member is enough to read everything.
    public List<RolePermission> Permissions { get; set; } = [];
}

// Keyed by (RoleId, Permission), so a role cannot have the same permission twice.
public class RolePermission
{
    public int RoleId { get; set; }

    public Permission Permission { get; set; }
}
