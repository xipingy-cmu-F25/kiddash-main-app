import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { api, ApiError } from './client';
import { useApi } from './useApi';

describe('api client + useApi', () => {
  beforeEach(() => {
    api.dev.reset('teacher-start');
    api.dev.setLatency(0);
  });

  it('loads data from the mock backend', async () => {
    const { result } = renderHook(() => useApi(() => api.teacher.getPickupBoard(), []));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeUndefined();
    expect(result.current.data?.class.name).toBe('Grade 2');
    expect(result.current.data?.counts.remaining).toBeGreaterThan(0);
  });

  it('refetches when the backend changes and keeps data meanwhile', async () => {
    const { result } = renderHook(() => useApi(() => api.teacher.getPickupBoard(), []));
    await waitFor(() => expect(result.current.data).toBeDefined());
    const before = result.current.data;

    act(() => api.dev.reset('all-caught-up'));
    expect(result.current.data).toBe(before); // no flash back to empty
    await waitFor(() => expect(result.current.data?.counts.attention).toBe(0));
    expect(result.current.loading).toBe(false);
  });

  it('exposes backend errors as ApiError with a code', async () => {
    api.dev.setOffline(true);
    const { result } = renderHook(() => useApi(() => api.teacher.getPickupBoard(), []));
    await waitFor(() => expect(result.current.error).toBeDefined());
    expect(result.current.error).toBeInstanceOf(ApiError);
    expect(result.current.error?.code).toBe('OFFLINE');
  });

  it('reload() fetches again and clears the error', async () => {
    api.dev.setOffline(true);
    const { result } = renderHook(() => useApi(() => api.teacher.getPickupBoard(), []));
    await waitFor(() => expect(result.current.error?.code).toBe('OFFLINE'));
    act(() => api.dev.setOffline(false)); // also triggers a refetch via subscribe
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.error).toBeUndefined());
    expect(result.current.data).toBeDefined();
  });
});
