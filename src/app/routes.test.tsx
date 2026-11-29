import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { routeObjects } from './router';
import { ROUTES } from './routes';

function renderAt(path: string) {
  const router = createMemoryRouter(routeObjects, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
}

/** Fill `:params` with sample values so every route can be visited. */
const samplePath = (path: string) => path.replace(/:([A-Za-z]+)/g, 'sample-$1');

describe('route map (product-spec §3.3)', () => {
  it('has no duplicate paths', () => {
    const paths = ROUTES.map((r) => r.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it.each(ROUTES.map((r) => [r.path, r] as const))('renders %s', (_path, route) => {
    renderAt(samplePath(route.path));
    expect(screen.getByRole('heading', { level: 1, name: route.title })).toBeInTheDocument();
    expect(screen.getAllByText(route.screens).length).toBeGreaterThan(0);
  });

  it('passes route params through', () => {
    renderAt('/teacher/students/stu_justin');
    expect(screen.getByText('studentId = stu_justin')).toBeInTheDocument();
  });

  it('shows a not-found page for unknown paths', () => {
    renderAt('/nope');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('links the start page to both roles and demo controls', () => {
    renderAt('/');
    expect(screen.getByRole('link', { name: /Teacher/ })).toHaveAttribute('href', '/teacher');
    expect(screen.getByRole('link', { name: /Parent/ })).toHaveAttribute('href', '/parent');
    expect(screen.getByRole('link', { name: 'Demo controls' })).toHaveAttribute('href', '/dev');
  });
});
