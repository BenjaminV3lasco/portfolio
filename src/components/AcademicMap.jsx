import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { courseNote, progressFor } from "../i18n/content.js";
import { useLanguage } from "../i18n/Language.jsx";
import { courses as curriculum, academicStatuses, approvedCount } from "../data/academic.js";
import { RetroSelect } from "./RetroSelect.jsx";
import { ConnectionMap } from "./ConnectionMap.jsx";
import { CursorCompanion } from "./CursorCompanion.jsx";

export function AcademicMap({ onClose, onSound }) {
  const { language, t } = useLanguage();
  const courses = useMemo(() => curriculum.map(course => ({ ...course,
    title: t(course.title), originalTitle: course.title, note: courseNote(course, language),
  })), [language, t]);
  const dialog = useRef(null);
  const returnFocus = useRef(document.activeElement);
  const [selected, setSelected] = useState("1");
  const [view, setView] = useState("year");
  const [query, setQuery] = useState("");
  const course = courses.find((item) => item.id === selected);
  const titleEarned = courses.filter((item) => item.year <= 3).every((item) => item.status === "approved");
  const normalize = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const matches = query.trim() ? courses.filter((item) => normalize(item.title + " " + item.originalTitle + " " + item.code).includes(normalize(query))).slice(0, 8) : [];

  useEffect(() => {
    dialog.current.showModal();
    return () => { requestAnimationFrame(() => returnFocus.current?.focus()); };
  }, []);

  const { nodes, edges } = useMemo(() => {
    const visible = courses;
    const nodes = visible.map((item) => ({ ...item, label: item.code, statusLabel: t(academicStatuses[item.status]) }));
    const edges = visible.flatMap((item) => [...item.regular.map((from) => ({ from, to: item.id, kind: "regular" })), ...item.approved.map((from) => ({ from, to: item.id, kind: "approved" }))]);
    return { nodes, edges };
  }, [courses, t]);

  function select(id) {
    setView("route");
    setSelected(id);
    setQuery("");
  }


  return createPortal(
    <dialog ref={dialog} className="academic-dialog" aria-labelledby="academic-title" onCancel={(event) => { event.preventDefault(); onSound?.("close"); onClose(); }}>
      <header className="academic-header">
        <div><p className="university-name">Universidad Nacional de Villa Mercedes<strong>UNViMe</strong></p><h2 id="academic-title">{t("Ingeniería en Sistemas de Información")}</h2></div>
        <button type="button" className="map-close" data-sfx="close" aria-label={t("Cerrar árbol académico")} autoFocus onClick={onClose}>×</button>
      </header>
      <div className="academic-progress">
        <span className="progress-approved"><strong>{progressFor(language)}</strong> · {t("{passed} de {total} aprobadas", { passed: approvedCount, total: courses.length })}</span>
        <span className="progress-ongoing"><strong>{courses.filter((item) => item.status === "ongoing").length}</strong> {t("en curso")}</span>
        <span className="degree-milestone">{titleEarned ? "✓" : "○"} {t("Analista Universitario en Sistemas")}</span>
      </div>
      <div className="academic-toolbar">
        <RetroSelect label={t("Ir al año")} value={course.year} onChange={(value) => { setSelected(courses.find((item) => item.year === Number(value)).id); setView("year"); setQuery(""); }} options={["Primero", "Segundo", "Tercero", "Cuarto", "Quinto"].map((label, index) => ({ value: String(index + 1), label: t(label) }))} />
        <label className="academic-search">{t("Materia")}<input type="search" placeholder={t("Buscar materia o código")} value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      </div>
      {query.trim() && <div className="academic-results" aria-label={t("Resultados de materias")}>{matches.length ? matches.map((item) => <button type="button" key={item.id} data-sfx="tab" onClick={() => select(item.id)}>{item.code} · {item.title}</button>) : <p>{t("No hay materias que coincidan.")}</p>}</div>}
      <div className="academic-layout">
        <div className="academic-chart">
          <ConnectionMap academic academicView={view} onAcademicView={setView} yearView={view === "year" ? course.year : null}
            nodes={nodes} edges={edges} selected={selected} onSelect={select} label={t("Árbol de materias y correlativas")} />
        </div>
        <aside className="academic-inspector" aria-label={t("Detalle de la materia")} aria-live="polite">
          <p className={`academic-status ${course.status}`}>{t(academicStatuses[course.status])} · {course.code}</p>
          <h3>{course.title}</h3><p>{t("{year}° año · {term}° cuatrimestre", { year: course.year, term: course.term })}</p>
          {course.note && <p className="academic-note">{course.note}</p>}
        </aside>
      </div>
      <CursorCompanion />
    </dialog>, document.body,
  );
}
