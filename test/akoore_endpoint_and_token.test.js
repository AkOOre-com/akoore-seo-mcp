import test from "node:test";
import assert from "node:assert/strict";

import {
  InstallerError,
  addressWithToken,
  checkToken,
  maskToken,
  normalizeEndpoint,
  parseTokenInput,
} from "../src/akoore_endpoint_and_token.js";

const TOKEN = "0123456789abcdef0123456789abcdef";

test("the token is found in every way people paste it", () => {
  for (const pasted of [
    TOKEN,
    `  ${TOKEN}\n`,
    `Bearer ${TOKEN}`,
    `Authorization: Bearer ${TOKEN}`,
    `"${TOKEN}"`,
    `https://akoore.com/mcp/${TOKEN}/`,
    `https://akoore.com/mcp/${TOKEN}`,
  ]) {
    assert.equal(parseTokenInput(pasted), TOKEN, pasted);
  }
});

test("anything that is not a token is refused", () => {
  for (const pasted of ["", "short", `${TOKEN} extra`, `${TOKEN}"; rm -rf /`, "https://akoore.com/mcp/"]) {
    assert.throws(() => parseTokenInput(pasted), InstallerError, pasted);
  }
});

test("the endpoint always ends with a slash and must be https", () => {
  assert.equal(normalizeEndpoint("https://akoore.com/mcp"), "https://akoore.com/mcp/");
  assert.equal(normalizeEndpoint(undefined), "https://akoore.com/mcp/");
  assert.equal(normalizeEndpoint("http://localhost:8000/mcp/"), "http://localhost:8000/mcp/");
  assert.throws(() => normalizeEndpoint("http://akoore.com/mcp/"), InstallerError);
  assert.throws(() => normalizeEndpoint("not an address"), InstallerError);
});

test("the address form carries the token", () => {
  assert.equal(addressWithToken("https://akoore.com/mcp", TOKEN), `https://akoore.com/mcp/${TOKEN}/`);
});

test("a token never appears in printed text", () => {
  assert.equal(maskToken(`--header "Authorization: Bearer ${TOKEN}"`, TOKEN), '--header "Authorization: Bearer <token>"');
});

function fakeFetch(status, body) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    return { status, ok: status >= 200 && status < 300, json: async () => body };
  };
  return { fetchImpl, calls };
}

test("checkToken: a working token lists the tools", async () => {
  const { fetchImpl, calls } = fakeFetch(200, { jsonrpc: "2.0", id: 1, result: { tools: [{ name: "a" }, { name: "b" }] } });
  const result = await checkToken({ endpoint: "https://akoore.com/mcp/", token: TOKEN, fetchImpl });
  assert.equal(result.ok, true);
  assert.equal(result.toolCount, 2);
  assert.equal(calls[0].init.headers.Authorization, `Bearer ${TOKEN}`);
  assert.equal(JSON.parse(calls[0].init.body).method, "tools/list");
});

test("checkToken: 401 is fatal, other failures are not", async () => {
  const refused = await checkToken({ endpoint: "https://akoore.com/mcp/", token: TOKEN, fetchImpl: fakeFetch(401, {}).fetchImpl });
  assert.equal(refused.fatal, true);

  const outage = await checkToken({ endpoint: "https://akoore.com/mcp/", token: TOKEN, fetchImpl: fakeFetch(503, {}).fetchImpl });
  assert.deepEqual([outage.ok, outage.fatal], [false, false]);

  const offline = await checkToken({
    endpoint: "https://akoore.com/mcp/",
    token: TOKEN,
    fetchImpl: async () => {
      throw new Error("getaddrinfo ENOTFOUND");
    },
  });
  assert.deepEqual([offline.ok, offline.fatal], [false, false]);
});
