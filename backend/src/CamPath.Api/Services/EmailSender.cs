using System.Net;
using System.Net.Mail;
using Microsoft.Extensions.Options;

namespace CamPath.Api.Services;

public record EmailMessage(string To, string Subject, string TextBody);

public interface IEmailSender
{
    Task SendAsync(EmailMessage message, CancellationToken ct);
}

public class EmailOptions
{
    public const string Section = "Email";

    /// <summary>Sender address, e.g. "CamPath &lt;no-reply@example.com&gt;".</summary>
    public string From { get; set; } = "CamPath <no-reply@campath.local>";
    /// <summary>Where the website runs; reset links point here.</summary>
    public string FrontendBaseUrl { get; set; } = "http://localhost:3000";
    /// <summary>Leave empty to log emails instead of sending them (development).</summary>
    public string SmtpHost { get; set; } = "";
    public int SmtpPort { get; set; } = 587;
    public string SmtpUser { get; set; } = "";
    public string SmtpPassword { get; set; } = "";
    public bool SmtpUseSsl { get; set; } = true;

    public bool SmtpConfigured => !string.IsNullOrWhiteSpace(SmtpHost);
}

/// <summary>Sends through any SMTP provider (Brevo, Resend, Gmail, a school server…).</summary>
public class SmtpEmailSender(IOptions<EmailOptions> options) : IEmailSender
{
    public async Task SendAsync(EmailMessage message, CancellationToken ct)
    {
        var o = options.Value;
        using var client = new SmtpClient(o.SmtpHost, o.SmtpPort)
        {
            EnableSsl = o.SmtpUseSsl,
            Credentials = string.IsNullOrEmpty(o.SmtpUser) ? null : new NetworkCredential(o.SmtpUser, o.SmtpPassword),
        };
        using var mail = new MailMessage { From = new MailAddress(ParseAddress(o.From).address, ParseAddress(o.From).name), Subject = message.Subject, Body = message.TextBody };
        mail.To.Add(message.To);
        await client.SendMailAsync(mail, ct);
    }

    private static (string address, string? name) ParseAddress(string from)
    {
        var lt = from.IndexOf('<');
        var gt = from.IndexOf('>');
        return lt >= 0 && gt > lt ? (from[(lt + 1)..gt].Trim(), from[..lt].Trim()) : (from.Trim(), null);
    }
}

/// <summary>
/// Used when no SMTP server is configured. In development the whole
/// email (with its link) is written to the log so the flow can be tried
/// locally; anywhere else only the fact that an email was due is logged,
/// never the link.
/// </summary>
public class LogEmailSender(ILogger<LogEmailSender> logger, IHostEnvironment env) : IEmailSender
{
    public Task SendAsync(EmailMessage message, CancellationToken ct)
    {
        if (env.IsDevelopment())
            logger.LogInformation("Email (not sent, no SMTP configured) to {To}: {Subject}\n{Body}", message.To, message.Subject, message.TextBody);
        else
            logger.LogWarning("An email to {To} was not sent because no SMTP server is configured (Email:SmtpHost).", message.To);
        return Task.CompletedTask;
    }
}
