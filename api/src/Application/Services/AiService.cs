using System.Text.Json;
using System.Text.RegularExpressions;
using Domain.Common;
using Domain.Entities;
using Domain.Interfaces;

namespace Application.Services;

/* The AI proposes, the user decides (INT-1): nothing here saves anything. Each method builds the
   prompt (AiPrompts), asks the AI (IAiClient) and keeps only what can be used. If the AI is down
   or answers something unreadable, AiUnavailableException → 503. */
public class AiService
{
    private const int MaxSuggestions = 8;

    // "- ", "* ", "• ", "1. " or "1) " at the start of a line: the AI adds them even when told not to.
    private static readonly Regex ListMarker = new(@"^\s*([-*•]|\d+[.)])\s*");

    private readonly IAiClient _aiClient;

    public AiService(IAiClient aiClient)
    {
        _aiClient = aiClient;
    }

    // Criteria, checklist items, verification steps, or the titles of new tickets. Without what
    // already exists, and without repeating itself.
    public async Task<List<string>> SuggestListAsync(
        AiListKind kind, string? title, string? description, List<string> existing, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(title) && string.IsNullOrWhiteSpace(description))
        {
            throw new ArgumentException("Write something first: the AI needs a title or a description.");
        }

        string answer = await _aiClient.AskAsync(
            AiPrompts.ForList(kind, existing), AiPrompts.Ticket(title, description), cancellationToken);

        // A ticket title can't be longer than 160 characters, a list item than 300 (same as the API).
        bool isTitle = kind is AiListKind.StoriesFromRequirement or AiListKind.StoriesFromEpic or AiListKind.TasksFromStory;
        int maxLength = isTitle ? 160 : 300;

        return answer.Split('\n')
            .Select(line => ListMarker.Replace(line, "").Trim().Trim('*', '"').Trim())
            .Where(line => line.Length >= 3 && line.Length <= maxLength)
            .Where(line => !existing.Contains(line, StringComparer.OrdinalIgnoreCase))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Take(MaxSuggestions)
            .ToList();
    }

    // Fills the free text fields asked for ("description", "stepsToReproduce"…). Answers only the
    // ones the AI did fill.
    public async Task<Dictionary<string, string>> SuggestFieldsAsync(
        TicketType type, string title, string? description, List<string> fields, CancellationToken cancellationToken)
    {
        string answer = await _aiClient.AskAsync(
            AiPrompts.ForFields(type, fields), AiPrompts.Ticket(title, description), cancellationToken);

        Dictionary<string, string?>? suggested;
        try
        {
            suggested = JsonSerializer.Deserialize<Dictionary<string, string?>>(OnlyTheJson(answer));
        }
        catch (JsonException exception)
        {
            throw new AiUnavailableException(exception);
        }

        Dictionary<string, string> result = [];
        foreach (string field in fields)
        {
            string? value = suggested?.GetValueOrDefault(field)?.Trim();
            if (!string.IsNullOrEmpty(value))
            {
                result[field] = value.Length > 2000 ? value[..2000] : value;
            }
        }

        return result;
    }

    // The AI sometimes wraps the JSON in ```json … ``` or adds a sentence: keep from the first {
    // to the last }.
    private static string OnlyTheJson(string answer)
    {
        int start = answer.IndexOf('{');
        int end = answer.LastIndexOf('}');
        return start >= 0 && end > start ? answer[start..(end + 1)] : answer;
    }
}
