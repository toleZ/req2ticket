using System.Net.Http.Json;
using Domain.Common;
using Domain.Interfaces;

namespace Infrastructure.ExternalServices;

/* The typed HttpClient for OpenRouter (INT-1). The HttpClient arrives already configured by
   IHttpClientFactory, as Program.cs registers it: base address, key, and the resilience pipeline
   (Wait & Retry, Circuit Breaker and a timeout, RES-1). By the time an exception reaches this
   class, the retries are already over. This class only builds the request and reads the answer. */
public class OpenRouterClient : IAiClient
{
    private readonly HttpClient _httpClient;
    private readonly OpenRouterOptions _options;

    public OpenRouterClient(HttpClient httpClient, OpenRouterOptions options)
    {
        _httpClient = httpClient;
        _options = options;
    }

    public async Task<string> AskAsync(string instructions, string text, CancellationToken cancellationToken)
    {
        ChatRequest request = new(
            Models: _options.Models,
            Messages: [new ChatMessage("system", instructions), new ChatMessage("user", text)]);

        try
        {
            using HttpResponseMessage response = await _httpClient.PostAsJsonAsync("chat/completions", request, cancellationToken);
            response.EnsureSuccessStatusCode();

            ChatResponse? body = await response.Content.ReadFromJsonAsync<ChatResponse>(cancellationToken);
            string? answer = body?.Choices?.FirstOrDefault()?.Message?.Content;

            // OpenRouter can answer 200 with an error inside and no choices: that is a failure too.
            if (string.IsNullOrWhiteSpace(answer))
            {
                throw new InvalidOperationException("OpenRouter answered without content.");
            }

            return answer;
        }
        // Whatever went wrong (an error status, the open circuit, a timeout, no network) is the
        // same for the user. The one exception is the user cancelling: that one goes up as it is.
        catch (Exception exception) when (!cancellationToken.IsCancellationRequested)
        {
            throw new AiUnavailableException(exception);
        }
    }

    // What goes and comes back, with only the fields we use. The JSON is camelCase ("models",
    // "choices"), which is what PostAsJsonAsync and ReadFromJsonAsync use by default.
    private record ChatRequest(string[] Models, ChatMessage[] Messages);

    private record ChatMessage(string Role, string? Content);

    private record ChatResponse(ChatChoice[]? Choices);

    private record ChatChoice(ChatMessage? Message);
}
