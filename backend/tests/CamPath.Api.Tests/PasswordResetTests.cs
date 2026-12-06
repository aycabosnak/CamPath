using System.Collections.Concurrent;
using System.Net;
using System.Net.Http.Json;
using System.Text.RegularExpressions;
using CamPath.Api.Contracts;
using CamPath.Api.Services;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;

namespace CamPath.Api.Tests;

/// <summary>Keeps sent emails in memory so tests can follow the link.</summary>
public class CapturingEmailSender : IEmailSender
{
    public ConcurrentQueue<EmailMessage> Sent { get; } = new();
    public Task SendAsync(EmailMessage message, CancellationToken ct)
    {
        Sent.Enqueue(message);
        return Task.CompletedTask;
    }

    public List<EmailMessage> To(string email) => Sent.Where(m => m.To == email).ToList();

    public static string TokenFrom(EmailMessage m) =>
        Regex.Match(m.TextBody, @"#token=([A-Za-z0-9_\-]+)").Groups[1].Value;
}

public class PasswordResetFactory : CamPathApiFactory
{
    public CapturingEmailSender Emails { get; } = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        base.ConfigureWebHost(builder);
        builder.ConfigureServices(services =>
        {
            services.RemoveAll<IEmailSender>();
            services.AddSingleton<IEmailSender>(Emails);
        });
    }
}

public class PasswordResetTests(PasswordResetFactory factory) : IClassFixture<PasswordResetFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    private async Task<string> RegisterAsync(string password = "first-password")
    {
        var email = $"reset-{Guid.NewGuid():N}@example.com";
        (await _client.PostAsJsonAsync("/api/auth/register", new RegisterRequest(email, password, "Deniz"))).EnsureSuccessStatusCode();
        return email;
    }

    private Task<HttpResponseMessage> Forgot(string email, string? lang = null) =>
        _client.PostAsJsonAsync("/api/auth/forgot-password", new ForgotPasswordRequest(email, lang));

    private Task<HttpResponseMessage> Reset(string token, string password) =>
        _client.PostAsJsonAsync("/api/auth/reset-password", new ResetPasswordRequest(token, password));

    private Task<HttpResponseMessage> Login(string email, string password) =>
        _client.PostAsJsonAsync("/api/auth/login", new LoginRequest(email, password));

    [Fact]
    public async Task Reset_link_sets_a_new_password()
    {
        var email = await RegisterAsync();

        Assert.Equal(HttpStatusCode.NoContent, (await Forgot(email.ToUpperInvariant())).StatusCode);
        var mail = Assert.Single(factory.Emails.To(email));
        Assert.Contains("/reset-password#token=", mail.TextBody);
        Assert.Contains("Merhaba Deniz", mail.TextBody);

        var res = await Reset(CapturingEmailSender.TokenFrom(mail), "second-password");

        Assert.Equal(HttpStatusCode.NoContent, res.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await Login(email, "first-password")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await Login(email, "second-password")).StatusCode);
    }

    [Fact]
    public async Task Unknown_email_gets_the_same_answer_and_no_email()
    {
        var email = $"nobody-{Guid.NewGuid():N}@example.com";

        var res = await Forgot(email);

        Assert.Equal(HttpStatusCode.NoContent, res.StatusCode);
        Assert.Empty(factory.Emails.To(email));
    }

    [Fact]
    public async Task Link_works_only_once()
    {
        var email = await RegisterAsync();
        await Forgot(email);
        var token = CapturingEmailSender.TokenFrom(factory.Emails.To(email).Single());

        (await Reset(token, "second-password")).EnsureSuccessStatusCode();
        var again = await Reset(token, "third-password");

        Assert.Equal(HttpStatusCode.BadRequest, again.StatusCode);
        Assert.Equal("This reset link is invalid or has expired.", (await again.Content.ReadFromJsonAsync<ErrorResponse>())!.Message);
        Assert.Equal(HttpStatusCode.OK, (await Login(email, "second-password")).StatusCode);
    }

    [Fact]
    public async Task Made_up_token_is_rejected()
    {
        var res = await Reset("not-a-real-token", "whatever-password");
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Short_new_password_is_rejected()
    {
        var email = await RegisterAsync();
        await Forgot(email);
        var token = CapturingEmailSender.TokenFrom(factory.Emails.To(email).Single());

        var res = await Reset(token, "short");

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await Login(email, "first-password")).StatusCode);
    }

    [Fact]
    public async Task Second_request_within_a_minute_does_not_send_again()
    {
        var email = await RegisterAsync();

        await Forgot(email);
        await Forgot(email);

        Assert.Single(factory.Emails.To(email));
    }

    [Fact]
    public async Task English_request_gets_an_english_email()
    {
        var email = await RegisterAsync();

        await Forgot(email, "en");

        var mail = factory.Emails.To(email).Single();
        Assert.Equal("Reset your CamPath password", mail.Subject);
        Assert.Contains("Hi Deniz", mail.TextBody);
    }

    [Fact]
    public async Task Deleting_the_account_removes_its_reset_links()
    {
        var email = await RegisterAsync();
        await Forgot(email);
        var token = CapturingEmailSender.TokenFrom(factory.Emails.To(email).Single());

        var login = await (await Login(email, "first-password")).Content.ReadFromJsonAsync<AuthResponse>();
        var authed = factory.CreateClient();
        authed.DefaultRequestHeaders.Authorization = new("Bearer", login!.AccessToken);
        var del = new HttpRequestMessage(HttpMethod.Delete, "/api/account")
        {
            Content = JsonContent.Create(new { password = "first-password" }),
        };
        (await authed.SendAsync(del)).EnsureSuccessStatusCode();

        Assert.Equal(HttpStatusCode.BadRequest, (await Reset(token, "new-password-123")).StatusCode);
    }
}
