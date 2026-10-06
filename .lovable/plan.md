# Fix: black home page for returning visitors

## What I found
- careersimulation.org and the preview both load the home page correctly for a brand-new visitor, with no errors.
- The site installs an offline cache script in visitors' browsers. It keeps old copies of the site's files and never changes its version name. After a new publish, browsers that already visited can mix old cached files with the new page, so the page fails to start and shows a black/empty screen. That matches "fresh visit works, real users see black."

## Fix
1. **Remove the offline cache safely**: replace the cache script with a cleanup version that deletes every stored copy, removes itself, and reloads open tabs once. This fixes visitors who are already stuck, with no action from them.
2. **Stop installing it** on the site's startup.
3. **Self-recovery if a file fails to load**: if the page can't load part of the site (typical after a new publish), reload once automatically instead of staying black.
4. **Visible error screen instead of black**: make sure any startup error shows a readable message with "Try again" / "Go home" buttons.
5. **Check and publish**: test a returning visitor with the old cache installed, confirm the home page appears, then publish.

## Technical details
- `public/sw.js` -> kill-switch worker: on install `skipWaiting`; on activate delete all `caches.keys()`, `self.registration.unregister()`, then `client.navigate(client.url)` for each window client. No fetch handler.
- `src/routes/__root.tsx` -> remove `navigator.serviceWorker.register`; in a `useEffect`, unregister any existing registrations.
- Add a `vite:preloadError` / chunk-load-error listener that reloads once (guarded by a sessionStorage flag).
- Verify root `errorComponent` renders a themed fallback; verify with Playwright by registering the old worker, then loading the new build.
