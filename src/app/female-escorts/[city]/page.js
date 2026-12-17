import AllCategoryClient from "../../search-escorts/AllCategoryClient";
import { cityMeta } from "../../../utils/cityMeta";
import { redirect } from "next/navigation";

// 🔥 SEO METADATA FUNCTION
export async function generateMetadata({ params }) {
  const { city } = await params;

  const meta = cityMeta[city];

  // fallback formatter
  const formatCity = (slug) =>
    slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  const formattedCity = formatCity(city);

  return {
    title: meta?.title || `Female Escorts in ${formattedCity}`,
    description:
      meta?.description ||
      `Browse Pinkspot’s female escort ads in ${formattedCity}`,
    alternates: {
      canonical: `https://pinkspot.cc/female-escorts/${city}`,
    },
  };
}

// 🔥 PAGE
export default async function Page({ params }) {
  const { city } = await params;
  const redirects = {
    "medecine-hat": "medicine-hat",
    mississuaga: "mississauga",
    "niagra-region": "niagara-region",
    orilla: "orillia",
    kitchner: "kitchener",
    nunuvut: "nunavut",
    "grand-prairie": "grande-prairie",
    "saint-basille-le-grand": "saint-basile-le-grand",
    "sainte---marie": "sainte-marie",
    "saint---jean-sur--richelieu": "saint-jean-sur-richelieu",
  };
  if (redirects[city]) redirect(`/female-escorts/${redirects[city]}`);

  return <AllCategoryClient initialCity={city} />;
}
