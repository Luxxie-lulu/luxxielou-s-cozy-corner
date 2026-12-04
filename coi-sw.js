// Minimal Cross-Origin Isolation Service Worker for Godot 4 Web exports on static hosts
self.addEventListener("install", function () {
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.cache === "only-if-cached" && req.mode !== "same-origin") {
    return;
  }

  event.respondWith(
    fetch(req).then(function (response) {
      if (response.status === 0) {
        return response;
      }
      var headers = new Headers(response.headers);
      headers.set("Cross-Origin-Embedder-Policy", "require-corp");
      headers.set("Cross-Origin-Opener-Policy", "same-origin");
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: headers
      });
    })
  );
});
