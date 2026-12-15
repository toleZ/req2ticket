namespace Domain.Common;

// The AI could not give a usable answer. ApiExceptionFilter turns it into a 503, and the user
// keeps working by hand. There is one message for every cause on purpose: the user can do the
// same thing in all of them, which is to try again later.
public class AiUnavailableException : Exception
{
    public AiUnavailableException(Exception? cause = null)
        : base("The AI is not available.", cause)
    {
    }
}
