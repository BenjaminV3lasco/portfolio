import assert from "node:assert/strict";
import { sections } from "./src/data/portfolio.js";
import { courses, approvedCount } from "./src/data/academic.js";
import { skillPaths } from "./src/data/skillTree.js";
import { translator } from "./src/i18n/messages.js";
import { sectionsFor, courseNote, progressFor, skillDescriptions } from "./src/i18n/content.js";

const t = translator("en");
const en = sectionsFor("en");
assert.equal(sectionsFor("es"), sections);
assert.deepEqual(Object.keys(en), Object.keys(sections));
assert.equal(t("Página {page} de {total}", { page: 1, total: 4 }), "Page 1 of 4");
for (const [id, original] of Object.entries(sections)) {
  assert.notEqual(en[id].title, original.title);
  if (original.body) assert.notEqual(en[id].body, original.body);
  for (const [i, link] of (original.links ?? []).entries()) assert.equal(en[id].links[i].href, link.href);
}
for (const [i, p] of sections.projects.projects.entries()) {
  const localized = en.projects.projects[i];
  assert.notEqual(localized.description, p.description);
  assert.equal(localized.video, p.video);
  assert.equal(localized.image, p.image);
  assert.deepEqual(localized.actions.map(a => a.href), p.actions.map(a => a.href));
}
assert(en.education.facts.some(fact => fact.action === "courses"));
assert(en.education.facts.some(fact => fact.value === progressFor("en")
  && fact.detail === `${approvedCount} of ${courses.length} courses passed`));
for (const course of courses) {
  assert.notEqual(t(course.title), course.title);
  if (course.note) assert.notEqual(courseNote(course, "en"), course.note);
}
for (const path of skillPaths) for (const node of path.nodes) {
  assert.notEqual(t(node.title), node.title);
  assert(skillDescriptions[node.id], "Missing English description for " + node.id);
}
console.log("Spanish and English portfolio data are consistent.");
