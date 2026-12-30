import type * as React from 'react';

import type { PhaseTag as Phase } from './phase';

export function PhaseTag({ phase }: { readonly phase: Exclude<Phase, 'off'> }): React.JSX.Element {
  return <p className="phase-tag">{phase === 'alpha' ? 'ALPHA_TAG_TEXT' : 'BETA_TAG_TEXT'}</p>;
}
