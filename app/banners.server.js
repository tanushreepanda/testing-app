import db from "./db.server";

export async function getBannersForPage({ shop, pageType }) {
  if (!shop || !pageType) return [];

  const banners = await db.banner.findMany({
    where: {
      shop,
      enabled: true,
      OR: [{ pageType: "all" }, { pageType }],
    },
    orderBy: { createdAt: "desc" },
  });

  return banners || [];
}

// keep existing convenience helper for other callers
export async function getBannerForPage({ shop, pageType }) {
  const banners = await getBannersForPage({ shop, pageType });
  return banners.find((b) => b.pageType === pageType) || banners[0] || null;
}