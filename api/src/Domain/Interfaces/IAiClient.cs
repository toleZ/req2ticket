namespace Domain.Interfaces;

// The AI as the rest of the app sees it: send instructions and a text, get the answer as text.
// Infrastructure implements it with OpenRouter (OpenRouterClient). When the AI can't answer for
// any reason (down, out of quota, timeout, open circuit) it throws AiUnavailableException.
public interface IAiClient
{
    Task<string> AskAsync(string instructions, string text, CancellationToken cancellationToken);
}
