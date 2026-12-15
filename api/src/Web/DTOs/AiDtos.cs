using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using Application.Services;
using Domain.Common;
using Domain.Entities;

namespace Web.DTOs;

// The AI's two requests (INT-1). Neither one saves anything: they answer suggestions.

// POST ai/list — { kind: "acceptanceCriteria", title, description, existing: ["…"] }
public record AiListRequest
{
    [Required(ErrorMessage = "Kind is required.")]
    [JsonConverter(typeof(StringOnlyEnumConverter<AiListKind>))]
    [EnumDataType(typeof(AiListKind), ErrorMessage = "Kind is not valid.")]
    public AiListKind? Kind { get; init; }

    [StringLength(160, ErrorMessage = "Title can't be longer than 160 characters.")]
    public string? Title { get; init; }

    // For "storiesFromRequirement" this is the requirement itself.
    [StringLength(2000, ErrorMessage = "Description can't be longer than 2000 characters.")]
    public string? Description { get; init; }

    // What the list or the parent already has, so the AI doesn't repeat it.
    [MaxLength(100, ErrorMessage = "Existing can have at most 100 items.")]
    public List<string> Existing { get; init; } = [];
}

public record AiListResponse(List<string> Items);

// POST ai/fields — { type: "bug", title, description, fields: ["stepsToReproduce", "expectedResult"] }
public record AiFieldsRequest
{
    [Required(ErrorMessage = "Type is required.")]
    [JsonConverter(typeof(StringOnlyEnumConverter<TicketType>))]
    [EnumDataType(typeof(TicketType), ErrorMessage = "Type is not valid.")]
    public TicketType? Type { get; init; }

    [Required(ErrorMessage = "Title is required.")]
    [StringLength(160, MinimumLength = 3, ErrorMessage = "Title must be between 3 and 160 characters.")]
    public string Title { get; init; } = string.Empty;

    [StringLength(2000, ErrorMessage = "Description can't be longer than 2000 characters.")]
    public string? Description { get; init; }

    // Which fields to fill: the empty ones. AiPrompts says which ones each type allows.
    [MinLength(1, ErrorMessage = "Ask for at least one field.")]
    [MaxLength(4, ErrorMessage = "Fields can have at most 4 items.")]
    public List<string> Fields { get; init; } = [];
}

public record AiFieldsResponse(Dictionary<string, string> Fields);
