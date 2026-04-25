using Microsoft.AspNetCore.Mvc;
using System.Text;
using System.Text.Json;

namespace DegreeCents.Controllers
{
    public class HomeController : Controller
    {
        public IActionResult Index() => View();
    }

    public class AccountController : Controller
    {
        public IActionResult Login() => View();
        public IActionResult Register() => View();
    }

    public class CreditController : Controller
    {
        public IActionResult Index() => View();
    }

    public class DashboardController : Controller
    {
        public IActionResult Index() => View();
    }

    public class GoalsController : Controller
    {
        public IActionResult Index() => View();
    }

    public class BudgetController : Controller
    {
        public IActionResult Index() => View();
    }

    public class AdvisorController : Controller
    {
        public IActionResult Index() => View();
    }

    public class LearnController : Controller
    {
        public IActionResult Index() => View();
    }

    public class SettingsController : Controller
    {
        public IActionResult Index() => View();
    }

    public class AdminController : Controller
    {
        public IActionResult Index() => View();
    }

    // Gemini proxy - keeps API key server-side, avoids CORS issues
    [Route("api/[controller]")]
    [ApiController]
    public class AiController : ControllerBase
    {
        private readonly IConfiguration _config;
        private readonly IHttpClientFactory _http;

        public AiController(IConfiguration config, IHttpClientFactory http)
        {
            _config = config;
            _http = http;
        }

        public class ChatRequest
        {
            public string SystemPrompt { get; set; } = "";
            public List<GeminiMessage> Messages { get; set; } = new();
        }

        public class GeminiMessage
        {
            public string Role { get; set; } = "user";
            public List<GeminiPart> Parts { get; set; } = new();
        }

        public class GeminiPart
        {
            public string Text { get; set; } = "";
        }

        [HttpPost("chat")]
        public async Task<IActionResult> Chat([FromBody] ChatRequest req)
        {
            var apiKey = _config["Gemini:ApiKey"] ?? "";
            if (string.IsNullOrWhiteSpace(apiKey))
                return StatusCode(503, new { error = "AI not configured. Add Gemini__ApiKey env var on Render." });

            var models = new[] { "gemini-1.5-flash", "gemini-1.5-flash-8b", "gemini-pro" };
            var client = _http.CreateClient();
            client.Timeout = TimeSpan.FromSeconds(30);

            var body = new
            {
                systemInstruction = new { parts = new[] { new { text = req.SystemPrompt } } },
                contents = req.Messages,
                generationConfig = new { maxOutputTokens = 400, temperature = 0.7 }
            };
            var json = JsonSerializer.Serialize(body);

            foreach (var model in models)
            {
                try
                {
                    var url = $"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}";
                    var res = await client.PostAsync(url,
                        new StringContent(json, Encoding.UTF8, "application/json"));
                    var raw = await res.Content.ReadAsStringAsync();
                    using var doc = JsonDocument.Parse(raw);
                    var text = doc.RootElement
                        .GetProperty("candidates")[0]
                        .GetProperty("content")
                        .GetProperty("parts")[0]
                        .GetProperty("text")
                        .GetString();
                    if (!string.IsNullOrWhiteSpace(text))
                        return Ok(new { reply = text });
                }
                catch { /* try next model */ }
            }

            return StatusCode(503, new { error = "AI unavailable" });
        }
    }
}
