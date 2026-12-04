import assert from "node:assert/strict";
import { courses } from "./src/data/academic.js";
import { layoutCourseGraph } from "./src/data/courseGraph.js";

const ids = new Set(courses.map((course) => course.id));
assert.equal(ids.size, 45);
assert.equal(courses.length, 45);
const verifiedApprovals = [...Array.from({ length: 39 }, (_, index) => String(index + 1)), "42", "45", "148", "157"];
assert.deepEqual(courses.filter((course) => course.status === "approved").map((course) => course.id).sort(), verifiedApprovals.sort());
assert.equal(courses.find((course) => course.id === "42").status, "approved");
assert.equal(courses.filter((course) => course.status === "ongoing").length, 2);
assert(!ids.has("40") && !ids.has("41"), "No duplicar las optativas aprobadas con espacios vacíos");
assert.deepEqual(courses.find((course) => course.id === "148").regular, ["34"]);
assert.deepEqual(courses.find((course) => course.id === "148").approved, ["31"]);
assert.deepEqual(courses.find((course) => course.id === "148").exam, ["34"]);
assert.deepEqual(courses.find((course) => course.id === "157").approved, ["23"]);
assert.equal(courses.filter((course) => course.status === "option").length, 0);
assert.deepEqual(courses.filter((course) => course.elective).map((course) => course.id), ["148", "157"]);
assert.equal(courses.filter((course) => course.year <= 3 && course.status === "approved").length, 28);
assert.deepEqual(courses.find((course) => course.id === "26").regular, ["18", "20"]);
assert.deepEqual(courses.find((course) => course.id === "26").approved, ["14", "17"]);
assert.deepEqual(courses.find((course) => course.id === "26").exam, ["18", "20"]);

function checkChain(id, ancestors = new Set()) {
  assert(!ancestors.has(id), `Ciclo de correlativas en ${id}`);
  const course = courses.find((item) => item.id === id);
  for (const prerequisite of new Set([...course.regular, ...course.approved, ...course.exam])) {
    assert(ids.has(prerequisite), `Correlativa desconocida: ${prerequisite}`);
    checkChain(prerequisite, new Set([...ancestors, id]));
  }
}
courses.forEach((course) => checkChain(course.id));

const edges = courses.flatMap(course => ["regular", "approved"].flatMap(kind =>
  course[kind].map(from => ({ from, to: course.id, kind }))));
function checkLayout(selected, wholePlan) {
  const graph = layoutCourseGraph(courses, edges, selected, wholePlan, 260, 164);
  const byId = new Map(graph.nodes.map(node => [node.id, node]));
  const required = wholePlan ? edges : edges.filter(e => e.from === selected || e.to === selected);
  assert.equal(byId.size, graph.nodes.length, "Una tarjeta por materia");
  assert.deepEqual(new Set(byId.keys()), wholePlan ? ids : new Set([selected, ...required.flatMap(e => [e.from, e.to])]));
  assert.deepEqual(graph.links.map(({ from, to, kind }) => ({ from, to, kind })), required);
  for (const { from, to, points } of graph.links) {
    assert(byId.get(from).y + 164 < byId.get(to).y, "Cada correlativa precede a su destino");
    assert(points.length >= 2 && points.every(p => Number.isFinite(p.x) && Number.isFinite(p.y)));
  }
}
checkLayout("9", true);
const overview = layoutCourseGraph(courses, edges, "9", true, 260, 164);
const emphasis = (from, to) => overview.links.find(edge => edge.from === from && edge.to === to).emphasis;
assert.equal(emphasis("9", "16"), 2);  // Direct successor.
assert.equal(emphasis("16", "23"), 1); // Continues from the selected course.
assert.equal(emphasis("2", "6"), 1);   // Leads to the selected course.
assert.equal(emphasis("15", "23"), 0); // Another route that joins downstream.
courses.forEach(course => checkLayout(course.id, false));
console.log(`Mapa académico OK: 45 recorridos sin duplicados y ${edges.length} conexiones para cursar.`);
console.log("Datos académicos OK: 43 de 45 aprobadas, incluidas Bioinformática y las dos optativas.");
