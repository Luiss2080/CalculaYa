import type { ComponentProps } from 'react';

import { Campo } from '../ui';

type Props = Omit<ComponentProps<typeof Campo>, 'keyboardType' | 'inputMode'>;

/** Campo para números: teclado decimal del teléfono y acepta coma o punto. */
export function CampoNum(props: Props) {
  return <Campo keyboardType="decimal-pad" inputMode="decimal" autoCorrect={false} {...props} />;
}
