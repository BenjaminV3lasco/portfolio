import { ArrowLeft, DoorOpen, MousePointer2, Settings } from "lucide-react";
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
    <button className="guide-icon guide-trigger" type="button" title={t("Opciones")} aria-label={t("Opciones")}
      aria-haspopup="dialog" aria-expanded={open} aria-controls="field-guide" onClick={() => { setPage("audio"); setOpen(true); }}>
      <Settings size={22} aria-hidden="true" />
    </button>
    <dialog className="field-guide" id="field-guide" ref={dialog} aria-labelledby="guide-title"
      onCancel={event => { event.preventDefault(); setOpen(false); }}
      onClick={event => {
        if (event.target !== dialog.current) return;
        const box = dialog.current.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) setOpen(false);
      }}>
      <header>
        <button className="guide-icon guide-back" type="button" data-sfx="close"
          title={t("Volver")} aria-label={t("Volver")} onClick={() => setOpen(false)}>
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <h2 id="guide-title">{t("Opciones")}</h2>
      </header>
      <div className="guide-pages" role="group" aria-label={t("Categorías")}>
        <button type="button" autoFocus aria-pressed={page === "audio"} onClick={() => setPage("audio")}>{t("Ajustes")}</button>
        <button type="button" aria-pressed={page === "help"} onClick={() => setPage("help")}>{t("Controles")}</button>
      </div>
      {page === "audio" ? <section aria-label={t("Ajustes")}>{children}</section> :
      <section aria-label={t("Controles")}>
        <p className="guide-tip">{t("Después de iniciar, acercá el puntero a un objeto. Si se ilumina, podés examinarlo.")}</p>
        <dl className="guide-bindings">
          <div>
            <dt>{t("Examinar objeto")}</dt>
            <dd><span className="guide-input"><MousePointer2 size={14} aria-hidden="true" />{t("Clic o toque")}</span></dd>
          </div>
          <div>
            <dt>{t("Cerrar panel")}</dt>
            <dd>
              <span className="guide-input guide-keys" role="img" aria-label={t("Esc o ×")}>
                <kbd aria-hidden="true">Esc</kbd><kbd aria-hidden="true">×</kbd>
              </span>
            </dd>
          </div>
          <div>
            <dt>{t("Volver al menú")}</dt>
            <dd><span className="guide-input guide-exit"><DoorOpen size={14} aria-hidden="true" />{t("Puerta EXIT")}</span></dd>
          </div>
        </dl>
      </section>}
    </dialog>
  </>;
}
