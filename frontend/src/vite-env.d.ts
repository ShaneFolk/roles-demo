// Tells TypeScript which VITE_ settings to use, and that each one might be missing
interface ImportMetaEnv {
  readonly VITE_API_URL: string | undefined;
  readonly VITE_AUTH0_DOMAIN: string | undefined;
  readonly VITE_AUTH0_CLIENT_ID: string | undefined;
  readonly VITE_AUTH0_AUDIENCE: string | undefined;
}