import worker from "./app-index.mjs";
import { serveIntro } from "./intro-range.mjs";
export * from "./app-index.mjs";
export default {
  ...worker,
  async fetch(request, env, ctx) {
    const media = await serveIntro(request,env.ASSETS);
    if (media) return media;
    return worker.fetch(request,env,ctx);
  },
};
