import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import {
  getApiHealth,
  getItems,
  type ApiHealth,
  type Item,
} from '../../shared/api';

vi.mock('../../shared/api', () => ({
  getApiHealth: vi.fn(),
  getItems: vi.fn(),
}));

const mockGetApiHealth = vi.mocked(getApiHealth);
const mockGetItems = vi.mocked(getItems);

describe('dashboard', () => {
  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it('shows loading status while API requests are pending', () => {
    mockGetApiHealth.mockReturnValue(new Promise<ApiHealth>(() => {}));
    mockGetItems.mockReturnValue(new Promise<Item[]>(() => {}));

    render(<App />);

    expect(screen.getByText('loading')).toBeTruthy();
    expect(screen.getByText('waiting')).toBeTruthy();
    expect(screen.getByText('Loading the API connection...')).toBeTruthy();
  });
});
