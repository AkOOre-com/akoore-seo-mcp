// The AkOOre MCP address, the token rules, and the check that a token works.

export const DEFAULT_ENDPOINT = "https://akoore.com/mcp/";
export const SERVER_NAME = "akoore";

// Website tokens are 32 hex characters; account tokens are at least 32 characters.
// The pattern also keeps every token safe to pass on a command line unquoted.
const TOKEN_PATTERN = /^[A-Za-z0-9._~-]{16,200}$/;

export class InstallerError extends Error {}

export function normalizeEndpoint(endpoint) {
  const text = String(endpoint || DEFAULT_ENDPOINT).trim();
  let url;
  try {
    url = new URL(text);
  } catch {
    throw new InstallerError(`Not a valid address: ${text}`);
  }
  if (url.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(url.hostname)) {
    throw new InstallerError(`The address must start with https:// (got ${text}).`);
  }
  return url.href.endsWith("/") ? url.href : `${url.href}/`;
}

/**
 * The token out of whatever the user pasted: the bare token, "Bearer <token>",
 * a whole "Authorization: Bearer <token>" header, or the address with the token inside.
 */
export function parseTokenInput(input) {
  let text = String(input || "").trim();
  text = text.replace(/^authorization\s*:\s*/i, "").replace(/^bearer\s+/i, "").trim();
  const inAddress = text.match(/\/mcp\/([^/?#\s]+)\/?(?:[?#].*)?$/);
  if (inAddress) text = decodeURIComponent(inAddress[1]);
  text = text.replace(/^["']|["']$/g, "");
  if (!TOKEN_PATTERN.test(text)) {
    throw new InstallerError(
      "That does not look like an AkOOre MCP token. Copy it from your website's Access page, card \"MCP access\"."
    );
  }
  return text;
}

export function addressWithToken(endpoint, token) {
  return `${normalizeEndpoint(endpoint)}${encodeURIComponent(token)}/`;
}

export function maskToken(text, token) {
  if (!token) return text;
  return String(text).split(token).join("<token>");
}

/**
 * Ask the service for its tool list with this token.
 * Returns {ok, fatal, toolCount?, message}: fatal means the token is refused (401).
 */
export async function checkToken({ endpoint, token, fetchImpl = globalThis.fetch, timeoutMs = 20000, version = "0" }) {
  if (typeof fetchImpl !== "function") {
    return { ok: false, fatal: false, message: "This Node.js has no fetch(); the token was not checked." };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(normalizeEndpoint(endpoint), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "User-Agent": `akoore-seo-mcp-installer/${version}`,
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
      signal: controller.signal,
    });
    if (response.status === 401) {
      return {
        ok: false,
        fatal: true,
        message:
          "AkOOre refused this token. It may have been replaced: turning MCP access on again issues a new one.",
      };
    }
    if (!response.ok) {
      return { ok: false, fatal: false, message: `AkOOre answered HTTP ${response.status}; the token was not checked.` };
    }
    const data = await response.json();
    const tools = data && data.result && data.result.tools;
    if (!Array.isArray(tools)) {
      return { ok: false, fatal: false, message: "Unexpected answer from AkOOre; the token was not checked." };
    }
    return { ok: true, fatal: false, toolCount: tools.length, message: `Token accepted: ${tools.length} tools available.` };
  } catch (error) {
    const reason = error && error.name === "AbortError" ? "no answer in time" : error.message;
    return { ok: false, fatal: false, message: `Could not reach AkOOre (${reason}); the token was not checked.` };
  } finally {
    clearTimeout(timer);
  }
}
