import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return null;
};

export default function TestPage() {
  return (
    <s-page heading="Test Page">
      <s-section heading="Welcome">
        <s-paragraph>
          This is my new test page.
        </s-paragraph>
        <s-button variant="primary">Add Product</s-button>
        <s-button variant="secondary">Save Theme</s-button>
      </s-section>
    </s-page>
  );
}