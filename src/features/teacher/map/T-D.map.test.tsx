import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../../../api/client';
import { renderApp } from '../../../test/render';

describe('T-D · Find a student', () => {
  beforeEach(() => {
    api.dev.reset('teacher-start');
    api.dev.setLatency(0);
  });

  it('T11 shows area counts and opens an area panel', async () => {
    renderApp('/teacher/map');
    expect(await screen.findByRole('heading', { name: 'Where’s everyone?' })).toBeInTheDocument();
    expect(screen.getByText('Grade 2 · Last reports at 3:14 PM')).toBeInTheDocument();
    expect(screen.getByText(/8 students on campus/)).toBeInTheDocument();
    // The map fills the page: no list until an area is tapped.
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Playground, 3 students' }));
    const panel = screen.getByRole('region', { name: 'Playground · 3' });
    expect(within(panel).getByText('Justin H.')).toBeInTheDocument();
    // × closes it and gives the full map back.
    await userEvent.click(within(panel).getByRole('button', { name: 'Back to map' }));
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Where’s everyone?' })).toBeInTheDocument();
  });

  it('Escape closes the list', async () => {
    renderApp('/teacher/map');
    await userEvent.click(await screen.findByRole('button', { name: 'Library, 1 student' }));
    expect(screen.getByRole('region', { name: 'Library · 1' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });

  it('Task 6: T11 → T12 → T13 → T14', async () => {
    const router = renderApp('/teacher/map');
    await userEvent.type(await screen.findByRole('searchbox'), 'Justin{Enter}');
    expect(await screen.findByRole('heading', { name: '1 student found' })).toBeInTheDocument();
    expect(screen.getByText('Results in Grade 2')).toBeInTheDocument();
    expect(screen.getByText('Playground · With Ms. Chen')).toBeInTheDocument();
    expect(screen.getByText('Location reported by Ms. Chen at 3:14 PM.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show Justin on map' }));
    expect(await screen.findByRole('heading', { name: 'Here’s Justin.' })).toBeInTheDocument();
    expect(screen.getByText('Reported at 3:14 PM · Not a live GPS location')).toBeInTheDocument();
    // The campus pans to Justin's area: it is the one pressed area on the map.
    expect(screen.getByRole('button', { name: 'Playground, 3 students' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await userEvent.click(screen.getByRole('button', { name: 'View student details' }));
    expect(router.state.location.pathname).toBe('/teacher/students/stu_justin');
    expect(await screen.findByRole('heading', { name: 'Justin H.' })).toBeInTheDocument();
    expect(screen.getByText('Grade 2 · Ms. Chen')).toBeInTheDocument();
    expect(screen.getByText('Playground · With Ms. Chen')).toBeInTheDocument();
    expect(screen.getByText('David Han · Dad')).toBeInTheDocument();
    expect(screen.getByText('On approved pickup list ✓')).toBeInTheDocument();
    expect(screen.getByText('Parent has arrived.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Message guardian' }));
    expect(router.state.location.pathname).toBe('/teacher/chat/conv_justin');
  });

  it('the North gate lists waiting families in arrival order', async () => {
    renderApp('/teacher/map');
    await userEvent.click(
      await screen.findByRole('button', { name: /^North gate, 3 families waiting$/ }),
    );
    const sheet = screen.getByRole('region', { name: 'North gate · 3 families' });
    expect(within(sheet).getByRole('list', { name: 'Arrival order' })).toBeInTheDocument();
    expect(within(sheet).getByText('Justin H.')).toBeInTheDocument();
  });

  it('typing suggests students and a tap finds them', async () => {
    const router = renderApp('/teacher/map');
    await userEvent.type(await screen.findByRole('searchbox'), 'Noa');
    const list = screen.getByRole('list', { name: 'Matching students' });
    await userEvent.click(within(list).getByRole('button', { name: /Noah Kim/ }));
    expect(router.state.location.search).toBe('?student=stu_noah');
    expect(await screen.findByRole('heading', { name: 'Here’s Noah.' })).toBeInTheDocument();
  });

  it('a new staff report moves the student live (demo “Move a student”)', async () => {
    renderApp('/teacher/map');
    expect(await screen.findByRole('button', { name: 'Library, 1 student' })).toBeInTheDocument();
    act(() => api.dev.moveStudent('stu_noah', 'loc_library'));
    expect(await screen.findByRole('button', { name: 'Library, 2 students' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Playground, 2 students' })).toBeInTheDocument();
  });

  it('reports 10+ minutes old are called out', async () => {
    api.dev.advanceClock(15);
    renderApp('/teacher/map');
    expect(
      await screen.findByRole('button', {
        name: /^Playground, 3 students, oldest report 1\d minutes ago$/,
      }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /^Playground, 3 students/ }));
    const sheet = screen.getByRole('region', { name: 'Playground · 3' });
    expect(
      within(sheet).getByText(/^Reported by Ms\. Chen · oldest 1\d min ago$/),
    ).toBeInTheDocument();
  });

  it('E01 keeps the query and offers recovery', async () => {
    const router = renderApp('/teacher/map?q=Jusin');
    expect(
      await screen.findByRole('heading', { name: 'No matches for “Jusin”' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Try a different spelling')).toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toHaveValue('Jusin');
    // The field's × and the E01 button both clear; use the E01 button.
    const buttons = screen.getAllByRole('button', { name: 'Clear search' });
    await userEvent.click(buttons[buttons.length - 1] as HTMLElement);
    expect(router.state.location.search).toBe('');
  });
});
