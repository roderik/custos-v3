const server = Bun.serve({
  port: 3001,
  routes: {
    // Static routes
    "/api/status": new Response("OK"),
  },
  fetch() {
    return new Response("Not Found", { status: 404 });
  },
});

console.log(`Proxy server running at ${server.url}`);
