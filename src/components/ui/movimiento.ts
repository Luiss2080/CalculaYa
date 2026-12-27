import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { usePreferencias } from '../../ui/preferencias';

/** Devuelve true si el usuario pidió reducir el movimiento en el sistema o en Preferencias. */
export function useReducirMovimiento() {
  const { reducirMovimiento } = usePreferencias();
  const [sistema, setSistema] = useState(false);
  useEffect(() => {
    let activo = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((valor) => activo && setSistema(valor))
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setSistema);
    return () => {
      activo = false;
      sub.remove();
    };
  }, []);
  return sistema || reducirMovimiento;
}
