import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../../test/render';

describe('/dev/components', () => {
  it('shows a specimen for every shared component', () => {
    renderApp('/dev/components');
    for (const name of [
      'Button',
      'CountTile',
      'SearchField',
      'Chip',
      'Avatar',
      'AttentionCard',
      'ListRow',
      'Notice',
      'MessageBubble',
      'Composer',
      'BottomSheet',
      'Skeleton',
      'AppHeader',
      'IdentityPair',
      'GuardianMatch',
      'Scanner',
      'CampusMap',
      'DragSheet',
      'SummaryCard',
    ]) {
      expect(
        screen.getByRole('heading', { level: 2, name: new RegExp(`^${name}`) }),
      ).toBeInTheDocument();
    }
    expect(screen.getByRole('button', { name: 'Scan pickup code' })).toBeInTheDocument();
  });
});
