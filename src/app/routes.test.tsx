import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../api/client';
import { builtPaths, routeObjects } from './router';
import { ROUTES } from './routes';

function renderAt(path: string) {
  const router = createMemoryRouter(routeObjects, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
}

/** Fill `:params` with sample values so every route can be visited. */
const samplePath = (path: string) => path.replace(/:([A-Za-z]+)/g, 'sample-$1');

const placeholders = ROUTES.filter((r) => !builtPaths.has(r.path));
const built = ROUTES.filter((r) => builtPaths.has(r.path));

describe('route map (product-spec §3.3)', () => {
  beforeEach(() => {
    api.dev.reset('teacher-start');
    api.dev.setLatency(0);
  });

  it('has no duplicate paths', () => {
    const paths = ROUTES.map((r) => r.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('only builds screens for routes in the route map', () => {
    const known = new Set(ROUTES.map((r) => r.path));
    expect([...builtPaths].filter((path) => !known.has(path))).toEqual([]);
  });

  it.each(placeholders.map((r) => [r.path, r] as const))(
    'renders the placeholder for %s',
    (_path, route) => {
      renderAt(samplePath(route.path));
      expect(screen.getByRole('heading', { level: 1, name: route.title })).toBeInTheDocument();
      expect(screen.getAllByText(route.screens).length).toBeGreaterThan(0);
    },
  );

  it.each(built.map((r) => [r.path] as const))('renders a screen for %s', async (path) => {
    renderAt(samplePath(path));
    // Screens load their data first, then show exactly one page heading.
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(
      screen.queryByText('Placeholder. This screen is not built yet.'),
    ).not.toBeInTheDocument();
  });

  it('passes route params through', () => {
    renderAt('/teacher/students/stu_justin');
    expect(screen.getByText('studentId = stu_justin')).toBeInTheDocument();
  });

  it('shows a not-found page for unknown paths', () => {
    renderAt('/nope');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('offers both demo roles and the demo controls on the start page', () => {
    renderAt('/');
    expect(screen.getByRole('tab', { name: 'Teacher' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Parent' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continue as Ms. Chen' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Demo controls' })).toHaveAttribute('href', '/dev');
  });
});
