// Cloudflare Worker for bunkwise.in. Files are served as-is (html_handling: "none"),
// so /about.html stays /about.html. This only handles what plain file serving can't.
// App pages live at /app_android/<app>/<privacy|terms|licenses> (later also /app_ios/), files with .html behind them.
// The old addresses are in installed apps and in Google Play: never remove a line here.
const MOVED = {
  "/auto-clicker/privacy.html": "/app_android/auto-clicker/privacy",
  "/auto-clicker/terms.html": "/app_android/auto-clicker/terms",
  "/auto-clicker/licenses.html": "/app_android/auto-clicker/licenses",
  "/clipboard/privacy.html": "/app_android/clipboard/privacy",
  "/clipboard/terms.html": "/app_android/clipboard/terms",
  "/clipboard/licenses.html": "/app_android/clipboard/licenses",
  "/fog-camera/privacy.html": "/app_android/fog-camera/privacy",
  "/fog-camera/terms.html": "/app_android/fog-camera/terms",
  "/fog-camera/licenses.html": "/app_android/fog-camera/licenses",
  "/gesture/privacy.html": "/app_android/gesture/privacy",
  "/gesture/terms.html": "/app_android/gesture/terms",
  "/gesture/licenses.html": "/app_android/gesture/licenses",
  "/orientation-control/privacy.html": "/app_android/orientation-control/privacy",
  "/orientation-control/terms.html": "/app_android/orientation-control/terms",
  "/orientation-control/licenses.html": "/app_android/orientation-control/licenses",
  "/rise-ritual/privacy.html": "/app_android/rise-ritual/privacy",
  "/rise-ritual/terms.html": "/app_android/rise-ritual/terms",
  "/rise-ritual/licenses.html": "/app_android/rise-ritual/licenses",
  "/speedometer/privacy.html": "/app_android/speedometer/privacy",
  "/speedometer/terms.html": "/app_android/speedometer/terms",
  "/speedometer/licenses.html": "/app_android/speedometer/licenses",
  "/tapnub/privacy.html": "/app_android/tapnub/privacy",
  "/tapnub/terms.html": "/app_android/tapnub/terms",
  "/tapnub/licenses.html": "/app_android/tapnub/licenses",
  "/privacypolicynightmode.html": "/app_android/nightmode/privacy",
  "/QRScanner&BarcodeGeneratorprivacypolicy.html": "/app_android/qr-scanner/privacy",
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'www.bunkwise.in' || url.protocol === 'http:') {
      url.hostname = 'bunkwise.in';
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }
    let path = url.pathname;
    try { path = decodeURIComponent(path); } catch { /* a broken address: not found below */ }
    const moved = MOVED[path] ?? MOVED[path.replace(/\/$/, '') + '.html'];
    if (moved) return Response.redirect(url.origin + moved, 301);
    const app = path.match(/^\/(app_android|app_ios)\/([\w-]+)(?:\/([\w-]+))?(\/?)$/);
    if (app) {
      if (!app[3]) return Response.redirect(`${url.origin}/${app[1]}/#${app[2]}`, 302);
      if (app[4]) return Response.redirect(url.origin + path.slice(0, -1), 301);
      const page = await env.ASSETS.fetch(new Request(url.origin + path + '.html', request));
      return page.status === 404 ? new Response('Page not found', { status: 404 }) : page;
    }
    if (url.pathname.endsWith('/')) {
      url.pathname += 'index.html';
      return env.ASSETS.fetch(new Request(url, request));
    }
    if (!url.pathname.split('/').pop().includes('.')) {
      url.pathname += '/';
      return Response.redirect(url.toString(), 301);
    }
    return new Response('Page not found', { status: 404 });
  },
};
