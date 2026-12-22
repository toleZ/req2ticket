using Domain.Entities;
using Domain.ReadModels;

namespace Domain.Interfaces;

// Not an IBaseRepository: the key is (ProjectId, UserId), not an int Id.
public interface IProjectMemberRepository
{
    // Tracked, so the caller can change the role and save it.
    Task<ProjectMember?> GetAsync(int projectId, int userId);

    Task<bool> IsMemberAsync(int projectId, int userId);

    Task<List<MemberSummary>> GetSummariesAsync(int projectId);

    Task<MemberSummary?> GetSummaryAsync(int projectId, int userId);

    // A manager is a member whose role can manage both the members and the roles: with one of them,
    // a project can always recover any other permission.
    Task<int> CountManagersAsync(int projectId);

    // The keys of the projects where this user is the only manager: deleting them would leave those
    // projects with nobody to manage them.
    Task<List<string>> GetKeysWhereOnlyManagerAsync(int userId);

    Task AddAsync(ProjectMember member);

    Task UpdateAsync(ProjectMember member);

    Task RemoveAsync(ProjectMember member);
}
