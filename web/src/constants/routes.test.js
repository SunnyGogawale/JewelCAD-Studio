import { describe, expect, it } from 'vitest';

import { buildRoute, buildRouteWithQuery } from './routes.js';

describe('route builders', () => {
  it('encodes safe route parameters', () => {
    expect(buildRoute('/projects/:projectId', { projectId: 'ring 1' })).toBe(
      '/projects/ring%201',
    );
  });

  it.each(['.', '..', '../admin', 'ring/design', 'bad\u0000id'])
    ('rejects unsafe route parameter %j', (projectId) => {
      expect(() => buildRoute('/projects/:projectId', { projectId })).toThrow(TypeError);
    });

  it.each(['//outside/:projectId', '/projects/:projectId?next=/', '/projects/../:projectId'])
    ('rejects unsafe route pattern %j', (pattern) => {
      expect(() => buildRoute(pattern, { projectId: 'ring-1' })).toThrow(TypeError);
    });

  it('rejects missing and unexpected parameters', () => {
    expect(() => buildRoute('/projects/:projectId')).toThrow('Missing route parameter');
    expect(() =>
      buildRoute('/projects/:projectId', {
        projectId: 'ring-1',
        unexpected: 'value',
      }),
    ).toThrow('Unexpected route parameter');
  });

  it('builds a route with query parameters', () => {
    expect(
      buildRouteWithQuery(
        '/projects/:projectId',
        { projectId: 'ring 1' },
        { tab: 'history' },
      ),
    ).toBe('/projects/ring%201?tab=history');
  });
});
