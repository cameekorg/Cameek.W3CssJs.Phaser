using Cameek.W3CssJs.Phaser.Samples;
using Cameek.W3CssJs.Phaser.Samples.WebServer;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddRazorComponents().AddInteractiveServerComponents();

var app = builder.Build();
app.UseAntiforgery();
app.MapStaticAssets();
app.MapRazorComponents<App>()
    .AddInteractiveServerRenderMode()
    .AddAdditionalAssemblies(typeof(SampleRoutes).Assembly);
app.Run();
