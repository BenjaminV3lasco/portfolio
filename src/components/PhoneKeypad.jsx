import { useLanguage } from "../i18n/Language.jsx";
import React, { useEffect, useRef } from "react";
import { phoneKeys } from "../data/deskLayout.js";

export function PhoneKeypad({ surfaceRef, interaction, onPress }) {
  const { t } = useLanguage();
  const releaseTimer = useRef(null);
  useEffect(() => () => {
    clearTimeout(releaseTimer.current);
    interaction.current.hovered = interaction.current.focused = interaction.current.pressed = null;
  }, [interaction]);

  function setKey(field, digit) {
    interaction.current[field] = digit;
    interaction.current.invalidate?.();
  }

  function press(digit) {
    clearTimeout(releaseTimer.current);
    setKey("pressed", digit);
    onPress(digit);
    releaseTimer.current = setTimeout(() => setKey("pressed", null), 150);
  }

  return <div ref={surfaceRef} className="phone-keypad" role="group" aria-label={t("Teclado del teléfono")}>
    {phoneKeys.map(({ digit }) => <button key={digit} type="button" data-sfx="none"
      aria-label={t("Marcar {digit}", { digit })}
      onPointerEnter={() => setKey("hovered", digit)}
      onPointerLeave={() => setKey("hovered", null)}
      onFocus={event => setKey("focused", event.currentTarget.matches(":focus-visible") ? digit : null)}
      onBlur={() => setKey("focused", null)}
      onClick={() => press(digit)} />)}
  </div>;
}
