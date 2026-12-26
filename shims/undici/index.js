// undici compiles WebAssembly, which Cloudflare forbids. clashofclans.js only needs these two things from it.
exports.fetch = (url, init) => globalThis.fetch(url, init);
exports.Pool = class Pool {
  constructor(origin) { this.origin = origin; }
  async request({ path, method, headers, body, signal }) {
    const res = await globalThis.fetch(this.origin + path, { method, headers, body, signal });
    const out = Object.fromEntries(res.headers);
    delete out["content-encoding"]; // fetch has already decompressed the body
    return { statusCode: res.status, headers: out, body: res };
  }
}
