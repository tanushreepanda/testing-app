import { useState } from "react";
import { Form, useLoaderData, useNavigate } from "react-router";
import { redirect } from "react-router";
import db from "../db.server";
import { authenticate } from "../shopify.server";

async function fileToDataUrl(file) {
  if (!file || typeof file === "string" || !file.size) return null;

  const arrayBuffer = await file.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString("base64");
  return `data:${file.type || "application/octet-stream"};base64,${base64}`;
}

export const loader = async ({ request, params }) => {
  const { session } = await authenticate.admin(request);

  const banner = await db.banner.findFirst({
    where: {
      id: params.id,
      shop: session.shop,
    },
  });

  if (!banner) {
    throw new Response("Banner not found", { status: 404 });
  }

  return { banner };
};

export const action = async ({ request, params }) => {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();
  const actionType = formData.get("_action");

  if (actionType === "delete") {
    await db.banner.deleteMany({
      where: {
        id: params.id,
        shop: session.shop,
      },
    });

    return redirect("/app/banners");
  }

  const title = formData.get("title");
  const redirectUrl = formData.get("redirectUrl");
  const pageType = formData.get("pageType");
  const enabled = formData.get("enabled") === "on";
  const imageFile = formData.get("image");
  const imageUrlInput = formData.get("imageUrl")?.toString().trim();

  const existingBanner = await db.banner.findFirst({
    where: {
      id: params.id,
      shop: session.shop,
    },
  });

  if (!existingBanner) {
    throw new Response("Banner not found", { status: 404 });
  }

  const newImageUrl = imageUrlInput || (await fileToDataUrl(imageFile)) || existingBanner.imageUrl || "";

  await db.banner.updateMany({
    where: {
      id: params.id,
      shop: session.shop,
    },
    data: {
      title,
      redirectUrl,
      pageType,
      enabled,
      imageUrl: newImageUrl,
    },
  });

  return redirect("/app/banners");
};

export default function EditBanner() {
  const { banner } = useLoaderData();
  const navigate = useNavigate();
  const [preview, setPreview] = useState(banner.imageUrl || null);
  const [imageSource, setImageSource] = useState(
    banner.imageUrl?.startsWith("data:") || banner.imageUrl?.startsWith("blob:")
      ? "upload"
      : "url"
  );

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
  }

  return (
    <s-page heading="Edit Popup Banner">
      <s-button slot="secondary-action" onClick={() => navigate("/app/banners")}>
        Back
      </s-button>

      <Form method="post" encType="multipart/form-data">
        <s-section heading="Banner Details">
          <div style={{ display: "grid", gap: "16px" }}>
            <label>
              Banner Title
              <input type="text" name="title" defaultValue={banner.title} required />
            </label>

            <label>
              Redirect URL
              <input type="url" name="redirectUrl" defaultValue={banner.redirectUrl || ""} />
            </label>

            <label>
              Show On
              <select name="pageType" defaultValue={banner.pageType || "home"}>
                <option value="home">Home</option>
                <option value="product">Product</option>
                <option value="collection">Collection</option>
                <option value="cart">Cart</option>
                <option value="all">All Pages</option>
              </select>
            </label>

            <label>
              <input type="checkbox" name="enabled" defaultChecked={banner.enabled} />
              Active
            </label>

            <label>
              Image Source
              <select
                value={imageSource}
                onChange={(event) => setImageSource(event.target.value)}
              >
                <option value="url">From Shopify Admin</option>
                <option value="upload">From Desktop</option>
              </select>
            </label>

            {imageSource === "url" ? (
              <div
                style={{
                  border: "1px solid #cbd5e1",
                  borderRadius: 12,
                  padding: 12,
                  background: "#f8fafc",
                }}
              >
                <label style={{ display: "grid", gap: 8 }}>
                  Shopify Admin Image URL
                  <input
                    type="url"
                    name="imageUrl"
                    defaultValue={banner.imageUrl || ""}
                    placeholder="https://cdn.shopify.com/..."
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      border: "1px solid #cbd5e1",
                      width: "100%",
                    }}
                    onChange={(event) => setPreview(event.target.value || null)}
                  />
                </label>
              </div>
            ) : (
              <div
                style={{
                  border: "1px dashed #cbd5e1",
                  borderRadius: 12,
                  padding: 18,
                  background: "#ffffff",
                }}
              >
                <label style={{ display: "grid", gap: 8, cursor: "pointer", position: "relative" }}>
                  <span style={{ fontWeight: 600, color: "#0f172a" }}>
                    Upload from Desktop
                  </span>
                  <span style={{ color: "#475569" }}>
                    Drag or browse to upload an image file
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    name="image"
                    onChange={handleImageChange}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      opacity: 0,
                      cursor: "pointer",
                    }}
                  />
                </label>
              </div>
            )}

            {preview && (
              <img
                src={preview}
                alt="Preview"
                style={{ width: 250, borderRadius: 10, border: "1px solid #ddd" }}
              />
            )}

            <button type="submit">Update Banner</button>
          </div>
        </s-section>
      </Form>
    </s-page>
  );
}
