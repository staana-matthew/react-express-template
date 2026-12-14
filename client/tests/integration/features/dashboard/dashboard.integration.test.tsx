import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderDashboard } from '../../helpers/test-harness';
import { connectedHealth, exampleItems } from '../../helpers/mocks/api.mock';
import { getApiHealth, getItems } from '../../../../src/shared/api';

vi.mock('../../../../src/shared/api', () => ({
  getApiHealth: vi.fn(),
  getItems: vi.fn(),
}));

const mockGetApiHealth = vi.mocked(getApiHealth);
const mockGetItems = vi.mocked(getItems);

describe('dashboard integration', () => {
  afterEach(cleanup);

  beforeEach(() => {
    mockGetApiHealth.mockResolvedValue(connectedHealth);
    mockGetItems.mockResolvedValue(exampleItems);
  });

  it('shows API and database status with the loaded items', async () => {
    renderDashboard();

    expect(await screen.findByText('Example item')).toBeTruthy();
    expect(screen.getAllByText('connected')).toHaveLength(2);
  });

  it('shows an API error when requests fail', async () => {
    mockGetApiHealth.mockRejectedValue(new Error('API is unavailable'));
    mockGetItems.mockRejectedValue(new Error('API is unavailable'));

    renderDashboard();

    expect(await screen.findByText('API is unavailable')).toBeTruthy();
    expect(screen.getByText('unavailable')).toBeTruthy();
  });
});
