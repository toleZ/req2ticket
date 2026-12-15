namespace Infrastructure.ExternalServices;

// The "OpenRouter" section of appsettings.json. The key is never there: in development it goes
// in user-secrets (OpenRouter:ApiKey) and in Azure as the App Setting OpenRouter__ApiKey.
public sealed class OpenRouterOptions
{
    public string BaseUrl { get; set; } = "https://openrouter.ai/api/v1/";

    public string? ApiKey { get; set; }

    // The first one is used; the next ones only if it fails. All of them have to be ":free",
    // because a paid one would be charged.
    public string[] Models { get; set; } = [];
}
