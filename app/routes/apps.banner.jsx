import { getBannersForPage } from "../banners.server";

export const loader = async ({ request }) => {
  const url = new URL(request.url);
  const pageType = url.searchParams.get("pageType") || "product";
  const shop = url.searchParams.get("shop") || request.headers.get("host") || "";

  const banners = await getBannersForPage({
    shop,
    pageType,
  });

  return { banners, banner: banners[0] || null };
};
