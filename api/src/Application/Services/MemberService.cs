using Domain.Common;
using Domain.Entities;
using Domain.Interfaces;
using Domain.ReadModels;

namespace Application.Services;

// The members of a project and the role each one has (PAGE-1). What a role is and does, and the rule
// that a project always keeps someone who manages it, are RoleService's.
public class MemberService
{
    private readonly RoleService _roleService;
    private readonly IProjectMemberRepository _memberRepository;
    private readonly IUserRepository _userRepository;
    private readonly ITicketRepository _ticketRepository;
    private readonly IEpicRepository _epicRepository;
    private readonly IUnitOfWork _unitOfWork;

    public MemberService(
        RoleService roleService,
        IProjectMemberRepository memberRepository,
        IUserRepository userRepository,
        ITicketRepository ticketRepository,
        IEpicRepository epicRepository,
        IUnitOfWork unitOfWork)
    {
        _roleService = roleService;
        _memberRepository = memberRepository;
        _userRepository = userRepository;
        _ticketRepository = ticketRepository;
        _epicRepository = epicRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<List<MemberSummary>> GetAllAsync(int projectId) =>
        await _memberRepository.GetSummariesAsync(projectId);

    // People join by email and have to be registered already. Inviting someone new is EMAIL-1.
    // `actor` is whoever makes the change, here and below.
    public async Task<MemberSummary> AddAsync(int projectId, ProjectAccess actor, string email, int roleId)
    {
        ProjectRole role = await _roleService.RequireAsync(projectId, roleId);
        EnsureMayHandle(actor, role);

        User? user = await _userRepository.GetByEmailAsync(email.Trim().ToLowerInvariant());
        if (user is null)
        {
            throw new ArgumentException("No user registered with that email.");
        }

        if (await _memberRepository.IsMemberAsync(projectId, user.Id))
        {
            throw new ArgumentException("User is already a member.");
        }

        await _memberRepository.AddAsync(new ProjectMember { ProjectId = projectId, UserId = user.Id, RoleId = role.Id });

        return (await _memberRepository.GetSummaryAsync(projectId, user.Id))!;
    }

    // Null when the user is not a member of this project.
    public async Task<MemberSummary?> ChangeRoleAsync(int projectId, ProjectAccess actor, int userId, int roleId)
    {
        await using ITransactionScope transaction = await _unitOfWork.BeginTransactionAsync();

        ProjectMember? member = await _memberRepository.GetAsync(projectId, userId);
        if (member is null)
        {
            return null;
        }

        ProjectRole role = await _roleService.RequireAsync(projectId, roleId);
        EnsureMayHandle(actor, await _roleService.RequireAsync(projectId, member.RoleId));
        EnsureMayHandle(actor, role);

        int managersBefore = await _memberRepository.CountManagersAsync(projectId);

        member.RoleId = role.Id;
        await _memberRepository.UpdateAsync(member);

        await _roleService.EnsureStillManagedAsync(projectId, managersBefore);
        await transaction.CommitAsync();

        return await _memberRepository.GetSummaryAsync(projectId, userId);
    }

    /* Removing someone leaves their tickets and epics in THIS project without an assignee or owner;
       their work in other projects is untouched. Whoever they reported stays: that is history. All
       of it in one transaction, so a failure never leaves half the tickets unassigned.

       Leaving is this same call with the actor's own id: nobody lacks the permissions of their own
       role, so EnsureMayHandle always lets it through. */
    public async Task<bool> RemoveAsync(int projectId, ProjectAccess actor, int userId)
    {
        await using ITransactionScope transaction = await _unitOfWork.BeginTransactionAsync();

        ProjectMember? member = await _memberRepository.GetAsync(projectId, userId);
        if (member is null)
        {
            return false;
        }

        EnsureMayHandle(actor, await _roleService.RequireAsync(projectId, member.RoleId));

        int managersBefore = await _memberRepository.CountManagersAsync(projectId);

        await _ticketRepository.UnassignAsync(projectId, userId);
        await _epicRepository.ClearOwnerAsync(projectId, userId);
        await _memberRepository.RemoveAsync(member);

        await _roleService.EnsureStillManagedAsync(projectId, managersBefore);
        await transaction.CommitAsync();
        return true;
    }

    /* Someone with members.manage but not roles.manage only handles roles whose permissions they
       already have. Otherwise members.manage would be enough to make yourself Admin, or to demote
       one. With roles.manage there is no limit: they could give themselves the permission anyway. */
    private static void EnsureMayHandle(ProjectAccess actor, ProjectRole role)
    {
        if (!actor.Has(Permission.RolesManage) && role.Permissions.Any(p => !actor.Has(p.Permission)))
        {
            throw new UnauthorizedAccessException("You can't manage a role with permissions you don't have.");
        }
    }
}
