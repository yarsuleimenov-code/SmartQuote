const endpoint = process.argv[2];
const token = process.env.VENDORS_DIRECTORY_GATEWAY_TOKEN;
if (!endpoint || !token) throw new Error("Endpoint and VENDORS_DIRECTORY_GATEWAY_TOKEN are required.");

async function read(includeArchived = false) {
  const url = new URL(endpoint);
  url.searchParams.set("action", "get_vendors_directory");
  url.searchParams.set("gateway_token", token);
  if (includeArchived) {
    url.searchParams.set("include_archived", "true");
    url.searchParams.set("admin_mode", "true");
  }
  const response = await fetch(url);
  const result = await response.json();
  if (!response.ok || result.success !== true) throw new Error(result.error || "Directory read failed.");
  return result;
}

async function mutate(action, payload, expectedVersion, requestId) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      action,
      entity: "vendors",
      payload,
      entity_id: payload.vendor_id,
      expected_directory_version: expectedVersion,
      request_id: requestId,
      gateway_token: token,
      admin_mode: true,
    }),
  });
  return response.json();
}

const initial = await read(true);
const vendorId = "vnd_qa_controlled_import";
const record = {
  vendor_id: vendorId,
  name: "QA Controlled Import Vendor",
  status: "Inactive",
  regions_json: "[]",
  notes: "Technical QA record; intentionally archived.",
  review_status: "QA only",
};
const created = await mutate("save_record", record, initial.directory_version, "vendors-qa-create");
if (!created.success) throw new Error(`Create failed: ${JSON.stringify(created)}`);

const stale = await mutate("save_record", { ...record, notes: "Stale write must fail." }, initial.directory_version, "vendors-qa-stale");
if (!stale.conflict || stale.code !== "VERSION_CONFLICT") throw new Error("Optimistic concurrency did not reject the stale write.");

const archived = await mutate("archive_record", { vendor_id: vendorId }, created.directory_version, "vendors-qa-archive");
if (!archived.success) throw new Error(`Archive failed: ${JSON.stringify(archived)}`);
const publicAfterArchive = await read(false);
const adminAfterArchive = await read(true);
if (publicAfterArchive.vendors.some((vendor) => vendor.vendor_id === vendorId)) throw new Error("Archived QA vendor is visible publicly.");
const archivedRecord = adminAfterArchive.vendors.find((vendor) => vendor.vendor_id === vendorId);
if (!archivedRecord?.archived_at) throw new Error("Archived QA vendor is missing from Admin view.");

const restored = await mutate("restore_record", { vendor_id: vendorId }, archived.directory_version, "vendors-qa-restore");
if (!restored.success) throw new Error(`Restore failed: ${JSON.stringify(restored)}`);
const archivedAgain = await mutate("archive_record", { vendor_id: vendorId }, restored.directory_version, "vendors-qa-final-archive");
if (!archivedAgain.success) throw new Error(`Final archive failed: ${JSON.stringify(archivedAgain)}`);

console.log(JSON.stringify({
  status: "passed",
  create: true,
  stale_write_rejected: true,
  archive_hidden_from_public: true,
  archive_visible_to_admin: true,
  restore: true,
  final_state: "archived",
  qa_vendor_id: vendorId,
  directory_version: archivedAgain.directory_version,
}, null, 2));
