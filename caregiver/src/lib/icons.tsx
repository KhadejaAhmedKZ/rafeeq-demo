import React from 'react';
import { Feather as FeatherBase } from '@expo/vector-icons';
import { useLang } from './i18n';

// Feather icons, with arrows and chevrons mirrored in Arabic so "back" and "next" point the right way.
const MIRROR: Record<string, string> = {
  'chevron-left': 'chevron-right', 'chevron-right': 'chevron-left',
  'arrow-left': 'arrow-right', 'arrow-right': 'arrow-left',
  'arrow-up-right': 'arrow-up-left', 'arrow-up-left': 'arrow-up-right',
  'arrow-down-right': 'arrow-down-left', 'arrow-down-left': 'arrow-down-right',
};

type Props = React.ComponentProps<typeof FeatherBase>;

export function Feather(props: Props) {
  const lang = useLang();
  const name = lang === 'ar' && MIRROR[props.name as string] ? (MIRROR[props.name as string] as Props['name']) : props.name;
  return <FeatherBase {...props} name={name} />;
}
Feather.glyphMap = FeatherBase.glyphMap;
