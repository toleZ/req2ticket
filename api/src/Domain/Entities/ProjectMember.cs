namespace Domain.Entities;

// Who belongs to a project and with which role. There is no separate "team" entity: the team
// of a project is its members. The key is (ProjectId, UserId), so a user is in a project once.
public class ProjectMember
{
    public int ProjectId { get; set; }

    public Project? Project { get; set; }

    public int UserId { get; set; }

    public User? User { get; set; }

    // One of the roles of this same project: RoleService.RequireAsync is what guarantees it.
    public int RoleId { get; set; }

    public ProjectRole? Role { get; set; }
}
