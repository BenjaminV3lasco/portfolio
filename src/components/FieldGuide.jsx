import { useLanguage } from "../i18n/Language.jsx";
import React, { useEffect, useRef, useState } from "react";

export function FieldGuide({ open, setOpen, children }) {
  const { t } = useLanguage();
  const dialog = useRef(null);
  const [page, setPage] = useState("audio");
  useEffect(() => {
    const panel = dialog.current;
    if (open) panel.showModal();
    else if (panel.open) panel.close();
  }, [open]);

  return <>
    <button className="guide-trigger" type="button" title={t("Ajustes y controles")}
      aria-haspopup="dialog" aria-expanded={open} aria-controls="field-guide" onClick={() => { setPage("audio"); setOpen(true); }}>{t("Opciones")}</button>
    <dialog className="field-guide" id="field-guide" ref={dialog} aria-labelledby="guide-title"
      onCancel={event => { event.preventDefault(); setOpen(false); }}
      onClick={event => {
        if (event.target !== dialog.current) return;
        const box = dialog.current.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) setOpen(false);
      }}>
      <header><h2 id="guide-title">{t("Opciones")}</h2></header>
      <div className="guide-pages" role="group" aria-label={t("Categorías")}>
        <button type="button" autoFocus aria-pressed={page === "audio"} onClick={() => setPage("audio")}>{t("Ajustes")}</button>
        <button type="button" aria-pressed={page === "help"} onClick={() => setPage("help")}>{t("Controles")}</button>
      </div>
      {page === "audio" ? <section aria-label={t("Ajustes")}>{children}</section> :
      <section aria-label={t("Controles")}>
        <p className="guide-tip">{t("Después de iniciar, acercá el puntero a un objeto. Si se ilumina, podés examinarlo.")}</p>
        <dl className="guide-bindings">
          <div><dt>{t("Examinar objeto")}</dt><dd>{t("Clic o toque")}</dd></div>
          <div><dt>{t("Cerrar panel")}</dt><dd>{t("Esc o ×")}</dd></div>
          <div><dt>{t("Volver al menú")}</dt><dd>{t("Puerta EXIT")}</dd></div>
        </dl>
      </section>}
      <footer><button type="button" data-sfx="close" onClick={() => setOpen(false)}>{t("Volver")}</button></footer>
    </dialog>
  </>;
}
