import React, { useMemo, useState } from "react";
import { useLanguage } from "../i18n/Language.jsx";
import { skillDescriptions } from "../i18n/content.js";
import { skillPaths } from "../data/skillTree.js";
import { ConnectionMap } from "./ConnectionMap.jsx";
import { RetroSelect } from "./RetroSelect.jsx";

const crossLinks = [
  ["components", "3d"], ["apps", "integration"], ["apps", "services"],
  ["integration", "flows"], ["services", "flows"], ["flows", "llm"],
  ["integration", "llm"], ["flows", "metrics"], ["storage", "python"],
  ["apps", "deploy"], ["collaboration", "components"], ["practice", "flows"],
  ["async", "integration"],
];

export function SkillsTree() {
  const { language, t } = useLanguage();
  const [selected, setSelected] = useState("web-base");
  const nodes = useMemo(() => skillPaths.flatMap((path, index) => path.nodes.map((node) => ({
    ...node, label: t(path.label), title: t(node.title), skills: node.skills.map(skill => t(skill)),
    description: language === "en" ? skillDescriptions[node.id] ?? node.description : node.description,
    accent: ["#80caa1", "#85b7dd", "#dab879", "#b7a2d8", "#7dcac6", "#d69ba5"][index],
  }))), [language, t]);
  const edges = useMemo(() => [...nodes.filter((node) => node.parent).map((node) => ({ from: node.parent, to: node.id })), ...crossLinks.map(([from, to]) => ({ from, to }))], [nodes]);

  return (
    <section className="skills-network" aria-label={t("Red de sinergias entre habilidades")}>
      <nav className="network-routes" aria-label={t("Rutas de habilidades")}>
        {skillPaths.map((path) => <button type="button" key={path.id} aria-pressed={path.nodes.some((node) => node.id === selected)} data-sfx="tab" onClick={() => setSelected(path.nodes[0].id)}>{t(path.label)}</button>)}
      </nav>
      <RetroSelect label={t("Habilidad")} value={selected} onChange={setSelected} options={nodes.map((node) => ({ value: node.id, label: node.title }))} />
      <ConnectionMap nodes={nodes} edges={edges} selected={selected} onSelect={setSelected}
        label={t("Árbol de conexiones entre tecnologías")} />
      <p className="edge-legend">{t("Conexiones de aprendizaje y uso conjunto; no son requisitos académicos obligatorios.")}</p>
    </section>
  );
}
