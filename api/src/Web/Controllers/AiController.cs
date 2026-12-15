using Application.Services;
using Domain.Common;
using Microsoft.AspNetCore.Mvc;
using Web.Authorization;
using Web.DTOs;

namespace Web.Controllers;

/* The AI's suggestions (INT-1). Only who can write tickets may ask, since everything it proposes
   is meant to end up in a ticket. A failure answers 503 (ApiExceptionFilter).

   The CancellationToken is filled in by ASP.NET: it is cancelled when the browser closes the
   connection (the user pressed Cancelar), and then the call to OpenRouter stops too. */
[Route("api/projects/{pid:int}/ai")]
[ApiController]
[RequireProjectMember]
public class AiController : ControllerBase
{
    private readonly AiService _aiService;

    public AiController(AiService aiService)
    {
        _aiService = aiService;
    }

    [RequireProjectPermission(Permission.TicketsWrite)]
    [HttpPost("list")]
    public async Task<IActionResult> SuggestList(
        [FromRoute] int pid, [FromBody] AiListRequest request, CancellationToken cancellationToken)
    {
        List<string> items = await _aiService.SuggestListAsync(
            request.Kind!.Value, request.Title, request.Description, request.Existing, cancellationToken);

        return Ok(new AiListResponse(items));
    }

    [RequireProjectPermission(Permission.TicketsWrite)]
    [HttpPost("fields")]
    public async Task<IActionResult> SuggestFields(
        [FromRoute] int pid, [FromBody] AiFieldsRequest request, CancellationToken cancellationToken)
    {
        Dictionary<string, string> fields = await _aiService.SuggestFieldsAsync(
            request.Type!.Value, request.Title.Trim(), request.Description, request.Fields, cancellationToken);

        return Ok(new AiFieldsResponse(fields));
    }
}
