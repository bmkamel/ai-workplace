/// <reference types="@capacitor/cli" />
import type { CapacitorConfig } from "@capacitor/cli";

// Minimal Capacitor config. Run `npx cap add ios|android` after `bun run build`.
// App ID / name come from /admin/integrations once configured.
const config: CapacitorConfig = {
  appId: "app.lovable.bmk",
  appName: "BMK",
  webDir: "dist/client",
  server: {
    androidScheme: "https",
  },
};

export default config;
