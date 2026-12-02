/** Public authentication settings safe to read in browser bundles. */
const configuredGoogleClientId = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "").trim();
export const GOOGLE_CLIENT_ID = /your_|your-google|example|placeholder/i.test(configuredGoogleClientId)
  ? ""
  : configuredGoogleClientId;

/** Facebook OAuth configuration */
const configuredFacebookAppId = (process.env.NEXT_PUBLIC_FACEBOOK_APP_ID || "1935891804065786").trim();
export const FACEBOOK_APP_ID = /your_|example|placeholder/i.test(configuredFacebookAppId)
  ? ""
  : configuredFacebookAppId;

/** Resolve the public backend origin used by browser-side authentication requests. */
export function getApiBaseUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_API_BASE ||
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_BACKEND_URL;
  const fallback = process.env.NODE_ENV === "development"
    ? "http://localhost:5000"
    : "https://unimart-backend-2.onrender.com";

  return (configured || fallback).trim().replace(/\/+$/, "").replace(/\/api$/i, "");
}
