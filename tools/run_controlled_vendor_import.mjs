import fs from "node:fs";

const [endpoint, payloadPath] = process.argv.slice(2);
const token = process.env.VENDORS_DIRECTORY_GATEWAY_TOKEN;

if (!endpoint || !payloadPath || !token) {
  throw new Error("Usage: VENDORS_DIRECTORY_GATEWAY_TOKEN=<secret> node tools/run_controlled_vendor_import.mjs <endpoint> <payload.json>");
}

const payload = JSON.parse(fs.readFileSync(payloadPath, "utf8"));
const requestId = `vendors-import-${new Date().toISOString().replace(/\D/g, "").slice(0, 17)}`;
const body = {
  action: "import_vendors_directory",
  entity: "directory",
  payload,
  expected_directory_version: "vendors-empty-v1",
  request_id: requestId,
  gateway_token: token,
  admin_mode: true,
};

const response = await fetch(endpoint, {
  method: "POST",
  headers: { "Content-Type": "text/plain;charset=utf-8" },
  body: JSON.stringify(body),
  redirect: "follow",
});
const text = await response.text();
let result;
try {
  result = JSON.parse(text);
} catch {
  throw new Error(`Apps Script returned non-JSON HTTP ${response.status}.`);
}
if (!response.ok || result?.success !== true) {
  throw new Error(`Controlled import rejected: ${JSON.stringify({ status: response.status, code: result?.code, error: result?.error, conflict: result?.conflict })}`);
}

console.log(JSON.stringify({
  success: true,
  action: result.action,
  directory_version: result.directory_version,
  snapshot_id: result.snapshot_id,
  counts: result.counts,
  mapping_digest: result.mapping_digest,
  request_id: requestId,
}, null, 2));
