import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../../../api/client';
import { renderApp } from '../../../test/render';

describe('P-C · Pickup code', () => {
  beforeEach(() => {
    api.dev.reset('teacher-start');
    api.dev.setLatency(0);
  });

  it('Task 8: P05 → P08 shows the right child and guardian with a QR', async () => {
    renderApp('/parent');
    await userEvent.click(await screen.findByRole('link', { name: /Show pickup code/ }));
    expect(await screen.findByRole('heading', { name: 'Your pickup code.' })).toBeInTheDocument();
    expect(screen.getByText('Justin H. · Today · North gate')).toBeInTheDocument();
    expect(screen.getByText('David Han · Dad')).toBeInTheDocument();
    expect(screen.getByText(/On Justin’s approved pickup list/)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Pickup code QR KD-/ })).toBeInTheDocument();
    expect(
      screen.getByText(/Pickup is recorded only after the teacher confirms the handoff/),
    ).toBeInTheDocument();
  });

  it('P08 “Make it bigger” fills the screen with the code, and Done closes it', async () => {
    renderApp('/parent/pass');
    await userEvent.click(await screen.findByRole('button', { name: 'Make it bigger' }));
    const large = screen.getByRole('dialog', { name: 'Pickup code, enlarged' });
    expect(within(large).getByRole('img', { name: /Large pickup code KD-/ })).toBeInTheDocument();
    expect(within(large).getByText('David Han · Dad')).toBeInTheDocument();
    await userEvent.click(within(large).getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog', { name: 'Pickup code, enlarged' })).not.toBeInTheDocument();
  });

  it('P08 shows no code before “I’m at school”, then checks in from there', async () => {
    api.dev.reset('official-demo');
    renderApp('/parent/pass');
    expect(await screen.findByText('It shows when you’re at school.')).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /Pickup code QR/ })).not.toBeInTheDocument();
    screen.getByRole('slider', { name: /I’m at school/ }).focus();
    await userEvent.keyboard('{End}');
    expect(await screen.findByRole('heading', { name: 'Your pickup code.' })).toBeInTheDocument();
    const board = await api.teacher.getPickupBoard();
    expect(board.queues.arrived.map((q) => q.student.id)).toContain('stu_justin');
  });

  it('P08’s QR is the pass the teacher scanner accepts', async () => {
    const pass = await api.parent.getPass();
    const scan = await api.teacher.scanPass(pass.qrPayload);
    expect(scan.result).toBe('verified');
  });

  it('P27: an expired pass can be refreshed', async () => {
    api.dev.expirePass('stu_justin');
    renderApp('/parent/pass');
    expect(
      await screen.findByRole('heading', { name: 'Let’s get a new code.' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Code expired')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Refresh pickup code/ }));
    expect(await screen.findByRole('heading', { name: 'Your pickup code.' })).toBeInTheDocument();
  });

  it('P25: the pass can’t load while offline', async () => {
    api.dev.setOffline(true);
    renderApp('/parent/pass');
    expect(
      await screen.findByRole('heading', { name: 'Let’s get your code.' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Your code couldn’t load.')).toBeInTheDocument();
    api.dev.setOffline(false);
    await userEvent.click(screen.getByRole('button', { name: /Try again/ }));
    expect(await screen.findByRole('heading', { name: 'Your pickup code.' })).toBeInTheDocument();
  });
});
