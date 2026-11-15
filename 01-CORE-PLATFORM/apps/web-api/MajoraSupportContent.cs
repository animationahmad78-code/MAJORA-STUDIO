using System.Text.Json;

namespace Majora.WebApi;

public sealed record SupportItem(string Id, string Title, string Description, string Icon, bool Enabled);
public sealed record SupportLink(string Id, string Label, string Value, string Url, string Icon, bool Enabled);
public sealed record SupportContent(int Revision, string Heading, string HeroTitle, string Description,
    string? LogoDataUrl, string? BannerDataUrl, bool ShowHero, bool ShowBenefits, bool ShowAudiences,
    List<SupportItem> Benefits, List<SupportItem> Audiences, List<SupportLink> Links,
    int LogoSize = 100, int LogoOffsetX = 0, int LogoOffsetY = 0);

public static class MajoraSupportContent
{
    private static readonly JsonSerializerOptions WebJson = new(JsonSerializerDefaults.Web);
    private static readonly HashSet<string> Icons = ["phone", "website", "instagram", "telegram", "whatsapp", "bale", "rubika", "eitaa", "email", "support", "chart", "shield", "bolt", "coins", "store", "factory", "service", "company", "project"];

    public static SupportContent Default => new(1, "درباره ماژورا", "ماژورا، یار هوشمند کسب‌وکارها",
        "اگر در کسب‌وکارت کارهای تکراری، محاسبات زمان‌بر، ثبت اطلاعات، فاکتور، حسابداری یا پیگیری‌های دستی داری، ماژورا برایت یک سیستم اختصاصی روی موبایل طراحی می‌کند تا کارها ساده‌تر، سریع‌تر و دقیق‌تر انجام شود.",
        null, null, true, true, true,
        [new("less-error", "خطای کمتر", "کاهش خطاهای انسانی و افزایش دقت", "shield", true),
         new("more-speed", "سرعت بیشتر", "انجام سریع‌تر کارها و صرفه‌جویی در زمان", "bolt", true),
         new("less-cost", "هزینه کمتر", "کاهش هزینه‌های عملیاتی و افزایش بهره‌وری", "coins", true),
         new("more-control", "کنترل بهتر", "دسترسی کامل به اطلاعات و گزارش‌های دقیق", "chart", true)],
        [new("retail", "فروشگاهی", "", "store", true), new("company", "شرکتی", "", "company", true),
         new("factory", "تولیدی", "", "factory", true), new("service", "خدماتی", "", "service", true),
         new("project", "پروژه‌ای", "", "project", true)],
        [new("site", "مشاهده سایت ماژورا", "majoraapp.ir", "https://majoraapp.ir", "website", true),
         new("phone-one", "تماس", "0910-579-6971", "tel:09105796971", "phone", true),
         new("phone-two", "تماس", "0901-999-0440", "tel:09019990440", "phone", true),
         new("instagram", "اینستاگرام", "@majora_app", "https://www.instagram.com/majora_app/", "instagram", true)]);

    public static SupportContent Read(string? json)
    {
        try { return string.IsNullOrWhiteSpace(json) ? Default : JsonSerializer.Deserialize<SupportContent>(json, WebJson) ?? Default; }
        catch (JsonException) { return Default; }
    }

    public static string Serialize(SupportContent content) => JsonSerializer.Serialize(content, WebJson);

    public static string? Validate(SupportContent input)
    {
        if (input.Revision < 1 || string.IsNullOrWhiteSpace(input.Heading) || input.Heading.Length > 100 ||
            string.IsNullOrWhiteSpace(input.HeroTitle) || input.HeroTitle.Length > 180 || input.Description is null || input.Description.Length > 1600)
            return "عنوان یا متن صفحه ماژورا معتبر نیست.";
        if (input.Benefits is null || input.Audiences is null || input.Links is null ||
            input.Benefits.Count > 8 || input.Audiences.Count > 10 || input.Links.Count > 12 ||
            input.Benefits.Any(x => InvalidItem(x)) || input.Audiences.Any(x => InvalidItem(x)) ||
            input.Links.Any(x => x is null || x.Id is null || x.Id.Length is < 1 or > 40 ||
                string.IsNullOrWhiteSpace(x.Label) || x.Label.Length > 90 || x.Value is null ||
                x.Value.Length > 160 || !ValidIcon(x.Icon) || x.Enabled && !ValidLink(x.Url)))
            return "یکی از موارد یا راه‌های ارتباطی معتبر نیست.";
        if (input.LogoSize is < 60 or > 150 || input.LogoOffsetX is < -80 or > 80 || input.LogoOffsetY is < -80 or > 80)
            return "اندازه یا جایگاه لوگوی ماژورا معتبر نیست.";
        if (input.Benefits.Select(x => x.Id).Distinct().Count() != input.Benefits.Count ||
            input.Audiences.Select(x => x.Id).Distinct().Count() != input.Audiences.Count ||
            input.Links.Select(x => x.Id).Distinct().Count() != input.Links.Count)
            return "شناسهٔ موارد صفحه تکراری است.";
        if (input.LogoDataUrl is not null && !ProductPhotos.TryDecode(input.LogoDataUrl, out _, out _) ||
            input.BannerDataUrl is not null && !ProductPhotos.TryDecode(input.BannerDataUrl, out _, out _))
            return "تصویر ماژورا معتبر نیست. PNG، JPEG یا WebP انتخاب کنید.";
        return null;
    }

    private static bool InvalidItem(SupportItem x) => x is null || x.Id is null || x.Id.Length is < 1 or > 40 ||
        string.IsNullOrWhiteSpace(x.Title) || x.Title.Length > 90 || x.Description is null ||
        x.Description.Length > 240 || !ValidIcon(x.Icon);

    private static bool ValidIcon(string? icon) => icon is not null &&
        (Icons.Contains(icon) || icon.Length <= 200_000 && ProductPhotos.TryDecode(icon, out _, out _));

    private static bool ValidLink(string url) => url is not null && url.Length <= 500 &&
        (Uri.TryCreate(url, UriKind.Absolute, out var parsed) && (parsed.Scheme == "https" || parsed.Scheme == "tel" || parsed.Scheme == "mailto"));
}
