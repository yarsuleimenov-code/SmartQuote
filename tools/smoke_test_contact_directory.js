const fs = require("fs");
const vm = require("vm");
const assert = require("assert");

const context = { window: {}, console };
vm.createContext(context);
vm.runInContext(fs.readFileSync("js/contactDirectoryData.js", "utf8"), context);
vm.runInContext(fs.readFileSync("js/contactDirectoryModel.js", "utf8"), context);

const Model = context.window.ContactDirectoryModel;
const directory = Model.normalizeDirectory(context.window.ContactDirectoryPreview);

assert(directory.schema_version === 1, "Contact Directory must use schema v1.");
assert(directory.source_name === "Contacts and Vendors new", "Snapshot must identify the new normalized workbook.");
assert(directory.organizations.length === 67, "Organization count changed unexpectedly.");
assert(directory.contacts.length === 79, "Normalized contact count changed unexpectedly.");
assert(directory.contact_methods.length === 117, "Public contact method count changed unexpectedly.");
assert(directory.branches.length === 3, "NJ1, CA1, and CA2 must remain governed branches.");
assert(directory.contact_branches.length === 15, "Explicit contact-branch mapping count changed unexpectedly.");
assert(directory.organization_categories.length === 62, "Organization-category mapping count changed unexpectedly.");
assert(directory.data_review.length === 84, "Open migration review count changed unexpectedly.");
assert(directory.user_branch_access.length === 0, "No user identity may be invented before trusted authorization is approved.");
assert(!/venmo|paypal/i.test(JSON.stringify(context.window.ContactDirectoryPreview)), "Payment handles must not appear in the snapshot.");

const adminContacts = Model.filterContacts(directory, { role: "Admin", branch: "All" });
assert(adminContacts.length === 79, "Admin preview must expose every non-archived contact.");
assert(Model.filterContacts(directory, { role: "Viewer", branch: "All" }).length === 0, "Branch viewer must fail closed without a branch.");

const branchCounts = {};
for (const branch of directory.branches) {
  const contacts = Model.filterContacts(directory, { role: "Viewer", branch: branch.branch_id });
  branchCounts[branch.branch_id] = contacts.length;
  assert(contacts.length > 0, `${branch.branch_id} must have at least one explicitly mapped contact.`);
  assert(contacts.every((contact) => contact.visibility_scope !== "ADMIN_ONLY"), "Branch viewer must never receive ADMIN_ONLY contacts.");
  assert(contacts.every((contact) => Model.contactBranches(directory, contact.contact_id).includes(branch.branch_id) || contact.visibility_scope === "ALL_BRANCHES"), "Every viewer result must match the selected branch.");
}

const firstDibs = Model.filterContacts(directory, { role: "Admin", branch: "All", query: "ryan.geoghegan@1stdibs.com" });
assert(firstDibs.length === 1, "Admin contact search must include normalized contact methods.");
assert(Model.index(directory).organizations.get(firstDibs[0].organization_id)?.name === "1stDibs", "Contact method search must resolve the correct organization.");
assert(firstDibs[0].contact_name === "Ryan Geoghegan", "A person's name, role, and email must stay in one normalized contact.");
assert(Model.filterContacts(directory, { role: "Viewer", branch: "NJ1", query: "ryan.geoghegan@1stdibs.com" }).length === 0, "Unassigned contact must stay hidden from branch viewer.");

const engineContacts = Model.filterContacts(directory, { role: "Admin", branch: "All", query: "Engine.com" });
assert(engineContacts.some((row) => row.contact_name === "Ariel Russell"), "Organization search must find Ariel Russell.");
assert(Model.contactMethods(directory, engineContacts.find((row) => row.contact_name === "Ariel Russell").contact_id).some((row) => row.contact_value.includes("303")), "Ariel's phone must not be assigned to another Engine.com contact.");

const helpers = Model.filterContacts(directory, { role: "Admin", branch: "All", query: "Independent helpers" });
assert(["Ilya", "Slava", "Ildis"].every((name) => helpers.some((row) => row.contact_name === name)), "Phone/name pairs must remain separate contacts.");

const issues = Model.reviewIssues(directory, { role: "Admin" });
assert(issues.filter((row) => row.issue_type === "UNASSIGNED_VISIBILITY").length === 64, "Every unassigned contact must be reviewable.");
assert(issues.filter((row) => row.issue_type === "MISSING_CONTACT_METHOD").length === 9, "Contacts without a method must be reviewable.");
assert(issues.filter((row) => row.issue_type === "MISSING_CATEGORY").length === 11, "Every uncategorized organization must be reviewable.");
assert(Model.reviewIssues(directory, { role: "Viewer", branch: "NJ1" }).length === 0, "Branch viewer must not receive Data Review.");

const html = fs.readFileSync("contacts_directory.html", "utf8");
const repository = fs.readFileSync("js/contactDirectoryRepository.js", "utf8");
const navigation = fs.readFileSync("js/navigationConfig.js", "utf8");
assert(html.includes("Contact Directory") && html.includes('id="cdContactRows"'), "Page must render the unified contact table.");
assert(html.includes("Organization</th><th>Contact</th>") && html.includes("Contact details"), "Contact table must expose organization, person, and contact methods together.");
assert(!html.includes("cdContactDetail") && !html.includes("cdOrganizationDetail") && !html.includes("role=\"tab\""), "Directory must not restore cards or section tabs.");
assert(repository.includes('method: "GET"') && !repository.includes('method: "POST"'), "Repository must remain GET-only.");
assert(navigation.includes('page("contact-directory", "Contact Directory", "contacts_directory.html"'), "Accepted preview route must be registered in Knowledge Base.");

console.log(JSON.stringify({
  status: "passed",
  organizations: directory.organizations.length,
  contacts: directory.contacts.length,
  contact_methods: directory.contact_methods.length,
  contact_branches: directory.contact_branches.length,
  review_issues: issues.length,
  branch_viewer_counts: branchCounts
}, null, 2));
