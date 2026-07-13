const assert = require("assert");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "actual-trip.html"), "utf8");
const runtime = fs.readFileSync(path.join(root, "js", "actualTrip.js"), "utf8");

assert(html.includes("at-page"), "Actual Trip must use the compact page layout.");
assert(html.includes("at-surface"), "Actual Trip must use compact single-level surfaces.");
assert(html.includes("at-table"), "Actual Trip tables must use the dense table contract.");
assert(html.includes("overflow-x-auto"), "Wide Actual Trip tables must retain local horizontal scroll.");
assert(!html.includes("rounded-full"), "Actual Trip markup must not render pill-shaped statuses.");
assert(!runtime.includes("rounded-full"), "Actual Trip runtime must not render pill-shaped statuses or filters.");
assert(runtime.includes("at-status-dot"), "Runtime statuses must use the strict dot-and-text marker.");
assert(!html.includes('id="reconciliation" class="scroll-mt-24 mb-5"'), "Secondary reconciliation content must remain compact.");

console.log("Actual Trip compact UI smoke test passed.");
