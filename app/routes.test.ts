import { type RouteObject, matchRoutes } from 'react-router';
import { describe, expect, it } from 'vitest';

import routes from './routes';

/** The route module file that answers a path: the last match is the deepest one. */
function routeFileFor(path: string): string | undefined {
  const matches = matchRoutes(routes as unknown as RouteObject[], path);
  const deepest = matches?.at(-1)?.route as { file?: string } | undefined;
  return deepest?.file;
}

describe('route table', () => {
  it('answers /sub-processors with its own page, not the journey', () => {
    expect(routeFileFor('/sub-processors')).toBe('routes/sub-processors.tsx');
  });

  it('still answers an unknown single segment with the journey page', () => {
    expect(routeFileFor('/nonsense')).toBe('routes/site.tsx');
  });

  it('still answers the home page with the journey page', () => {
    expect(routeFileFor('/')).toBe('routes/site.tsx');
  });
});
