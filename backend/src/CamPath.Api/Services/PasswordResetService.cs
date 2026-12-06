using System.Security.Cryptography;
using System.Text;
using CamPath.Api.Data;
using CamPath.Api.Domain;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace CamPath.Api.Services;

/// <summary>
/// "Forgot password": a one-time link valid for an hour. Requests never
/// reveal whether an email is registered, a new request replaces any
/// older unused link, and a used link can't be used again.
/// </summary>
public class PasswordResetService(
    AppDbContext db,
    IEmailSender email,
    IPasswordHasher<User> hasher,
    IOptions<EmailOptions> emailOptions,
    TimeProvider clock,
    ILogger<PasswordResetService> logger)
{
    public static readonly TimeSpan Lifetime = TimeSpan.FromHours(1);
    /// <summary>A second request inside this window doesn't send another email.</summary>
    public static readonly TimeSpan ResendGap = TimeSpan.FromMinutes(1);

    public async Task RequestAsync(string rawEmail, string? language, CancellationToken ct)
    {
        var address = rawEmail.Trim().ToLowerInvariant();
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == address, ct);
        if (user is null) return;

        var now = clock.GetUtcNow().UtcDateTime;
        var open = await db.PasswordResetTokens.Where(t => t.UserId == user.Id && t.UsedAt == null).ToListAsync(ct);
        if (open.Any(t => t.CreatedAt > now - ResendGap)) return;
        db.PasswordResetTokens.RemoveRange(open);

        var token = WebEncoders.Base64UrlEncode(RandomNumberGenerator.GetBytes(32));
        db.PasswordResetTokens.Add(new PasswordResetToken
        {
            UserId = user.Id,
            TokenHash = Hash(token),
            CreatedAt = now,
            ExpiresAt = now + Lifetime,
        });
        await db.SaveChangesAsync(ct);

        // The token travels in the URL fragment, which browsers never send
        // to a server, so it can't end up in access logs or referrers.
        var link = $"{emailOptions.Value.FrontendBaseUrl.TrimEnd('/')}/reset-password#token={token}";
        try
        {
            await email.SendAsync(Compose(user, link, language), ct);
        }
        catch (Exception ex)
        {
            // Don't tell the caller: the answer must look the same either way.
            logger.LogError(ex, "Could not send the password reset email.");
        }
    }

    /// <returns>false when the link is unknown, used or expired.</returns>
    public async Task<bool> ResetAsync(string token, string newPassword, CancellationToken ct)
    {
        var now = clock.GetUtcNow().UtcDateTime;
        var hash = Hash(token.Trim());
        var row = await db.PasswordResetTokens.FirstOrDefaultAsync(t => t.TokenHash == hash, ct);
        if (row is null || row.UsedAt is not null || row.ExpiresAt <= now) return false;

        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == row.UserId, ct);
        if (user is null) return false;

        user.PasswordHash = hasher.HashPassword(user, newPassword);
        row.UsedAt = now;
        db.PasswordResetTokens.RemoveRange(
            await db.PasswordResetTokens.Where(t => t.UserId == user.Id && t.Id != row.Id).ToListAsync(ct));
        await db.SaveChangesAsync(ct);
        return true;
    }

    private static string Hash(string token) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token))).ToLowerInvariant();

    private static EmailMessage Compose(User user, string link, string? language)
    {
        if (string.Equals(language, "en", StringComparison.OrdinalIgnoreCase))
        {
            return new EmailMessage(user.Email, "Reset your CamPath password",
                $"""
                Hi {user.DisplayName},

                Someone asked to reset the password for your CamPath account. To choose a new password, open this link:

                {link}

                The link works once and expires in 1 hour. If you didn't ask for this, you can ignore this email; your password stays the same.

                CamPath
                """);
        }
        return new EmailMessage(user.Email, "CamPath şifreni yenile",
            $"""
            Merhaba {user.DisplayName},

            CamPath hesabının şifresini yenilemek için bir istek geldi. Yeni bir şifre seçmek için bu bağlantıyı aç:

            {link}

            Bağlantı bir kez kullanılabilir ve 1 saat sonra geçersiz olur. Bu isteği sen yapmadıysan bu e-postayı görmezden gelebilirsin; şifren değişmez.

            CamPath
            """);
    }
}
