using ConnectFour;

// Program.cs je ulazna tačka servera: podešava server i povezuje API rute sa
// funkcijama iz klase ApiEndpoints.
// ZAŠTO Minimal API: ceo server staje u nekoliko linija, bez kontrolera i
// dodatnih slojeva koje bi trebalo objašnjavati.

WebApplicationBuilder builder = WebApplication.CreateBuilder(args);

// Port na kom server sluša. Render (servis gde je server objavljen) javlja port
// kroz promenljivu okruženja PORT, pa server mora da sluša baš na njemu.
// ZAŠTO "0.0.0.0": server tada prima zahteve i spolja, a ne samo sa istog računara.
// Lokalno PORT ne postoji, pa "dotnet run" ostaje na http://localhost:5000.
string port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrEmpty(port))
{
    builder.WebHost.UseUrls("http://0.0.0.0:" + port);
}

// CORS: browser dozvoljava stranici sa jedne adrese (na primer Vercel) da šalje
// zahteve serveru na drugoj adresi (Render) samo ako server to izričito dozvoli.
// Adresu frontenda na Vercelu čitamo iz promenljive okruženja FRONTEND_URL,
// da je ne bismo upisivali u kod.
string[] allowedOrigins = GetAllowedOrigins(builder.Configuration["FRONTEND_URL"]);

// ZAŠTO ovde postoje lambde (=>): ASP.NET traži funkciju kao parametar za
// podešavanje CORS-a, pa je lambda ovde neophodna.
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod();
    });
});

WebApplication app = builder.Build();

app.UseCors();

app.MapGet("/api/health", ApiEndpoints.Health);
app.MapPost("/api/move", ApiEndpoints.Move);
app.MapPost("/api/compare", ApiEndpoints.Compare);

app.Run();

// Vraća spisak adresa sa kojih frontend sme da šalje zahteve.
// localhost:5173 je adresa Vite servera pri razvoju (npm run dev), a
// localhost:4173 adresa za probni prikaz gotovog sajta (npm run preview).
// ZAŠTO se uklanja "/" na kraju: browser šalje adresu bez kose crte na kraju,
// pa adresa prepisana sa kosom crtom ne bi bila prepoznata.
static string[] GetAllowedOrigins(string frontendUrl)
{
    if (string.IsNullOrWhiteSpace(frontendUrl))
    {
        return new string[] { "http://localhost:5173", "http://localhost:4173" };
    }

    return new string[] { "http://localhost:5173", "http://localhost:4173", frontendUrl.TrimEnd('/') };
}
