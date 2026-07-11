import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import "@shopify/shopify-app-react-router/adapters/node";
import {
  ApiVersion,
  AppDistribution,
  shopifyApp,
} from "@shopify/shopify-app-react-router/server";
import { PrismaSessionStorage } from "@shopify/shopify-app-session-storage-prisma";
import prisma from "./db.server";

const appConfigPath = path.resolve(process.cwd(), "shopify.app.toml");

function readTomlValue(filePath, key) {
  if (!existsSync(filePath)) {
    return undefined;
  }

  const content = readFileSync(filePath, "utf8");
  const match = content.match(
    new RegExp(String.raw`(?:^|\n)\s*${key}\s*=\s*"([^"]*)"`, "m"),
  );

  return match?.[1];
}

const apiKey = process.env.SHOPIFY_API_KEY || readTomlValue(appConfigPath, "client_id");
const appUrl =
  process.env.SHOPIFY_APP_URL ||
  process.env.APP_URL ||
  process.env.HOST ||
  (process.env.NODE_ENV === "production"
    ? readTomlValue(appConfigPath, "application_url")
    : `http://localhost:${process.env.PORT || 3000}`);
const scopesValue = process.env.SCOPES || readTomlValue(appConfigPath, "scopes");
const scopes = scopesValue
  ?.split(",")
  .map((scope) => scope.trim())
  .filter(Boolean);

const shopify = shopifyApp({
  apiKey,
  apiSecretKey: process.env.SHOPIFY_API_SECRET || "local-dev-secret",
  apiVersion: ApiVersion.October25,
  scopes,
  appUrl,
  authPathPrefix: "/auth",
  sessionStorage: new PrismaSessionStorage(prisma),
  distribution: AppDistribution.AppStore,
  future: {
    expiringOfflineAccessTokens: true,
  },
  ...(process.env.SHOP_CUSTOM_DOMAIN
    ? { customShopDomains: [process.env.SHOP_CUSTOM_DOMAIN] }
    : {}),
});

export default shopify;
export const apiVersion = ApiVersion.October25;
export const addDocumentResponseHeaders = shopify.addDocumentResponseHeaders;
export const authenticate = shopify.authenticate;
export const unauthenticated = shopify.unauthenticated;
export const login = shopify.login;
export const registerWebhooks = shopify.registerWebhooks;
export const sessionStorage = shopify.sessionStorage;
