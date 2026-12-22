using Application.Services;
using Domain.Common;
using Domain.ReadModels;
using Microsoft.AspNetCore.Mvc;
using Web.Authorization;
using Web.DTOs;

namespace Web.Controllers;

// The roles of a project and what each one may do. Every member can see them, because the screens
// use this to explain the roles and to pick one; changing them takes roles.manage.
[Route("api/projects/{pid:int}/roles")]
[ApiController]
[RequireProjectMember]
public class RolesController : ControllerBase
{
    private readonly RoleService _roleService;

    public RolesController(RoleService roleService)
    {
        _roleService = roleService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromRoute] int pid) =>
        Ok(await _roleService.GetAllAsync(pid));

    [RequireProjectPermission(Permission.RolesManage)]
    [HttpPost]
    public async Task<IActionResult> Create([FromRoute] int pid, [FromBody] RoleRequest request)
    {
        RoleSummary role = await _roleService.CreateAsync(
            pid, request.Name, request.Description, request.Color, request.Permissions!);

        return StatusCode(StatusCodes.Status201Created, role);
    }

    // Replaces the role whole.
    [RequireProjectPermission(Permission.RolesManage)]
    [HttpPut("{roleId:int}")]
    public async Task<IActionResult> Update([FromRoute] int pid, [FromRoute] int roleId, [FromBody] RoleRequest request)
    {
        RoleSummary? role = await _roleService.UpdateAsync(
            pid, roleId, request.Name, request.Description, request.Color, request.Permissions!);

        return role is null ? NotFound() : Ok(role);
    }

    // ?replacementId= is the role its members move to. Required when it has any.
    [RequireProjectPermission(Permission.RolesManage)]
    [HttpDelete("{roleId:int}")]
    public async Task<IActionResult> Delete(
        [FromRoute] int pid, [FromRoute] int roleId, [FromQuery] int? replacementId)
    {
        bool deleted = await _roleService.DeleteAsync(pid, roleId, replacementId);
        return deleted ? NoContent() : NotFound();
    }
}
