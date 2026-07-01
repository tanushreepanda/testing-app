/*app.banners.jsx*/
import { Form, Outlet, useLoaderData, useLocation, useNavigate } from "react-router";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);

  const banners = await db.banner.findMany({
    where: {
      shop: session.shop,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return { banners };
};

export default function BannersPage() {
  const { banners } = useLoaderData();
  const navigate = useNavigate();
  const location = useLocation();

  if (location.pathname !== "/app/banners") {
    return <Outlet />;
  }

  return (
    <s-page heading="Popup Banners">
      <s-button
        slot="primary-action"
        onClick={() => navigate("/app/banners/new")}
      >
        Add Banner
      </s-button>

      {banners.length === 0 ? (
        <s-section>
          <s-paragraph>No banners found.</s-paragraph>
        </s-section>
      ) : (
        <s-section heading="Banner List">
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
            }}
          >
            <thead>
              <tr>
                <th align="left">Title</th>
                <th align="left">Page</th>
                <th align="left">Status</th>
                <th align="left">Action</th>
              </tr>
            </thead>

            <tbody>
              {banners.map((banner) => (
                <tr key={banner.id}>
                  <td>{banner.title}</td>

                  <td>{banner.pageType}</td>

                  <td>
                    {banner.enabled ? "Active" : "Inactive"}
                  </td>

                  <td style={{ display: "flex", gap: "8px" }}>
                    <s-button
                      variant="primary"
                      onClick={() =>
                        navigate(`/app/banners/${banner.id}`)
                      }
                    >
                      Edit
                    </s-button>
                    <Form method="post" action={`/app/banners/${banner.id}`}>
                      <input type="hidden" name="_action" value="delete" />
                      <s-button variant="secondary" type="submit">
                        Delete
                      </s-button>
                    </Form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </s-section>
      )}
    </s-page>
  );
}