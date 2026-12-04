import dagre from "@dagrejs/dagre";

// A prerequisite can lead to several courses, but its ID owns just one card.
export function layoutCourseGraph(nodes, edges, selected, wholePlan, width, height) {
  const links = wholePlan ? edges : edges.filter(edge => edge.from === selected || edge.to === selected);
  const visible = new Set([selected]);
  for (const { from, to } of links) { visible.add(from); visible.add(to); }
  const shown = wholePlan ? nodes : nodes.filter(node => visible.has(node.id));
  const graph = new dagre.graphlib.Graph();
  graph.setGraph({ rankdir: "TB", nodesep: 40, ranksep: 104, edgesep: 18, marginx: 12, marginy: 12 });
  for (const { id } of shown) graph.setNode(id, { width, height });
  for (const { from, to } of links) graph.setEdge(from, to, {});
  dagre.layout(graph);

  // Trace each direction separately: another prerequisite of a successor is not part of this path.
  function reachable(next) {
    const seen = new Set([selected]), stack = [selected];
    while (stack.length) {
      for (const id of next(stack.pop())) {
        if (!seen.has(id)) { seen.add(id); stack.push(id); }
      }
    }
    return seen;
  }
  const before = reachable(id => graph.predecessors(id));
  const after = reachable(id => graph.successors(id));
  return {
    nodes: shown.map(({ id }) => {
      const { x, y } = graph.node(id);
      return { id, key: id, x: x - width / 2, y: y - height / 2 };
    }),
    links: links.map(edge => ({
      ...edge, points: graph.edge(edge.from, edge.to).points,
      emphasis: edge.to === selected || edge.from === selected ? 2
        : before.has(edge.to) || after.has(edge.from) ? 1 : 0,
    })),
    width: graph.graph().width, height: graph.graph().height,
  };
}
