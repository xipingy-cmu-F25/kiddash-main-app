import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../test/render';
import { ROUTES } from './routes';

const renderAt = (path: string) => renderApp(path);

/** Routes whose real screen is built (M1 + M2 teacher); the rest still show placeholders. */
const BUILT = new Set([
  '/',
  '/dev',
  '/dev/components',
  ...ROUTES.filter((r) => r.role === 'teacher').map((r) => r.path),
]);

/** Fill `:params` with sample values so every route can be visited. */
const samplePath = (path: string) => path.replace(/:([A-Za-z]+)/g, 'sample-$1');

describe('route map (product-spec §3.3)', () => {
  it('has no duplicate paths', () => {
    const paths = ROUTES.map((r) => r.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it.each(ROUTES.filter((r) => !BUILT.has(r.path)).map((r) => [r.path, r] as const))(
    'renders the placeholder for %s',
    (_path, route) => {
      renderAt(samplePath(route.path));
      expect(screen.getByRole('heading', { level: 1, name: route.title })).toBeInTheDocument();
      expect(screen.getAllByText(route.screens).length).toBeGreaterThan(0);
    },
  );

  it.each(
    ROUTES.filter((r) => r.role === 'teacher' || r.role === 'parent').map(
      (r) => [r.path, r] as const,
    ),
  )('shows the right nav for %s', (_path, route) => {
    renderAt(samplePath(route.path));
    const nav = screen.queryByRole('navigation', { name: /navigation/ });
    if (route.nav === null) {
      expect(nav).toBeNull();
      expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    } else {
      expect(nav).not.toBeNull();
      const current = within(nav as HTMLElement).getByRole('link', { current: 'page' });
      expect(current).toHaveTextContent(route.nav);
    }
  });

  it('passes route params through', () => {
    renderAt('/parent/history/pu_sample');
    expect(screen.getByText('pickupId = pu_sample')).toBeInTheDocument();
  });

  it('shows a not-found page for unknown paths', () => {
    renderAt('/nope');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});
