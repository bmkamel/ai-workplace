/// <reference types="@capacitor/cli" />
import type { CapacitorConfig } from "@capacitor/cli";

// BMK Android wrapper: loads the live published web app inside a native shell.
// The platform is SSR (TanStack Start on Cloudflare Workers) and requires a live
// server, so the APK is a thin WebView pointing at the production URL.
const config: CapacitorConfig = {
  appId: "app.lovable.bmk",
  appName: "BMK",
  webDir: "android-shell",
  server: {
    url: "https://practice-to-pro-hub.lovable.app",
    androidScheme: "https",
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
    backgroundColor: "#0B1E3F",
  },
};

export default config;
