import { useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import { getBannerForPage } from "../banners.server";

export const loader = async ({ request }) => {
  const url = new URL(request.url);
  const pageType = url.searchParams.get("pageType") || "home";
  const shop = url.searchParams.get("shop");

  if (!shop) {
    const { session } = await authenticate.admin(request);
    const banner = await getBannerForPage({
      shop: session.shop,
      pageType,
    });

    return { banner };
  }

  const banner = await getBannerForPage({ shop, pageType });
  return { banner };
};

export default function BannerRoute() {
  const { banner } = useLoaderData();

  if (!banner) {
    return (
      <div style={{ margin: "16px 0" }}>
        <p>No banner found for this page yet.</p>
      </div>
    );
  }

  return (
    <div style={{ margin: "16px 0" }}>
      <a
        href={banner.redirectUrl || "#"}
        target="_blank"
        rel="noreferrer"
        style={{ display: "block" }}
      >
        {banner.imageUrl ? (
          <img
            src={banner.imageUrl}
            alt={banner.title}
            style={{ width: "100%", maxWidth: "600px", borderRadius: "8px" }}
          />
        ) : (
          <div
            style={{
              padding: "16px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              background: "#f9f9f9",
            }}
          >
            {banner.title}
          </div>
        )}
      </a>
    </div>
  );
}
