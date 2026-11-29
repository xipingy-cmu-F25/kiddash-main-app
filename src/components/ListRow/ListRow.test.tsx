import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithRouter } from '../../test/render';
import { Avatar } from '../Avatar/Avatar';
import { List, ListRow } from './ListRow';

describe('ListRow', () => {
  it('arrival rows are an ordered list of links', () => {
    renderWithRouter(
      <List ordered label="Arrival order">
        <ListRow
          variant="arrival"
          order={1}
          title="Justin H."
          subtitle="David Han · Dad · 3:12 PM"
          to="/teacher/students/stu_justin"
        />
      </List>,
    );
    const list = screen.getByRole('list', { name: 'Arrival order' });
    expect(list.tagName).toBe('OL');
    expect(screen.getByRole('link', { name: /Justin H\./ })).toHaveAttribute(
      'href',
      '/teacher/students/stu_justin',
    );
  });

  it('history rows state “Picked up” in text, not only with a tick', () => {
    renderWithRouter(
      <List label="History">
        <ListRow
          variant="history"
          leading={<Avatar initials="EL" />}
          title="Emma L."
          subtitle="Mom · Vivian Lee · 3:11 PM"
        />
      </List>,
    );
    expect(screen.getByRole('img', { name: 'Picked up' })).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });
});
