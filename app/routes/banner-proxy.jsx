import { authenticate } from "../shopify.server";
import { getBannersForPage } from "../banners.server";

export const loader = async ({ request }) => {
  await authenticate.public.appProxy(request);

  const url = new URL(request.url);
  const pageType = url.searchParams.get("pageType") || "product";
  const shop = url.searchParams.get("shop");

  const banners = await getBannersForPage({ shop, pageType });
  return Response.json({ banners, banner: banners[0] || null });
};
