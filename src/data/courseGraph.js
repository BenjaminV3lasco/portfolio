import dagre from "@dagrejs/dagre";

// A prerequisite can lead to several courses, but its ID owns just one card.
export function layoutCourseGraph(nodes, edges, selected, width, height) {
  const links = edges.filter(edge => edge.from === selected || edge.to === selected);
  const visible = new Set([selected]);
  for (const { from, to } of links) { visible.add(from); visible.add(to); }
  const shown = nodes.filter(node => visible.has(node.id));
  const graph = new dagre.graphlib.Graph();
  graph.setGraph({ rankdir: "TB", nodesep: 40, ranksep: 104, edgesep: 18, marginx: 12, marginy: 12 });
  for (const { id } of shown) graph.setNode(id, { width, height });
  for (const { from, to } of links) graph.setEdge(from, to, {});
  dagre.layout(graph);

  function ports(own, other, side) {
    const groups = new Map();
    for (const edge of links) {
      const id = edge[own];
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(edge);
    }
    const positions = new Map();
    for (const [id, group] of groups) {
      const { x, y } = graph.node(id);
      group.sort((a, b) => graph.node(a[other]).x - graph.node(b[other]).x);
      const spacing = Math.min(24, width * 0.72 / Math.max(1, group.length - 1));
      group.forEach((edge, index) => positions.set(edge, {
        x: x + (index - (group.length - 1) / 2) * spacing,
        y: y + side * height / 2,
      }));
    }
    return positions;
  }
  const exits = ports("from", "to", 1);
  const entries = ports("to", "from", -1);

  return {
    nodes: shown.map(({ id }) => {
      const { x, y } = graph.node(id);
      return { id, key: id, x: x - width / 2, y: y - height / 2 };
    }),
    links: links.map(edge => {
      const start = exits.get(edge);
      const end = entries.get(edge);
      // Matching vertical handles keep links in a row ordered from left to right.
      const handle = (end.y - start.y) * 0.37;
      return { ...edge, start, end, handle };
    }),
    width: graph.graph().width, height: graph.graph().height,
  };
}
