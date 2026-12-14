// Cloudflare Worker for bunkwise.in. Files are served as-is (html_handling: "none"),
// so /about.html stays /about.html. This only handles what plain file serving can't.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'www.bunkwise.in' || url.protocol === 'http:') {
      url.hostname = 'bunkwise.in';
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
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
