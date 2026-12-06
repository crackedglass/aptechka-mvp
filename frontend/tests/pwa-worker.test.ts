import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { build } from "vite";

test("the built worker only replaces failed app navigations with the offline screen", async () => {
  const bundle = await build({
    configFile: false,
    logLevel: "silent",
    publicDir: false,
    build: {
      write: false,
      rollupOptions: { input: "src/app/pwa/service-worker.js" },
    },
  });
  assert("output" in bundle);
  const entry = bundle.output.find(
    (file) => file.type === "chunk" && file.isEntry,
  );
  assert(entry?.type === "chunk");

  for (const scope of [
    "https://example.test/",
    "https://example.test/aptechka-mvp/",
  ]) {
    let online = false;
    const unavailable = new Response("Maintenance", { status: 503 });
    const worker = new EventTarget();
    runInNewContext(entry.code, {
      self: Object.assign(worker, { registration: { scope } }),
      URL,
      Response,
      fetch: async (_request: unknown, options: RequestInit) => {
        assert.equal(options.cache, "no-store");
        if (online) return unavailable;
        throw new TypeError("Network unavailable");
      },
    });

    function dispatch(url: string, method = "GET", mode = "navigate") {
      let response: Promise<Response> | undefined;
      worker.dispatchEvent(
        Object.assign(new Event("fetch"), {
          request: { url: new URL(url, scope).href, method, mode },
          respondWith(value: Promise<Response>) {
            response = value;
          },
        }),
      );
      return response;
    }

    for (const path of ["./", "index.html?tracking#stock"]) {
      const offline = await dispatch(path);
      assert(offline);
      assert.match(offline.headers.get("content-type") ?? "", /text\/html/);
      assert.equal(offline.headers.get("cache-control"), "no-store");
      const html = await offline.text();
      assert.match(html, /Нет подключения к интернету/);
      assert.match(html, /Повторить/);
    }
    for (const path of [
      "/api/me",
      "icons/missing.png",
      "/other-site/",
      "https://other.test/",
    ]) {
      assert.equal(dispatch(path), undefined);
    }
    assert.equal(dispatch("./", "POST"), undefined);
    assert.equal(dispatch("./", "GET", "cors"), undefined);

    online = true;
    assert.equal(await dispatch("./"), unavailable);
  }
});
