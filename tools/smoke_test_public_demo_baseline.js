const fs = require("fs");
const path = require("path");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const htmlFiles = fs.readdirSync(".").filter((file) => file.endsWith(".html")).sort();
assert(htmlFiles.length > 0, "Expected root HTML pages.");

const externalRuntimeScripts = [];
htmlFiles.forEach((file) => {
  const html = fs.readFileSync(file, "utf8");
  assert(html.includes('href="assets/prototype-baseline.css"'), `${file} must load the prototype baseline label.`);
  assert(html.includes('href="assets/vendor/tailwind-3.4.17.min.css"'), `${file} must load pinned static Tailwind CSS.`);
  if (html.includes("data-lucide=")) {
    assert(html.includes('src="assets/vendor/lucide-0.468.0.js"'), `${file} must load pinned local Lucide.`);
  }
  const scripts = Array.from(html.matchAll(/<script[^>]+src=["']([^"']+)["']/g), (match) => match[1]);
  scripts.filter((src) => /^https?:\/\//i.test(src)).forEach((src) => externalRuntimeScripts.push(`${file}:${src}`));
});
assert(externalRuntimeScripts.length === 0, `External runtime scripts remain: ${externalRuntimeScripts.join(", ")}`);

[
  "assets/vendor/tailwind-3.4.17.min.css",
  "assets/vendor/lucide-0.468.0.js",
  "assets/prototype-baseline.css",
  "_headers",
].forEach((file) => assert(fs.existsSync(file) && fs.statSync(file).size > 0, `Missing baseline asset: ${file}`));

const css = fs.readFileSync("assets/prototype-baseline.css", "utf8");
assert(css.includes("SYNTHETIC DATA ONLY"), "Prototype label must state the synthetic-data boundary.");
assert(css.includes("NOT FOR CUSTOMER USE"), "Prototype label must state the customer-use boundary.");
assert(css.includes("@media print"), "Prototype label must not alter printed prototype documents.");

const headers = fs.readFileSync("_headers", "utf8");
[
  "Strict-Transport-Security:",
  "X-Content-Type-Options: nosniff",
  "X-Frame-Options: DENY",
  "Referrer-Policy:",
  "Permissions-Policy:",
  "Content-Security-Policy-Report-Only:",
  "Cache-Control: no-store",
].forEach((header) => assert(headers.includes(header), `Missing security header: ${header}`));
assert(!headers.includes("Content-Security-Policy:"), "CSP enforcement must wait until inline/runtime migration is complete.");
assert(!headers.includes("'unsafe-eval'"), "Static Tailwind build must not require unsafe-eval.");

console.log(JSON.stringify({
  status: "passed",
  htmlPages: htmlFiles.length,
  externalRuntimeScripts: externalRuntimeScripts.length,
  localAssets: 3,
  cspMode: "report-only",
  enforcedFrameProtection: true,
}, null, 2));
