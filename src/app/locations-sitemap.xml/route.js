const BASE_URL = "https://pinkspot.cc";
const API_BASE = process.env.SITEMAP_DATA_BASE_URL || process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api/v1";
const corrections = { "medecine-hat": "medicine-hat", mississuaga: "mississauga", "niagra-region": "niagara-region", orilla: "orillia", kitchner: "kitchener", nunuvut: "nunavut", "grand-prairie": "grande-prairie", "saint-basille-le-grand": "saint-basile-le-grand", "sainte---marie": "sainte-marie", "saint---jean-sur--richelieu": "saint-jean-sur-richelieu" };
const escapeXml = (value = "") => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const slugify = (value = "") => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const dynamic = "force-dynamic";

export async function GET() {
  let result = { data: [] };
  try {
    const response = await fetch(`${API_BASE}/sitemap-data/locations`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Locations sitemap data returned HTTP ${response.status}`);
    result = await response.json();
  } catch (error) {
    console.error("Locations sitemap data request failed", error);
    return new Response("Sitemap data unavailable", { status: 503 });
  }
  const seen = new Set();
  const urls = (result.data || []).map((location) => {
    const rawSlug = slugify(location.name);
    const slug = corrections[rawSlug] || rawSlug;
    if (!slug || seen.has(slug)) return "";
    seen.add(slug);
    const lastmod = location.updatedAt ? `<lastmod>${new Date(location.updatedAt).toISOString()}</lastmod>` : "";
    return `<url><loc>${escapeXml(`${BASE_URL}/female-escorts/${slug}`)}</loc>${lastmod}</url>`;
  }).filter(Boolean).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=300" } });
}
